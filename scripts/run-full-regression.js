#!/usr/bin/env node

const { spawnSync } = require('child_process')
const { allSpecs } = require('./full-regression-manifest')

const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx'
const args = [
  'cypress-parallel', '-s', 'cy:run:test:headed', '-t', '3',
  '--spec', ...allSpecs, '-p', 'cypress/parallel-reporter-config.json'
]

console.log(`Running ${allSpecs.length} TEST regression spec(s) with 3 worker(s), excluding Section 508.`)
const result = spawnSync(npx, args, { stdio: 'inherit', env: { ...process.env, NO_COLOR: '1' } })
process.exit(result.status || 0)
