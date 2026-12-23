#!/usr/bin/env node

/**
 * Runs a staged-CI manifest. This is deliberately independent of
 * Jenkins' legacy global rerun stage: each phase retains its own report and
 * failed-test retry list. The full route gates Smoke on Service and UI on
 * Smoke; targeted routes may select only their requested phases.
 */

const fs = require('fs')
const path = require('path')
const { spawnSync } = require('child_process')
const rootDir = path.resolve(__dirname, '..')
const manifestName = process.argv[2] || 'full'
const requestedPhase = process.argv[3]
const fullManifest = require('./staged-ci-full-manifest')

function readSmokeManifest() {
  return require('./staged-ci-smoke-manifest')
}

function readSpecificManifest() {
  const listFile = path.resolve(rootDir, process.env.STAGED_SPEC_LIST_FILE || 'test-files.txt')
  if (!fs.existsSync(listFile)) {
    throw new Error(`Staged specific run requires a spec list: ${listFile}`)
  }

  const specs = [...new Set(fs.readFileSync(listFile, 'utf8')
    .split(/\r?\n/)
    .map((spec) => spec.trim().replace(/\\/g, '/'))
    .filter(Boolean)
    .map((spec) => {
      const resolved = path.resolve(rootDir, spec)
      const relative = path.relative(rootDir, resolved).split(path.sep).join('/')
      if (
        !relative.startsWith('cypress/e2e/') ||
        relative.startsWith('../') ||
        path.isAbsolute(relative) ||
        !relative.endsWith('.cy.ts') ||
        !fs.existsSync(resolved) ||
        !fs.statSync(resolved).isFile()
      ) {
        throw new Error(`Invalid staged specific spec: ${spec}`)
      }
      return relative
    }))].sort()

  if (!specs.length) {
    throw new Error('Staged specific run requires at least one Cypress spec file.')
  }

  return { phases: [{ name: 'specific', tags: '', workers: 1, specs }], allSpecs: specs }
}

const manifest = manifestName === 'full'
  ? fullManifest
  : manifestName === 'ui'
    ? { ...fullManifest, phases: fullManifest.phases.filter((phase) => phase.name !== 'service') }
    : manifestName === 'specific'
      ? readSpecificManifest()
      : manifestName === 'smoke'
        ? readSmokeManifest()
      : (() => { throw new Error(`Unknown staged CI manifest: ${manifestName}`) })()
const { phases } = manifest
if (requestedPhase && !phases.some((phase) => phase.name === requestedPhase)) {
  throw new Error(`Unknown phase for ${manifestName}: ${requestedPhase}`)
}
const configFile = process.env.CYPRESS_STAGE_CONFIG || 'dev'
const browser = process.env.CYPRESS_STAGE_BROWSER || 'chrome'
const headed = process.env.CYPRESS_STAGE_HEADED !== 'false'
const maxRetries = Number(process.env.CYPRESS_STAGE_RETRIES || 2)
const reportRoot = path.join(rootDir, 'artifacts', 'staged-ci')
const resultDir = path.join(rootDir, 'cypress', 'results')
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx'

function run(command, args, env = {}) {
  const childEnv = { ...process.env, NO_COLOR: '1', ...env }
  delete childEnv.ELECTRON_RUN_AS_NODE
  const result = spawnSync(command, args, {
    cwd: rootDir,
    stdio: 'inherit',
    env: childEnv
  })
  return result.status === null ? 1 : result.status
}

function cleanResults() {
  fs.rmSync(resultDir, { recursive: true, force: true })
  fs.mkdirSync(resultDir, { recursive: true })
}

function archiveResults(phaseName, attemptName, generateHtml = true) {
  const attemptDir = path.join(reportRoot, phaseName, attemptName)
  const target = path.join(attemptDir, 'results')
  fs.mkdirSync(attemptDir, { recursive: true })
  if (fs.existsSync(resultDir)) {
    fs.cpSync(resultDir, target, { recursive: true })
    if (generateHtml) {
      generateHtmlReport(attemptDir)
    }
  }
}

function generateHtmlReport(attemptDir) {
  const reportFiles = fs.readdirSync(resultDir)
    .filter(file => file.endsWith('.json'))
    .map(file => path.join(resultDir, file))

  if (!reportFiles.length) {
    return
  }

  const mergedReport = path.join(attemptDir, 'mochawesome.json')
  const htmlReportDir = path.join(attemptDir, 'mochawesome-report')
  const mergeStatus = run(npx, ['mochawesome-merge', ...reportFiles, '--output', mergedReport])
  if (mergeStatus !== 0) {
    throw new Error(`Could not merge Mochawesome reports for ${attemptDir}.`)
  }

  const reportStatus = run(npx, [
    'marge', mergedReport, '--reportDir', htmlReportDir,
    '--reportFilename', 'index', '--inline', '--saveJson'
  ])
  if (reportStatus !== 0) {
    throw new Error(`Could not generate the Mochawesome HTML report for ${attemptDir}.`)
  }
}

function resultFilesExist() {
  return fs.existsSync(resultDir) && fs.readdirSync(resultDir).some(file => file.endsWith('.json'))
}

