#!/usr/bin/env node

/* eslint-disable @typescript-eslint/no-require-imports -- This Node CLI runs as CommonJS. */
const fs = require('fs')
const path = require('path')
const ts = require('typescript')

const root = process.cwd()
const strict = process.env.QUALITY_AUDIT_STRICT === 'true'
const failOnArgIndex = process.argv.indexOf('--fail-on')
const failOnValue = failOnArgIndex >= 0 ? process.argv[failOnArgIndex + 1] : process.env.QUALITY_AUDIT_FAIL_ON || ''
const failOn = new Set(
    failOnValue
        .split(',')
        .map((name) => name.trim())
        .filter(Boolean)
)
const ignoredDirectories = new Set([
    '.git',
    'artifacts',
    'ci-artifacts',
    'cypress/downloads',
    'cypress/results',
    'lighthouse-report',
    'mochawesome-report',
    'node_modules',
    'runner-results'
])

const checks = [
    {
        name: 'focused tests',
        pattern: /\b(describe|context|it)\.only\(/g,
        guidance: 'Committed focused tests can silently shrink the suite.'
    },
    {
        name: 'skipped tests',
        pattern: /\b(describe|context|it)\.skip\(/g,
        guidance: 'Skipped tests need an owner, ticket, or removal decision.'
    },
    {
        name: 'manual fixture path plumbing',
        pattern: /cypress\/fixtures\/['"`]?\s*\+|cypress\/fixtures\/[^'"`]*(measureId|cqlLibraryId)/g,
        guidance: 'Use TestData fixture helpers so user allocation and path conventions live in one place.'
    },
    {
        name: 'manual access token plumbing',
        pattern: /cy\.getCookie\(['"]accessToken['"]\)/g,
        guidance: 'Use TestData.withAccessToken or domain API helpers so auth handling is consistent.'
    },
    {
        name: 'fixed waits',
        pattern: /cy\.wait\(\s*\d+/g,
        guidance: 'Prefer route aliases, visible/enabled assertions, or purpose-built polling helpers.'
    },
    {
        name: 'forced interactions',
        pattern: /force:\s*true/g,
        guidance: 'Use only when validating intentionally hidden/native controls; otherwise fix readiness or selectors.'
    },
    {
        name: 'global uncaught exception suppression',
        pattern: /uncaught:exception/g,
        guidance: 'Suppressing app exceptions globally hides product regressions.'
    },
    {
        name: 'inline npm node scripts',
        pattern: /node -e/g,
        guidance: 'Move logic into versioned scripts so it can be reviewed and tested.'
    },
    {
        name: 'duplicated NO_COLOR prefixes',
        pattern: /NO_COLOR=1\s+NO_COLOR=1/g,
        guidance: 'Script sprawl creates drift; consolidate command builders.'
    },
    {
        name: 'obvious script typos',
        pattern: /windows::|wiindows/g,
        guidance: 'Broken scripts rot trust in the test harness.'
    },
    {
        name: 'shared mutable state',
        guidance: 'Avoid mutable `let` variables in describe blocks; use Cypress aliases (`cy.wrap().as()`) or reset state in `beforeEach`.'
    },
    {
        name: 'fragile selectors',
        guidance: 'Prefer `data-testid`, `cy.findByRole`, or `cy.contains` over fragile CSS classes, tags, or positional selectors.'
    }
]

function normalizePath(filePath) {
    return filePath.split(path.sep).join('/')
}

function shouldIgnore(relativePath) {
    const normalizedPath = normalizePath(relativePath)

    if (normalizedPath === 'scripts/quality-audit.js') {
        return true
    }

    return Array.from(ignoredDirectories).some((ignoredPath) => {
        return normalizedPath === ignoredPath || normalizedPath.startsWith(`${ignoredPath}/`)
    })
}

function hasApprovedUncaughtExceptionSuppression(relativePath, content) {
    return (
        normalizePath(relativePath) === 'cypress/support/e2e.ts' &&
        content.includes('quality-audit: ignore global uncaught exception suppression')
    )
}

function lineNumberAt(content, index) {
    return content.slice(0, index).split(/\r?\n/).length
}

function hasInlineIgnore(lines, lineNumber, checkName) {
    const directive = '// quality-audit-ignore '
    const checkPrefix = `${checkName} - `

    return [lines[lineNumber - 2], lines[lineNumber - 1]].some((line) => {
        const text = line?.trim()

        return Boolean(
            text?.startsWith(directive) &&
            text.slice(directive.length).startsWith(checkPrefix) &&
            text.slice(directive.length + checkPrefix.length).trim()
        )
    })
}

function regexMatches(pattern, content) {
    const matches = []
    const originalLastIndex = pattern.lastIndex
    let match

    pattern.lastIndex = 0
    while ((match = pattern.exec(content))) {
        matches.push({ index: match.index })
    }
    pattern.lastIndex = originalLastIndex

    return matches
}

function fragileSelectorMatches(content) {
    const matches = []
    const literalGet = /cy\.get\(\s*(['"`])([\s\S]*?)\1\s*[),]/g
    const rawTag = /^(div|span|button|input|table|tr|td|ul|li|form|label)\b/i
    const positionalPseudoClass = /:(nth-child|nth-of-type|first-child|last-child)\b/i
    let match

    while ((match = literalGet.exec(content))) {
        const selector = match[2].trim()

        if (/^(\.|#)/.test(selector) || rawTag.test(selector) || positionalPseudoClass.test(selector)) {
            matches.push({ index: match.index })
        }
    }

    return matches
}

function sharedMutableStateMatches(file, content) {
    if (!/\.(js|ts)$/.test(file)) {
        return []
    }

    const scriptKind = file.endsWith('.ts') ? ts.ScriptKind.TS : ts.ScriptKind.JS
    const sourceFile = ts.createSourceFile(file, content, ts.ScriptTarget.Latest, true, scriptKind)
    const matches = []

    function isDescribeOrContextCall(node) {
        return ts.isCallExpression(node) &&
            ts.isIdentifier(node.expression) &&
            (node.expression.text === 'describe' || node.expression.text === 'context')
    }

    function visit(node) {
        if (isDescribeOrContextCall(node)) {
            const callback = node.arguments[node.arguments.length - 1]

            if (callback && (ts.isArrowFunction(callback) || ts.isFunctionExpression(callback)) && ts.isBlock(callback.body)) {
                for (const statement of callback.body.statements) {
                    if (ts.isVariableStatement(statement) && (statement.declarationList.flags & ts.NodeFlags.Let)) {
                        matches.push({ index: statement.getStart(sourceFile) })
                    }
                }
            }
        }

        ts.forEachChild(node, visit)
    }

    visit(sourceFile)
    return matches
}

function matchesFor(check, file, content) {
    if (check.name === 'shared mutable state') {
        return sharedMutableStateMatches(file, content)
    }

    if (check.name === 'fragile selectors') {
        return fragileSelectorMatches(content)
    }

    return regexMatches(check.pattern, content)
}

function walk(directory, files = []) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const fullPath = path.join(directory, entry.name)
        const relativePath = path.relative(root, fullPath)

        if (shouldIgnore(relativePath)) {
            continue
        }

        if (entry.isDirectory()) {
            walk(fullPath, files)
        } else if (/\.(js|json|ts)$/.test(entry.name)) {
            files.push(fullPath)
        }
    }

    return files
}

function lineCount(file) {
    return fs.readFileSync(file, 'utf8').split(/\r?\n/).length
}

function filesUnder(files, directory) {
    return files.filter((file) => normalizePath(path.relative(root, file)).startsWith(`${directory}/`))
}

function printLargestFiles(files, title) {
    console.log(`\n${title}`)

    for (const file of files
        .map((sourceFile) => ({ file: path.relative(root, sourceFile), lines: lineCount(sourceFile) }))
        .sort((a, b) => b.lines - a.lines)
        .slice(0, 8)) {
        console.log(`  ${file.lines.toString().padStart(5)}  ${file.file}`)
    }
}

const sourceFiles = walk(root)
const specFiles = filesUnder(sourceFiles, 'cypress/e2e').filter((file) => file.endsWith('.cy.ts'))
const sharedFiles = filesUnder(sourceFiles, 'cypress/Shared')
const supportFiles = filesUnder(sourceFiles, 'cypress/support')
const scriptFiles = filesUnder(sourceFiles, 'scripts')
const totalSpecLines = specFiles.reduce((total, file) => total + lineCount(file), 0)
const totalSharedLines = sharedFiles.reduce((total, file) => total + lineCount(file), 0)
const totalSupportLines = supportFiles.reduce((total, file) => total + lineCount(file), 0)
const totalScriptLines = scriptFiles.reduce((total, file) => total + lineCount(file), 0)
const findings = new Map(checks.map((check) => [check.name, { ...check, count: 0, ignored: 0, files: new Map() }]))

for (const file of sourceFiles) {
    const relativePath = path.relative(root, file)
    const content = fs.readFileSync(file, 'utf8')
    const lines = content.split(/\r?\n/)

    for (const check of checks) {
        if (
            check.name === 'global uncaught exception suppression' &&
            hasApprovedUncaughtExceptionSuppression(relativePath, content)
        ) {
            continue
        }

        const matches = matchesFor(check, file, content)

        if (matches.length) {
            const finding = findings.get(check.name)
            const lineNumbers = []

            for (const match of matches) {
                const lineNumber = lineNumberAt(content, match.index)

                if (hasInlineIgnore(lines, lineNumber, check.name)) {
                    finding.ignored += 1
                } else {
                    finding.count += 1
                    lineNumbers.push(lineNumber)
                }
            }

            if (lineNumbers.length) {
                finding.files.set(relativePath, lineNumbers)
            }
        }
    }
}

console.log('MADiE Cypress quality audit')
console.log('Source scan excludes generated reports, downloads, runner results, and node_modules.')
console.log(
    `Inventory: ${specFiles.length} specs / ${totalSpecLines} spec lines; ` +
        `${sharedFiles.length} shared files / ${totalSharedLines} shared lines; ` +
        `${supportFiles.length} support files / ${totalSupportLines} support lines; ` +
        `${scriptFiles.length} scripts / ${totalScriptLines} script lines.`
)

printLargestFiles(specFiles, 'Largest spec files')
printLargestFiles(sharedFiles, 'Largest shared test helpers')

let hasFindings = false

for (const finding of findings.values()) {
    if (!finding.count) {
        continue
    }

    hasFindings = true
    console.log(`\n${finding.name}: ${finding.count}`)
    console.log(`  ${finding.guidance}`)

    for (const [file, lineNumbers] of Array.from(finding.files.entries())
        .sort((a, b) => b[1].length - a[1].length)
        .slice(0, 8)) {
        console.log(`  ${lineNumbers.length.toString().padStart(3)}  ${file} (lines: ${lineNumbers.join(', ')})`)
    }

    if (finding.ignored) {
        console.log(`  ${finding.ignored} inline finding(s) suppressed with documented reasons.`)
    }
}

if (!hasFindings) {
    console.log('\nNo tracked quality smells found.')
}

const failedChecks = Array.from(findings.values()).filter((finding) => finding.count && failOn.has(finding.name))

if (failedChecks.length) {
    console.error(
        `\nFailing because configured quality checks found issues: ${failedChecks.map((check) => check.name).join(', ')}`
    )
    process.exit(1)
}

if (strict && hasFindings) {
    process.exit(1)
}
