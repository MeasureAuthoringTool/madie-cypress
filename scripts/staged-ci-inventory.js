#!/usr/bin/env node

/* eslint-disable @typescript-eslint/no-require-imports -- This Node CLI runs as CommonJS. */
const fs = require('fs')
const path = require('path')

const root = process.cwd()
const specRoot = path.join(root, 'cypress')
const jsonOutput = process.argv.includes('--json')
const laneRoots = [
    { lane: 'service', directory: path.join(specRoot, 'e2e', 'Services') },
    { lane: 'ui', directory: path.join(specRoot, 'e2e', 'WebInterface') }
]
const resourceMarkers = [
    { resource: 'reviewer', pattern: /\b(?:ReviewerLogin|reserveReviewer|releaseReviewer)\s*\(/ },
    { resource: 'admin', pattern: /\bAdminLogin\s*\(/ },
    { resource: 'alternate-user', pattern: /\b(?:AltLogin|AltUser|selectedAltUser)\b/ }
]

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

function laneFor(file) {
    const lane = laneRoots.find(({ directory }) => file.startsWith(`${directory}${path.sep}`))
    return lane ? lane.lane : 'out-of-tree'
}

function testCount(content) {
    return (content.match(/\b(?:it|specify|test)(?:\.skip|\.only)?\s*\(/g) || []).length
}

function skippedDeclarationCount(content) {
    return (content.match(/\b(?:describe|context|it|specify|test)\.skip\s*\(/g) || []).length
}

function tagMentions(content) {
    const tags = new Set()

    for (const match of content.matchAll(/['"](@(?:service|ui|smoke|reviewer|admin|exclusive|pair))['"]/g)) {
        tags.add(match[1])
    }

    return Array.from(tags).sort()
}

function inventoryEntry(file) {
    const content = fs.readFileSync(file, 'utf8')

    return {
        path: normalizePath(file),
        proposedLane: laneFor(file),
        testCount: testCount(content),
        skippedDeclarationCount: skippedDeclarationCount(content),
        existingTags: tagMentions(content),
        resourceMarkers: resourceMarkers.filter(({ pattern }) => pattern.test(content)).map(({ resource }) => resource)
    }
}

const specs = walk(specRoot).map(inventoryEntry).sort((left, right) => left.path.localeCompare(right.path))
const byLane = Object.fromEntries(
    ['service', 'ui', 'out-of-tree'].map((lane) => {
        const laneSpecs = specs.filter((spec) => spec.proposedLane === lane)
        return [lane, {
            specCount: laneSpecs.length,
            testCount: laneSpecs.reduce((total, spec) => total + spec.testCount, 0),
            skippedDeclarationCount: laneSpecs.reduce((total, spec) => total + spec.skippedDeclarationCount, 0)
        }]
    })
)
const resourceCandidates = specs.filter((spec) => spec.resourceMarkers.length > 0)
const report = { byLane, resourceCandidates, specs }

if (jsonOutput) {
    console.log(JSON.stringify(report, null, 2))
    process.exit(0)
}

console.log('Staged CI inventory')
for (const [lane, counts] of Object.entries(byLane)) {
    console.log(`  ${lane}: ${counts.specCount} specs, ${counts.testCount} tests, ${counts.skippedDeclarationCount} skipped declarations`)
}
console.log(`  resource-sensitive candidates: ${resourceCandidates.length}`)

for (const spec of resourceCandidates) {
    console.log(`    ${spec.resourceMarkers.join(', ')}: ${spec.path}`)
}

if (byLane['out-of-tree'].specCount > 0) {
    console.log('\nDecision required: classify each out-of-tree spec before the staged coverage gate is enabled.')
}