function extractFailures(phaseName, attemptName) {
  const attemptDir = path.join(reportRoot, phaseName, attemptName)
  const failures = path.join(attemptDir, 'failures.txt')
  const details = path.join(attemptDir, 'failure-details.html')
  const summary = path.join(attemptDir, 'failure-summary.json')
  const status = run('node', [
    'scripts/extract-failure-details.js', failures, details, summary,
    `${phaseName} ${attemptName} failures`
  ])
  if (status !== 0) {
    throw new Error(`Could not extract failures for ${phaseName} ${attemptName}.`)
  }
  return { failures, summary }
}

function runInitial(phase) {
  cleanResults()
  if (phase.workers > 1) {
    const status = run(npx, [
      'cypress-parallel', '-s', headed ? 'cy:run:staged' : 'cy:run:staged:headless', '-t', String(phase.workers),
      '--spec', ...phase.specs, '-p', 'cypress/parallel-reporter-config.json'
    ], {
      CYPRESS_STAGE_CONFIG: configFile,
      CYPRESS_STAGE_TAGS: phase.tags
    })
    archiveResults(phase.name, 'initial', false)
    return { status, hasReports: resultFilesExist() }
  }
  const args = [
    'cypress', 'run', '--env', `configFile=${configFile}`, '--browser', browser,
    '--spec', phase.specs.join(',')
  ]
  if (headed) args.push('--headed')
  if (phase.tags) args.push('--expose', `grepTags=${phase.tags},grepOmitFiltered=true`)
  const status = run(npx, args)
  archiveResults(phase.name, 'initial', false)
  return { status, hasReports: resultFilesExist() }
}

function runRetry(phase, summary, attempt) {
  cleanResults()
  const attemptName = `retry-${attempt}`
  const attemptDir = path.join(reportRoot, phase.name, attemptName)
  const targeting = path.join(attemptDir, 'rerun-targeting.json')
  const status = run('node', ['scripts/rerun-failed-tests.js'], {
    FAILED_TEST_SUMMARY: summary,
    RERUN_TARGETING_FILE: targeting,
    CYPRESS_RERUN_CONFIG: configFile,
    CYPRESS_RERUN_BROWSER: browser,
    CYPRESS_RERUN_GREP_TAGS: phase.tags,
    CYPRESS_RERUN_HEADED: 'true',
    CYPRESS_RERUN_PARALLEL_THREADS: String(phase.retryWorkers || phase.workers)
  })
  archiveResults(phase.name, attemptName)
  return { status, hasReports: resultFilesExist() }
}

function writePhaseOutcome(phaseName, outcome) {
  const file = path.join(reportRoot, phaseName, 'outcome.json')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, JSON.stringify(outcome, null, 2) + '\n')
}

function writeStagedSummary(outcomes) {
  const lines = [`# Staged Cypress CI ${manifestName}`, '']
  for (const outcome of outcomes) {
    const retryCount = Math.max(0, outcome.attempts.length - 1)
    const status = outcome.blockedBy ? `blocked by ${outcome.blockedBy}` : outcome.passed ? 'passed' : 'failed'
    const finalMetrics = outcome.finalMetrics || {}
    const counts = `${finalMetrics.testsPassing || 0} passed, ${finalMetrics.testsFailing || 0} failed`
    const retryNote = retryCount ? ` after ${retryCount} retr${retryCount === 1 ? 'y' : 'ies'}` : ''
    const retryTwoNote = outcome.retryTwoSkipped ? '; retry 2 skipped (threshold not met)' : ''
    lines.push(`- ${outcome.name}: ${status} — ${counts}${retryNote}${retryTwoNote}`)
  }
  if (manifest.heldOut?.length) {
    lines.push('', `Held out from this run: ${manifest.heldOut.length} reviewer/exclusive spec(s).`)
  }
  if (manifest.excludedAccessibility?.length) {
    lines.push(`Excluded from this run: ${manifest.excludedAccessibility.length} Section 508 spec(s).`)
  }
  fs.writeFileSync(path.join(reportRoot, 'summary.md'), `${lines.join('\n')}\n`)
  fs.writeFileSync(path.join(reportRoot, 'summary.json'), JSON.stringify({ outcomes }, null, 2) + '\n')
}

function readMetrics(summaryPath) {
  const summary = JSON.parse(fs.readFileSync(summaryPath, 'utf8'))
  const execution = summary.execution || {}
  return {
    testsPassing: Math.max(0, Number(execution.testsPassing) || 0),
    testsFailing: Math.max(0, Number(execution.testsFailing) || 0),
    testsSkipped: Math.max(0, Number(execution.testsSkipped) || 0),
    failedSpecCount: Math.max(0, Number(summary.failedSpecCount) || 0),
    missingSpecCount: Math.max(0, Number(execution.missingSpecCount) || 0)
  }
}

function retryTwoShouldRun(initialMetrics, retryOneMetrics) {
  const failedSpecReduction = initialMetrics.failedSpecCount - retryOneMetrics.failedSpecCount
  const reductionRate = initialMetrics.failedSpecCount === 0
    ? 0
    : failedSpecReduction / initialMetrics.failedSpecCount
  return reductionRate >= 0.25 || retryOneMetrics.failedSpecCount <= 10
}

