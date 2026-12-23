#!/usr/bin/env node

const fs = require('fs')
const path = require('path')
const ts = require('typescript')

const root = path.resolve(__dirname, '..')
const uiRoot = path.join(root, 'cypress', 'e2e', 'WebInterface')

function walk(directory, files = []) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name)
    if (entry.isDirectory()) walk(file, files)
    else if (entry.isFile() && entry.name.endsWith('.cy.ts')) files.push(file)
  }
  return files
}

function callName(expression) {
  if (ts.isIdentifier(expression)) return expression.text
  if (ts.isPropertyAccessExpression(expression) && ts.isIdentifier(expression.expression)) return expression.expression.text
  return ''
}

function tags(options) {
  if (!options || !ts.isObjectLiteralExpression(options)) return []
  const tag = options.properties.find((property) =>
    ts.isPropertyAssignment(property) && property.name.getText() === 'tags')
  if (!tag) return []
  if (ts.isStringLiteral(tag.initializer)) return [tag.initializer.text]
  if (ts.isArrayLiteralExpression(tag.initializer)) {
    return tag.initializer.elements.filter(ts.isStringLiteral).map((value) => value.text)
  }
  return []
}

function smokeTests(file) {
  const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true)
  const found = []
  function visit(node, inherited = [], skipped = false) {
    if (ts.isCallExpression(node)) {
      const name = callName(node.expression)
      const isSkipped = ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === 'skip'
      const activeTags = [...new Set([...inherited, ...tags(node.arguments[1])])]
      const callback = [...node.arguments].reverse().find((argument) =>
        ts.isArrowFunction(argument) || ts.isFunctionExpression(argument))
      if (['describe', 'context'].includes(name) && callback) {
        ts.forEachChild(callback.body, (child) => visit(child, activeTags, skipped || isSkipped))
        return
      }
      if (['it', 'specify'].includes(name) && callback) {
        if (activeTags.includes('@smoke')) {
          if (skipped || isSkipped) throw new Error(`Skipped test has @smoke: ${file}`)
          if (!activeTags.includes('@ui')) throw new Error(`Smoke test lacks @ui: ${file}`)
          found.push(node.arguments[0]?.getText(source) || '<dynamic>')
        }
        return
      }
    }
    ts.forEachChild(node, (child) => visit(child, inherited, skipped))
  }
  visit(source)
  return found
}

const smoke = []
for (const file of walk(uiRoot).sort()) {
  const tests = smokeTests(file)
  if (tests.length) smoke.push({ spec: path.relative(root, file).split(path.sep).join('/'), tests })
}
if (!smoke.length) throw new Error('No runnable @ui + @smoke tests found.')

module.exports = {
  smoke,
  phases: [{ name: 'smoke', tags: '@ui+@smoke', workers: 3, retryWorkers: 1, specs: smoke.map(({ spec }) => spec) }],
  allSpecs: smoke.map(({ spec }) => spec)
}

if (require.main === module) console.log(JSON.stringify(smoke, null, 2))
