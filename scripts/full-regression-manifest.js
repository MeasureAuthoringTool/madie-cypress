#!/usr/bin/env node

const glob = require('glob')

const allSpecs = glob.sync('cypress/e2e/**/*.cy.ts', {
  ignore: ['cypress/e2e/WebInterface/508/**/*.cy.ts'],
  nodir: true,
  posix: true
}).sort()

if (!allSpecs.length) {
  throw new Error('The full regression manifest contains no executable specs.')
}

module.exports = { allSpecs }