function runPhase(phase) {
  console.log(`\n=== STAGED PHASE: ${phase.name} (${phase.workers} worker${phase.workers === 1 ? '' : 's'}) ===`)
  const attempts = []
  let result = runInitial(phase)
  attempts.push({ name: 'initial', ...result })

  if (!result.hasReports) {
    const outcome = { name: phase.name, passed: false, reason: 'No Cypress JSON report was produced.', attempts }
    writePhaseOutcome(phase.name, outcome)
    return outcome
  }

  let failureData = extractFailures(phase.name, 'initial')
  const initialMetrics = readMetrics(failureData.summary)
  attempts[0].metrics = initialMetrics
  if (initialMetrics.testsPassing + initialMetrics.testsFailing === 0) {
    const outcome = { name: phase.name, passed: false, reason: 'No tests ran in this phase.', attempts }
    writePhaseOutcome(phase.name, outcome)
    return outcome
  }
  let finalMetrics = initialMetrics
  let retryTwoSkipped = ''
  for (let attempt = 1; attempt <= maxRetries && result.status !== 0; attempt += 1) {
    if (attempt === 2 && !retryTwoShouldRun(initialMetrics, finalMetrics)) {
      retryTwoSkipped = 'retry 1 neither reduced failed specs by 25% nor left 10 or fewer failed specs'
      console.log(`Skipping ${phase.name} retry 2: ${retryTwoSkipped}.`)
      break
    }
    result = runRetry(phase, failureData.summary, attempt)
    attempts.push({ name: `retry-${attempt}`, ...result })
    if (!result.hasReports) {
      const outcome = { name: phase.name, passed: false, reason: 'A retry did not produce a Cypress JSON report.', attempts }
      writePhaseOutcome(phase.name, outcome)
      return outcome
    }
    failureData = extractFailures(phase.name, `retry-${attempt}`)
    finalMetrics = readMetrics(failureData.summary)
    attempts[attempts.length - 1].metrics = finalMetrics
  }

  const passed = result.status === 0 && finalMetrics.testsFailing === 0 &&
    finalMetrics.failedSpecCount === 0 && finalMetrics.missingSpecCount === 0
  const outcome = {
    name: phase.name,
    passed,
    attempts,
    initialMetrics,
    finalMetrics,
    finalAttempt: attempts[attempts.length - 1].name,
    retryTwoSkipped
  }
  writePhaseOutcome(phase.name, outcome)
  return outcome
}

const firstPhase = !requestedPhase || requestedPhase === phases[0].name
if (firstPhase) fs.rmSync(reportRoot, { recursive: true, force: true })
const outcomes = requestedPhase && !firstPhase
  ? phases.slice(0, phases.findIndex((phase) => phase.name === requestedPhase)).map((phase) => {
    const outcomeFile = path.join(reportRoot, phase.name, 'outcome.json')
    if (!fs.existsSync(outcomeFile)) throw new Error(`Missing prior phase outcome: ${outcomeFile}`)
    return JSON.parse(fs.readFileSync(outcomeFile, 'utf8'))
  })
  : []
const selectedPhases = requestedPhase ? phases.filter((phase) => phase.name === requestedPhase) : phases
for (const phase of selectedPhases) {
  const blockingPhase = outcomes.find((outcome) => !outcome.passed && outcome.gate)
  if (blockingPhase) {
    const outcome = { name: phase.name, passed: false, blockedBy: blockingPhase.name, attempts: [] }
    writePhaseOutcome(phase.name, outcome)
    outcomes.push(outcome)
    writeStagedSummary(outcomes)
    console.error(`Staged CI skipped ${phase.name}: ${blockingPhase.name} failed after its phase-local retries.`)
    continue
  }
  const outcome = runPhase(phase)
  outcome.gate = Boolean(phase.gate)
  writePhaseOutcome(phase.name, outcome)
  outcomes.push(outcome)
  writeStagedSummary(outcomes)
  if (!outcome.passed) {
    console.error(`Staged CI ${phase.gate ? 'stopping after' : 'continuing after'} ${phase.name} failed after its phase-local retries.`)
  }
}

if (requestedPhase && outcomes.at(-1)?.gate && !outcomes.at(-1).passed) {
  for (const phase of phases.slice(phases.findIndex((phase) => phase.name === requestedPhase) + 1)) {
    const outcome = { name: phase.name, passed: false, blockedBy: requestedPhase, attempts: [] }
    writePhaseOutcome(phase.name, outcome)
    outcomes.push(outcome)
  }
  writeStagedSummary(outcomes)
}

const failed = requestedPhase
  ? !outcomes.find((outcome) => outcome.name === requestedPhase)?.passed
  : outcomes.some((outcome) => !outcome.passed)
if (failed) {
  console.error(`Staged CI ${requestedPhase || manifestName} completed with failed phase(s).`)
  process.exit(1)
}

console.log(`Staged CI ${requestedPhase || manifestName} completed successfully.`)
