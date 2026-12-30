#!/usr/bin/env node

/* Converts existing staged-CI artifacts into portable Jenkins/Confluence files. */
const fs = require('fs')
const path = require('path')

const rootDir = path.resolve(__dirname, '..')
const stagedDir = path.resolve(rootDir, process.env.STAGED_CI_ARTIFACTS_DIR || 'artifacts/staged-ci')
const outputDir = path.resolve(rootDir, process.env.CI_REPORT_OUTPUT_DIR || 'ci-artifacts')
const build = process.env.BUILD_NUMBER || 'local'
const branch = process.env.GIT_BRANCH || 'main'
const date = process.env.CI_REPORT_DATE || new Date().toISOString().slice(0, 10)
const warnings = []

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch (error) {
    warnings.push(`Could not read ${path.relative(rootDir, file)}: ${error.message}`)
    return null
  }
}

function percent(passed, failed) {
  return passed + failed === 0 ? 0 : Number(((passed / (passed + failed)) * 100).toFixed(2))
}

function cleanText(value) {
  return String(value || '').replace(/[\r\n]+/g, ' ').trim()
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function csvCell(value) {
  return /[,"]/.test(String(value)) ? `"${String(value).replace(/"/g, '""')}"` : String(value)
}

function readAttempt(phaseName, attempt) {
  const summary = readJson(path.join(stagedDir, phaseName, attempt.name, 'failure-summary.json'))
  if (!summary) return null
  const execution = summary.execution || {}
  return {
    name: attempt.name,
    passed: Math.max(0, Number(execution.testsPassing) || 0),
    failed: Math.max(0, Number(summary.failedTestCount) || Number(execution.testsFailing) || 0),
    skipped: Math.max(0, Number(execution.testsSkipped) || 0),
    durationMs: Math.max(0, Number(execution.durationMs) || 0),
    startedAt: execution.startedAt || null,
    endedAt: execution.endedAt || null,
    failures: Array.isArray(summary.failures) ? summary.failures : [],
    specDurations: Array.isArray(summary.specDurations) ? summary.specDurations : [],
    testResults: Array.isArray(summary.testResults) ? summary.testResults : []
  }
}

function readPhase(outcome) {
  const finalAttempt = outcome.attempts?.at(-1)
  if (!finalAttempt) return null
  const attempts = outcome.attempts.map(attempt => readAttempt(outcome.name, attempt)).filter(Boolean)
  const final = attempts.at(-1)
  if (!final) return null
  const lane = outcome.name === 'service' ? '@service' : outcome.name === 'smoke' ? '@smoke' : '@ui'
  return { name: outcome.name, lane, attempts, final }
}

function durationLabel(durationMs) {
  const seconds = Math.round(durationMs / 1000)
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`
}

function durationHms(durationMs) {
  const seconds = Math.round(durationMs / 1000)
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
}

function elapsedDuration(attempt) {
  const startedAt = Date.parse(attempt.startedAt)
  const endedAt = Date.parse(attempt.endedAt)
  return !Number.isNaN(startedAt) && !Number.isNaN(endedAt) && endedAt >= startedAt
    ? endedAt - startedAt
    : attempt.durationMs
}

const summary = readJson(path.join(stagedDir, 'summary.json'))
const phases = (Array.isArray(summary?.outcomes) ? summary.outcomes : []).map(readPhase).filter(Boolean)
if (!phases.length) warnings.push('No staged-CI outcome/failure-summary artifacts were found.')

const totals = { '@service': { passed: 0, failed: 0 }, '@smoke': { passed: 0, failed: 0 }, '@ui': { passed: 0, failed: 0 } }
const failedTests = []
const flakyTests = []
const specs = new Map()
let durationMs = 0

for (const phase of phases) {
  const finalResults = new Map()
  for (const attempt of phase.attempts) {
    for (const result of attempt.testResults) {
      finalResults.set(`${cleanText(result.file)}\u0000${cleanText(result.title)}`, result)
    }
  }
  const countedResults = [...finalResults.values()]
  totals[phase.lane].passed += countedResults.filter(result => result.state === 'passed').length
  totals[phase.lane].failed += countedResults.filter(result => result.state === 'failed').length
  durationMs += phase.attempts.reduce((total, attempt) => total + elapsedDuration(attempt), 0)
  const finalFailures = new Set(phase.final.failures.map(failure => `${cleanText(failure.file)}\u0000${cleanText(failure.title)}`))
  const priorFailures = new Map()
  for (const attempt of phase.attempts) {
    for (const failure of attempt.failures) {
      const title = cleanText(failure.title || 'Unknown failing test or hook')
      const spec = cleanText(failure.file || 'Unknown spec')
      priorFailures.set(`${spec}\u0000${title}`, { title, spec, lane: phase.lane, attempts: phase.attempts.length })
    }
  }
  flakyTests.push(...[...priorFailures.entries()].filter(([key]) => !finalFailures.has(key)).map(([, test]) => test))
  for (const spec of phase.attempts[0].specDurations) {
    const file = cleanText(spec.file || 'Unknown spec')
    const key = `${phase.lane}\u0000${file}`
    const current = specs.get(key) || { file, lane: phase.lane, durationMs: 0, testCount: 0 }
    const resultDuration = phase.attempts[0].testResults
      .filter(result => cleanText(result.file) === file)
      .reduce((sum, result) => sum + Math.max(0, Number(result.durationMs) || 0), 0)
    current.durationMs += Math.max(Math.max(0, Number(spec.durationMs) || 0), resultDuration)
    current.testCount += Math.max(0, Number(spec.testCount) || 0)
    specs.set(key, current)
  }
  failedTests.push(...phase.final.failures.map(failure => ({
    title: cleanText(failure.title || 'Unknown failing test or hook'),
    spec: cleanText(failure.file || 'Unknown spec'),
    lane: phase.lane,
    error: cleanText(failure.error || 'No error captured').slice(0, 180)
  })))
}

const service = totals['@service']
const smoke = totals['@smoke']
const ui = totals['@ui']
const retries = flakyTests.reduce((count, test) => count + Math.max(1, test.attempts - 1), 0)
const details = {
  date,
  build,
  branch,
  durationMin: Number((durationMs / 60000).toFixed(2)),
  overallPassRate: percent(service.passed + smoke.passed + ui.passed, service.failed + smoke.failed + ui.failed),
  servicePassRate: percent(service.passed, service.failed),
  smokePassRate: percent(smoke.passed, smoke.failed),
  uiPassRate: percent(ui.passed, ui.failed),
  retries,
  phases: phases.map(phase => ({ name: phase.name, lane: phase.lane, attempts: phase.attempts.map(attempt => ({ name: attempt.name, passed: attempt.passed, failed: attempt.failed, skipped: attempt.skipped, durationMs: elapsedDuration(attempt), startedAt: attempt.startedAt, endedAt: attempt.endedAt })) })),
  failedTests,
  flakyTests,
  slowestSpecs: [...specs.values()].sort((left, right) => right.durationMs - left.durationMs).slice(0, 10)
}

function testKey(lane, spec, title) {
  return `${lane}\u0000${spec}\u0000${title}`
}

function testRow({ lane, spec, title, status, attempts, durationMs, error }) {
  return {
    build,
    date,
    lane,
    spec: path.basename(spec),
    test: title,
    status,
    attempts: Math.max(1, Number(attempts) || 1),
    durationSec: Number((Math.max(0, Number(durationMs) || 0) / 1000).toFixed(1)),
    error: status === 'Failed' ? cleanText(error).slice(0, 180) : ''
  }
}

const runTestRowsByKey = new Map()
for (const phase of phases) {
  const resultsByKey = new Map()
  for (const attempt of phase.attempts) {
    for (const result of attempt.testResults) {
      const spec = cleanText(result.file || 'Unknown spec')
      const title = cleanText(result.title || 'Unknown test')
      const key = testKey(phase.lane, spec, title)
      const existing = resultsByKey.get(key) || { attempts: 0, durationMs: 0, error: '' }
      existing.attempts += 1
      existing.durationMs = Math.max(existing.durationMs, Math.max(0, Number(result.durationMs) || 0))
      if (result.error) existing.error = result.error
      resultsByKey.set(key, existing)
    }
  }

  for (const failure of phase.final.failures) {
    const spec = cleanText(failure.file || 'Unknown spec')
    const title = cleanText(failure.title || 'Unknown failing test or hook')
    const result = resultsByKey.get(testKey(phase.lane, spec, title)) || { attempts: phase.attempts.length, durationMs: 0, error: '' }
    runTestRowsByKey.set(testKey(phase.lane, spec, title), testRow({ lane: phase.lane, spec, title, status: 'Failed', ...result, error: failure.error || result.error }))
  }

  const finalFailures = new Set(phase.final.failures.map(failure => testKey(phase.lane, cleanText(failure.file), cleanText(failure.title))) )
  for (const attempt of phase.attempts.slice(0, -1)) {
    for (const failure of attempt.failures) {
      const spec = cleanText(failure.file || 'Unknown spec')
      const title = cleanText(failure.title || 'Unknown failing test or hook')
      const key = testKey(phase.lane, spec, title)
      if (!finalFailures.has(key) && !runTestRowsByKey.has(key)) {
        const result = resultsByKey.get(key) || { attempts: phase.attempts.length, durationMs: 0 }
        runTestRowsByKey.set(key, testRow({ lane: phase.lane, spec, title, status: 'Flaky', ...result, error: '' }))
      }
    }
  }
}

const slowSpecKeys = new Set(details.slowestSpecs.map(spec => `${spec.lane}\u0000${spec.file}`))
for (const phase of phases) {
  for (const result of phase.final.testResults) {
    const spec = cleanText(result.file || 'Unknown spec')
    const title = cleanText(result.title || 'Unknown test')
    const key = testKey(phase.lane, spec, title)
    if (slowSpecKeys.has(`${phase.lane}\u0000${spec}`) && !runTestRowsByKey.has(key)) {
      runTestRowsByKey.set(key, testRow({ lane: phase.lane, spec, title, status: 'SlowSpec', attempts: 1, durationMs: result.durationMs, error: '' }))
    }
  }
}
const runTestRows = [...runTestRowsByKey.values()].sort((left, right) =>
  left.status.localeCompare(right.status) || left.lane.localeCompare(right.lane) || left.spec.localeCompare(right.spec) || left.test.localeCompare(right.test)
)

fs.mkdirSync(outputDir, { recursive: true })
const slackPhaseLines = (Array.isArray(summary?.outcomes) ? summary.outcomes : []).map(outcome => {
  const status = outcome.blockedBy ? 'BLOCKED' : outcome.passed ? 'PASS' : outcome.reason ? 'INCOMPLETE' : 'FAIL'
  const label = outcome.name === 'constrained-ui' ? 'reviewer UI' : outcome.name
  if (outcome.reason) return `• ${label}: ${status} — ${cleanText(outcome.reason)}`
  if (outcome.blockedBy) return `• ${label}: ${status} — blocked by ${cleanText(outcome.blockedBy)}`
  if (!outcome.initialMetrics) return `• ${label}: ${status}`
  const initialTotal = (outcome.initialMetrics.testsPassing || 0) + (outcome.initialMetrics.testsFailing || 0)
  const finalFailed = outcome.finalMetrics?.testsFailing || 0
  const finalPassed = Math.max(0, initialTotal - finalFailed)
  const retryCount = Math.max(0, (outcome.attempts?.length || 0) - 1)
  return `• ${label}: ${status} — ${finalPassed} passed, ${finalFailed} failed, ${retryCount} ${retryCount === 1 ? 'retry' : 'retries'}`
})
fs.writeFileSync(path.join(outputDir, 'staged-slack-phases.txt'), `${slackPhaseLines.join('\n')}\n`)
const headers = ['Date', 'Build', 'Branch', 'OverallPassRate', 'ServicePassRate', 'UIPassRate', 'Duration', 'DurationMin', 'ServicePass', 'ServiceFail', 'UIPass', 'UIFail', 'Retries', 'SmokePass', 'SmokeFail', 'SmokePassRate']
const row = [date, build, branch, details.overallPassRate, details.servicePassRate, details.uiPassRate, durationHms(durationMs), details.durationMin, service.passed, service.failed, ui.passed, ui.failed, retries, smoke.passed, smoke.failed, details.smokePassRate]
fs.writeFileSync(path.join(outputDir, 'run-row.csv'), `${headers.join(',')}\n${row.map(csvCell).join(',')}\n`)
fs.writeFileSync(path.join(outputDir, `run-details-build-${build}.json`), `${JSON.stringify(details, null, 2)}\n`)
fs.writeFileSync(path.join(outputDir, 'run-test-rows.json'), `${JSON.stringify(runTestRows, null, 2)}\n`)
fs.writeFileSync(path.join(outputDir, 'test-history.json'), `${JSON.stringify(runTestRows, null, 2)}\n`)

function table(headers, rows) {
  return `<table><thead><tr>${headers.map(header => `<th>${escapeHtml(header)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
}

const displayedFailures = failedTests.slice(0, 15)
const htmlFailures = failedTests.length
  ? `${table(['Test', 'Spec file', 'Lane', 'Last error'], displayedFailures.map(test => [test.title, test.spec, test.lane, test.error]))}${failedTests.length > displayedFailures.length ? `<p class="note"><em>Showing top 15 of ${failedTests.length} failures — see Jenkins build logs or the Repeat Offenders table for full details.</em></p>` : ''}`
  : '<p class="success">None — all tests passed.</p>'
const htmlFlaky = flakyTests.length
  ? table(['Test', 'Spec file', 'Lane', 'Attempts'], flakyTests.map(test => [test.title, test.spec, test.lane, test.attempts]))
  : '<p>None.</p>'
const htmlSlowest = details.slowestSpecs.length
  ? table(['Spec file', 'Lane', 'Duration', 'Test count'], details.slowestSpecs.slice(0, 5).map(spec => [spec.file, spec.lane, durationLabel(spec.durationMs), spec.testCount]))
  : '<p>Not available.</p>'
const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>CI Run Summary — Build ${escapeHtml(build)}</title>
  <style>
    :root { color-scheme: light; font-family: Arial, sans-serif; color: #172b4d; background: #f4f5f7; }
    body { margin: 0; padding: 24px; }
    main { max-width: 1400px; margin: auto; background: #fff; padding: 32px; border-radius: 8px; box-shadow: 0 1px 4px #091e4226; }
    h1, h2 { color: #0052cc; } h2 { margin-top: 32px; }
    .meta { color: #5e6c84; margin-top: -8px; }
    .metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin: 24px 0; }
    .metric { background: #deebff; border-radius: 6px; padding: 14px; } .metric b { display: block; font-size: 1.4rem; margin-top: 4px; }
    .table-wrap { overflow-x: auto; } table { border-collapse: collapse; width: 100%; font-size: .9rem; } th, td { border: 1px solid #dfe1e6; padding: 9px; text-align: left; vertical-align: top; } th { background: #f4f5f7; } td:last-child { overflow-wrap: anywhere; }
    .success { color: #216e4e; font-weight: bold; }
  </style>
</head>
<body><main>
  <h1>CI Run Summary</h1>
  <p class="meta">Build ${escapeHtml(build)} · ${escapeHtml(date)} · ${escapeHtml(branch)}</p>
  <section class="metrics">
    <div class="metric">Overall pass rate<b>${escapeHtml(details.overallPassRate)}%</b></div>
    <div class="metric">Tests<b>${service.passed + smoke.passed + ui.passed} passed / ${service.failed + smoke.failed + ui.failed} failed</b></div>
    <div class="metric">Total duration<b>${escapeHtml(durationHms(durationMs))}</b></div>
    <div class="metric">Flaky retries<b>${escapeHtml(retries)}</b></div>
    <div class="metric">Final failures<b>${escapeHtml(failedTests.length)}</b></div>
  </section>
  <h2>Lane Breakdown</h2><div class="table-wrap">${table(['Lane', 'Passed', 'Failed', 'Pass rate'], [['@service', service.passed, service.failed, `${details.servicePassRate}%`], ['@smoke', smoke.passed, smoke.failed, `${details.smokePassRate}%`], ['@ui', ui.passed, ui.failed, `${details.uiPassRate}%`] ])}</div>
  <h2>Failed Tests &amp; Triage</h2><div class="table-wrap">${htmlFailures}</div>
  <h2>Flaky Tests (Passed on Retry)</h2><div class="table-wrap">${htmlFlaky}</div>
  <h2>Top 5 Slowest Specs</h2><div class="table-wrap">${htmlSlowest}</div>
</main></body>
</html>
`
fs.writeFileSync(path.join(outputDir, 'confluence-summary.html'), html)

console.log(`CI reporting: wrote staged-CI summary artifacts for ${phases.length} phase(s).`)
for (const warning of warnings) console.warn(`CI reporting warning: ${warning}`)
