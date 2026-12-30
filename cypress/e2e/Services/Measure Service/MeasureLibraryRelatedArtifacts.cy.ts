import { CreateMeasurePage, SupportedModels } from '../../../Shared/CreateMeasurePage'
import { QiCore6Cql } from '../../../Shared/FHIRMeasuresCQL'
import { MeasureGroupBody, TestData } from '../../../Shared/TestData'
import { Utilities } from '../../../Shared/Utilities'

type RelatedArtifact = {
    type?: string
    resource?: string
}

type LibraryResource = {
    resourceType: 'Library'
    name?: string
    relatedArtifact?: RelatedArtifact[]
}

type MeasureBundle = {
    entry: Array<{
        resource?: {
            resourceType?: string
        } | LibraryResource
    }>
}

const valueSets = {
    used: 'http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.113883.3.464.1003.108.12.1018',
    unused: 'http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.113762.1.4.1272.24'
}

const requireResource = <T>(resource: T | undefined, description: string): T => {
    expect(resource, description).to.exist

    if (!resource) {
        throw new Error(`Missing ${description}`)
    }

    return resource
}

const relatedArtifactResources = (library: LibraryResource): string[] =>
    (library.relatedArtifact ?? [])
        .filter((artifact) => artifact.type === 'depends-on')
        .map((artifact) => artifact.resource)
        .filter((resource): resource is string => Boolean(resource))

describe('Measure Library related artifacts', { tags: '@service' }, () => {
    const uniqueSuffix = Date.now()
    const measureName = `MeasureLibraryRelatedArtifacts${uniqueSuffix}`
    const cqlLibraryName = `MeasureLibraryRelatedArtifactsLibrary${uniqueSuffix}`
    const cql =
        QiCore6Cql.cqlCMS125.replace(
            'parameter "Measurement Period" Interval<DateTime>',
            `valueset "Neuraxial Anesthesia": '${valueSets.unused}'

parameter "Measurement Period" Interval<DateTime>`
        ) +
        `

define "MAT 10810 Initial Population":
  exists [Encounter: "Mammography"]`

    beforeEach('Create a measure with a declared but unused value set', () => {
        CreateMeasurePage.CreateMeasureAPI(measureName, cqlLibraryName, SupportedModels.qiCore6, { measureCql: cql })

        return TestData.saveCurrentMeasureCql()
            .then((response) => {
                TestData.expectSavedMeasureCql(response)

                const group: MeasureGroupBody = {
                    scoring: 'Cohort',
                    populationBasis: 'boolean',
                    populations: [TestData.population('initialPopulation', 'MAT 10810 Initial Population')],
                    measureGroupTypes: ['Outcome']
                }

                return TestData.requestMeasureGroup('POST', group)
            })
            .then((response) => {
                expect(response.status, JSON.stringify(response.body)).to.equal(201)
            })
    })

    afterEach('Clean up measure', () => {
        return Utilities.deleteMeasure(measureName, cqlLibraryName)
    })

    it('includes every declared value set in the Measure Library related artifacts', () => {
        TestData.requestMeasureBundle<MeasureBundle>().then((response) => {
            expect(response.status, JSON.stringify(response.body)).to.equal(200)

            const libraries = response.body.entry
                .map((entry) => entry.resource)
                .filter((resource): resource is LibraryResource => resource?.resourceType === 'Library')
            const measureLibrary = requireResource(
                libraries.find((library) => library.name === cqlLibraryName),
                'Measure Library resource'
            )
            expect(relatedArtifactResources(measureLibrary), 'Measure Library related artifacts').to.include.members([
                valueSets.used,
                valueSets.unused
            ])
        })
    })
})
