#!/usr/bin/env node

/**
 * Runs a staged-CI manifest. This is deliberately independent of
 * Jenkins' legacy global rerun stage: each lane retains its own report and
 * failed-test retry list, and UI cannot begin until the service lane passes.
 */

const fs = require('fs')
const path = require('path')
const { spawnSync } = require('child_process')
const manifestName = process.argv[2] || 'pilot'
const manifest = manifestName === 'full'
  ? require('./staged-ci-full-manifest')
  : require('./staged-ci-pilot-manifest')
const { phases } = manifest

const rootDir = path.resolve(__dirname, '..')
const configFile = process.env.CYPRESS_STAGE_CONFIG || 'dev'
const browser = process.env.CYPRESS_STAGE_BROWSER || 'chrome'
const maxRetries = Number(process.env.CYPRESS_STAGE_RETRIES || 2)
const reportRoot = path.join(rootDir, 'artifacts', 'staged-ci')
const resultDir = path.join(rootDir, 'cypress', 'results')
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx'

function run(command, args, env = {}) {
  const result = spawnSync(command, args, {
    cwd: rootDir,
    stdio: 'inherit',
    env: { ...process.env, NO_COLOR: '1', ...env }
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
      'cypress-parallel', '-s', 'cy:run:staged', '-t', String(phase.workers),
      '--spec', ...phase.specs, '-p', 'cypress/parallel-reporter-config.json'
    ], {
      CYPRESS_STAGE_CONFIG: configFile,
      CYPRESS_STAGE_TAGS: phase.tags
    })
    archiveResults(phase.name, 'initial', false)
    return { status, hasReports: resultFilesExist() }
  }
  const status = run(npx, [
    'cypress', 'run', '--env', `configFile=${configFile}`, '--browser', browser,
    '--spec', phase.specs.join(','), '--expose', `grepTags=${phase.tags},grepOmitFiltered=true`
  ])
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
    CYPRESS_RERUN_PARALLEL_THREADS: String(phase.workers)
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
    const status = outcome.passed ? 'passed' : 'failed'
    const counts = outcome.attempts.map((attempt) => {
      if (!attempt.metrics) return `${attempt.name}: counts unavailable`
      const { testsPassing, testsFailing, testsSkipped } = attempt.metrics
      return `${attempt.name}: ${testsPassing} passed, ${testsFailing} failed, ${testsSkipped} skipped`
    }).join('; ')
    const retryNote = outcome.retryTwoSkipped ? `; retry 2 skipped (${outcome.retryTwoSkipped})` : ''
    lines.push(`- ${outcome.name}: ${status}; ${counts}; ${retryCount} retr${retryCount === 1 ? 'y' : 'ies'}${retryNote}`)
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
    failedSpecCount: Math.max(0, Number(summary.failedSpecCount) || 0)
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

  const passed = result.status === 0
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

fs.rmSync(reportRoot, { recursive: true, force: true })
const outcomes = []
for (const phase of phases) {
  const outcome = runPhase(phase)
  outcomes.push(outcome)
  writeStagedSummary(outcomes)
  if (!outcome.passed) {
    console.error(`Staged CI continuing: ${phase.name} did not pass after its phase-local retries.`)
  }
}

if (outcomes.some((outcome) => !outcome.passed)) {
  console.error(`Staged CI ${manifestName} completed with failed phase(s).`)
  process.exit(1)
}

console.log(`Staged CI ${manifestName} completed successfully.`)
