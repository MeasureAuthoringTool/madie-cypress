#!/usr/bin/env node

/* eslint-disable @typescript-eslint/no-require-imports -- This Node CLI runs as CommonJS. */
const fs = require('fs')
const path = require('path')
const ts = require('typescript')

const root = process.cwd()
const strict = process.argv.includes('--strict')
const specRoot = path.join(root, 'cypress')
const laneTags = new Set(['@service', '@ui', '@accessibility'])
const stagedExcludedTag = '@staged-excluded'

function normalizePath(file) {
    return path.relative(root, file).split(path.sep).join('/')
}

function walk(directory, files = []) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const fullPath = path.join(directory, entry.name)
        if (entry.isDirectory()) {
            walk(fullPath, files)
        } else if (entry.isFile() && entry.name.endsWith('.cy.ts')) {
            files.push(fullPath)
        }
    }
    return files
}

function expectedLane(file) {
    const relative = normalizePath(file)
    if (relative.startsWith('cypress/e2e/Services/')) return '@service'
    if (relative.startsWith('cypress/e2e/WebInterface/508/')) return '@accessibility'
    if (relative.startsWith('cypress/e2e/WebInterface/')) return '@ui'
    return null
}

function callName(expression) {
    if (ts.isIdentifier(expression)) return expression.text
    if (ts.isPropertyAccessExpression(expression) && ts.isIdentifier(expression.expression)) {
        return expression.expression.text
    }
    return ''
}

function tagsFromOptions(options) {
    if (!options || !ts.isObjectLiteralExpression(options)) return []
    const property = options.properties.find((candidate) =>
        ts.isPropertyAssignment(candidate) && ts.isIdentifier(candidate.name) && candidate.name.text === 'tags'
    )
    if (!property) return []
    const initializer = property.initializer
    if (ts.isStringLiteral(initializer)) return [initializer.text]
    if (ts.isArrayLiteralExpression(initializer)) {
        return initializer.elements.filter(ts.isStringLiteral).map((element) => element.text)
    }
    return []
}

function callbackFor(call) {
    return [...call.arguments].reverse().find((argument) => ts.isArrowFunction(argument) || ts.isFunctionExpression(argument))
}

function titleFor(call) {
    const title = call.arguments[0]
    return title && ts.isStringLiteral(title) ? title.text : '<dynamic title>'
}

function testsIn(file) {
    const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true)
    const tests = []

    function visit(node, inheritedTags = [], suiteTitles = []) {
        if (!ts.isCallExpression(node)) {
            ts.forEachChild(node, (child) => visit(child, inheritedTags, suiteTitles))
            return
        }

        const name = callName(node.expression)
        const callback = callbackFor(node)
        const options = node.arguments.length > 1 ? node.arguments[1] : undefined
        const tags = [...new Set([...inheritedTags, ...tagsFromOptions(options)])]

        if ((name === 'describe' || name === 'context') && callback) {
            ts.forEachChild(callback.body, (child) => visit(child, tags, [...suiteTitles, titleFor(node)]))
            return
        }

        if ((name === 'it' || name === 'specify' || name === 'test') && callback) {
            tests.push({
                file: normalizePath(file),
                title: [...suiteTitles, titleFor(node)].join(' > '),
                expectedLane: expectedLane(file),
                lanes: tags.filter((tag) => laneTags.has(tag)),
                stagedExcluded: tags.includes(stagedExcludedTag)
            })
            return
        }

        ts.forEachChild(node, (child) => visit(child, inheritedTags, suiteTitles))
    }

    visit(source)
    return tests
}

const tests = walk(specRoot).flatMap(testsIn)
const missing = tests.filter((test) => !test.stagedExcluded && test.lanes.length === 0)
const doubleLane = tests.filter((test) => test.lanes.length > 1)
const pathMismatch = tests.filter((test) => test.expectedLane && test.lanes.length === 1 && test.lanes[0] !== test.expectedLane)

console.log('Staged CI tag audit')
console.log(`  tests inspected: ${tests.length}`)
console.log(`  missing lane: ${missing.length}`)
console.log(`  double lane: ${doubleLane.length}`)
console.log(`  path mismatch: ${pathMismatch.length}`)

for (const [label, findings] of [['Missing lane', missing], ['Double lane', doubleLane], ['Path mismatch', pathMismatch]]) {
    if (!findings.length) continue
    console.log(`\n${label} (${findings.length})`)
    for (const finding of findings.slice(0, 20)) {
        console.log(`  ${finding.file}: ${finding.title}`)
    }
    if (findings.length > 20) console.log(`  ... ${findings.length - 20} more`)
}

if (strict && (missing.length || doubleLane.length || pathMismatch.length)) {
    process.exit(1)
}
