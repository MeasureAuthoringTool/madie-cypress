#!/usr/bin/env node

/* eslint-disable @typescript-eslint/no-require-imports -- This Node CLI runs as CommonJS. */
const fs = require('fs')
const path = require('path')
const ts = require('typescript')
const smokeManifest = require('./staged-ci-smoke-manifest')

const rootDir = path.resolve(__dirname, '..')
const e2eRoot = path.join(rootDir, 'cypress', 'e2e')
const constrainedTags = new Set(['@reviewer', '@exclusive'])

function toRelative(file) {
  return path.relative(rootDir, file).split(path.sep).join('/')
}

function walk(directory, files = []) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name)
    if (entry.isDirectory()) walk(fullPath, files)
    else if (entry.isFile() && entry.name.endsWith('.cy.ts')) files.push(fullPath)
  }
  return files
}

function callName(expression) {
  if (ts.isIdentifier(expression)) return expression.text
  if (ts.isPropertyAccessExpression(expression) && ts.isIdentifier(expression.expression)) return expression.expression.text
  return ''
}

function tagsFromOptions(options) {
  if (!options || !ts.isObjectLiteralExpression(options)) return []
  const property = options.properties.find((candidate) =>
    ts.isPropertyAssignment(candidate) && ts.isIdentifier(candidate.name) && candidate.name.text === 'tags'
  )
  if (!property) return []
  if (ts.isStringLiteral(property.initializer)) return [property.initializer.text]
  if (ts.isArrayLiteralExpression(property.initializer)) {
    return property.initializer.elements.filter(ts.isStringLiteral).map((tag) => tag.text)
  }
  return []
}

function resourceTagsIn(file) {
  const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true)
  const tags = new Set()
  const visit = (node) => {
    if (ts.isCallExpression(node) && ['describe', 'context', 'it', 'specify', 'test'].includes(callName(node.expression))) {
      const options = node.arguments.length > 1 ? node.arguments[1] : undefined
  for (const tag of tagsFromOptions(options)) if (constrainedTags.has(tag)) tags.add(tag)
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return [...tags].sort()
}

const service = []
const ui = []
const reviewer = []
const heldOut = []
const excludedAccessibility = []

for (const file of walk(e2eRoot).sort()) {
  const relative = toRelative(file)
  if (relative.startsWith('cypress/e2e/Services/')) {
    service.push(relative)
    continue
  }
  if (!relative.startsWith('cypress/e2e/WebInterface/')) continue

  // Section 508 has its own Jenkins selections and does not participate in
  // either full-regression route. Classify it before resource tags so an
  // admin/reviewer accessibility spec cannot accidentally enter a UI lane.
  if (relative.startsWith('cypress/e2e/WebInterface/508/')) {
    excludedAccessibility.push(relative)
    continue
  }

  const resources = resourceTagsIn(file)
  if (resources.length > 1) {
    throw new Error(`${relative} has incompatible staged resource tags: ${resources.join(', ')}`)
  }
  if (resources[0] === '@reviewer') reviewer.push(relative)
  else if (resources[0]) heldOut.push({ spec: relative, reason: resources[0] })
  else ui.push(relative)
}

const phases = [
  { name: 'service', tags: '@service', workers: 1, gate: true, specs: service },
  { ...smokeManifest.phases[0], gate: true },
  { name: 'ui', tags: '@ui+-@smoke+-@reviewer+-@exclusive', workers: 3, specs: ui },
  { name: 'constrained-ui', tags: '@ui+@reviewer', workers: 1, specs: reviewer }
]

if (phases.some((phase) => phase.specs.length === 0)) {
  throw new Error('The full staged manifest has an empty executable phase.')
}

module.exports = {
  phases,
  allSpecs: [...new Set(phases.flatMap((phase) => phase.specs))],
  heldOut,
  excludedAccessibility
}
