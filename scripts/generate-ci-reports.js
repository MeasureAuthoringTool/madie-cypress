#!/usr/bin/env node

/* Converts existing staged-CI artifacts into portable Jenkins/Confluence files. */
const fs = require('fs')
const path = require('path')

const rootDir = path.resolve(__dirname, '..')
const stagedDir = path.join(rootDir, 'artifacts', 'staged-ci')
const outputDir = path.join(rootDir, 'ci-artifacts')
const build = process.env.BUILD_NUMBER || 'local'
const branch = process.env.GIT_BRANCH || 'main'
const date = new Date().toISOString().slice(0, 10)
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
  return String(value || '').replace(/[\r\n]+/g, ' ').replace(/\|/g, '\\|').trim()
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
    failed: Math.max(0, Number(execution.testsFailing) || 0),
    skipped: Math.max(0, Number(execution.testsSkipped) || 0),
    durationMs: Math.max(0, Number(execution.durationMs) || 0),
    failures: Array.isArray(summary.failures) ? summary.failures : []
  }
}

function readPhase(outcome) {
  const finalAttempt = outcome.attempts?.at(-1)
  if (!finalAttempt) return null
  const attempts = outcome.attempts.map(attempt => readAttempt(outcome.name, attempt)).filter(Boolean)
  const final = attempts.at(-1)
  if (!final) return null
  return { name: outcome.name, lane: outcome.name === 'service' ? '@service' : '@ui', attempts, final }
}

function durationLabel(durationMs) {
  const seconds = Math.round(durationMs / 1000)
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`
}

const summary = readJson(path.join(stagedDir, 'summary.json'))
const phases = (Array.isArray(summary?.outcomes) ? summary.outcomes : []).map(readPhase).filter(Boolean)
if (!phases.length) warnings.push('No staged-CI outcome/failure-summary artifacts were found.')

const totals = { '@service': { passed: 0, failed: 0 }, '@ui': { passed: 0, failed: 0 } }
const failedTests = []
const flakyTests = []
let durationMs = 0

for (const phase of phases) {
  totals[phase.lane].passed += phase.final.passed
  totals[phase.lane].failed += phase.final.failed
  durationMs += phase.final.durationMs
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
  failedTests.push(...phase.final.failures.map(failure => ({
    title: cleanText(failure.title || 'Unknown failing test or hook'),
    spec: cleanText(failure.file || 'Unknown spec'),
    lane: phase.lane,
    error: cleanText(failure.error || 'No error captured').slice(0, 180)
  })))
}

const service = totals['@service']
const ui = totals['@ui']
const retries = flakyTests.reduce((count, test) => count + Math.max(1, test.attempts - 1), 0)
const details = {
  date,
  build,
  branch,
  durationMin: Number((durationMs / 60000).toFixed(2)),
  overallPassRate: percent(service.passed + ui.passed, service.failed + ui.failed),
  servicePassRate: percent(service.passed, service.failed),
  uiPassRate: percent(ui.passed, ui.failed),
  retries,
  phases: phases.map(phase => ({ name: phase.name, lane: phase.lane, attempts: phase.attempts.map(attempt => ({ name: attempt.name, passed: attempt.passed, failed: attempt.failed, skipped: attempt.skipped, durationMs: attempt.durationMs })) })),
  failedTests,
  flakyTests,
  limitations: ['Existing staged-CI summaries provide aggregate phase duration, not per-spec duration.']
}

fs.mkdirSync(outputDir, { recursive: true })
const headers = ['Date', 'Build', 'Branch', 'OverallPassRate', 'ServicePassRate', 'UIPassRate', 'DurationMin', 'ServicePass', 'ServiceFail', 'UIPass', 'UIFail', 'Retries']
const row = [date, build, branch, details.overallPassRate, details.servicePassRate, details.uiPassRate, details.durationMin, service.passed, service.failed, ui.passed, ui.failed, retries]
fs.writeFileSync(path.join(outputDir, 'run-row.csv'), `${headers.join(',')}\n${row.map(csvCell).join(',')}\n`)
fs.writeFileSync(path.join(outputDir, 'run-details.json'), `${JSON.stringify(details, null, 2)}\n`)
fs.writeFileSync(path.join(outputDir, `run-details-build-${build}.json`), `${JSON.stringify(details, null, 2)}\n`)

const failures = failedTests.length
  ? failedTests.map(test => `- ${test.title} — ${test.spec} (${test.lane}): ${test.error}`).join('\n')
  : 'None — All tests passed'
const flaky = flakyTests.length
  ? flakyTests.map(test => `| ${test.title} | ${test.spec} | ${test.lane} | ${test.attempts} |`).join('\n')
  : '| None | — | — | — |'
const markdown = `# CI Run Summary\n\n| Build | Date | Branch | Overall Pass Rate | Total Duration | Flaky Retries |\n| --- | --- | --- | ---: | ---: | ---: |\n| ${build} | ${date} | ${branch} | ${details.overallPassRate}% | ${durationLabel(durationMs)} | ${retries} |\n\n## Lane Breakdown\n\n| Lane | Passed | Failed | Pass Rate |\n| --- | ---: | ---: | ---: |\n| @service | ${service.passed} | ${service.failed} | ${details.servicePassRate}% |\n| @ui | ${ui.passed} | ${ui.failed} | ${details.uiPassRate}% |\n\n## Failed Tests & Triage\n\n${failures}\n\n## Flaky Tests (Passed on Retry)\n\n| Test Name | Spec File | Lane | Attempts |\n| --- | --- | --- | ---: |\n${flaky}\n\n## Top 5 Slowest Specs (Worker Bottlenecks)\n\n| Spec File | Lane | Duration | Test Count |\n| --- | --- | ---: | ---: |\n| Not available from existing staged-CI summaries | — | — | — |\n\n_Existing staged-CI summaries do not contain per-spec duration; this table remains intentionally empty until that data is added to the existing reporter._\n`
fs.writeFileSync(path.join(outputDir, 'confluence-summary.md'), markdown)

console.log(`CI reporting: wrote staged-CI summary artifacts for ${phases.length} phase(s).`)
for (const warning of warnings) console.warn(`CI reporting warning: ${warning}`)
