import { CreateMeasurePage, SupportedModels } from '../../../Shared/CreateMeasurePage'
import { QiCore6Cql } from '../../../Shared/FHIRMeasuresCQL'
import { MeasureGroupBody, TestData } from '../../../Shared/TestData'
import { Utilities } from '../../../Shared/Utilities'

type LinkIdExtension = {
    url: string
    valueString?: string
}

type ExportedComponent = {
    id?: string
    extension: LinkIdExtension[]
    criteria?: {
        expression?: string
    }
}

type ExportedMeasure = {
    resourceType: 'Measure'
    group: Array<ExportedComponent & {
        population: ExportedComponent[]
        stratifier: ExportedComponent[]
    }>
    supplementalData: ExportedComponent[]
}

type MeasureBundle = {
    entry: Array<{
        resource?: ExportedMeasure
    }>
}

type SourcePopulation = {
    id: string
    name: string
    definition: string
    displayId?: string
}

type SourceGroup = Omit<MeasureGroupBody, 'id' | 'populations'> & {
    id: string
    populations: SourcePopulation[]
}

const linkIdUrls = {
    group: 'http://hl7.org/fhir/5.0/StructureDefinition/extension-Measure.group.linkId',
    population: 'http://hl7.org/fhir/5.0/StructureDefinition/extension-Measure.group.population.linkId',
    stratifier: 'http://hl7.org/fhir/5.0/StructureDefinition/extension-Measure.group.stratifier.linkId',
    supplementalData: 'http://hl7.org/fhir/5.0/StructureDefinition/extension-Measure.supplementalData.linkId'
}

const ids = {
    initialPopulation: '1c0f3a30-7c7a-4872-aea2-51e7d5f7de01',
    denominator: '1c0f3a30-7c7a-4872-aea2-51e7d5f7de02',
    numerator: '1c0f3a30-7c7a-4872-aea2-51e7d5f7de03',
    measureObservation: '1c0f3a30-7c7a-4872-aea2-51e7d5f7de04',
    numeratorObservation: '1c0f3a30-7c7a-4872-aea2-51e7d5f7de05',
    stratification: '1c0f3a30-7c7a-4872-aea2-51e7d5f7de06',
    supplementalData: '1c0f3a30-7c7a-4872-aea2-51e7d5f7de07',
    riskAdjustment: '1c0f3a30-7c7a-4872-aea2-51e7d5f7de08'
}

const assertLinkId = (element: ExportedComponent, url: string, expectedId: string) => {
    const matchingExtensions = element.extension.filter((extension) => extension.url === url)

    expect(matchingExtensions, `${url} extension`).to.have.length(1)
    expect(matchingExtensions[0].valueString).to.equal(expectedId)
}

const requireExport = <T>(value: T | undefined, description: string): T => {
    expect(value, description).to.exist

    if (!value) {
        throw new Error(`Missing ${description}`)
    }

    return value
}

describe('Measure bundle population link ID extensions', { tags: '@service' }, () => {
    const measureName = `PopulationLinkIdBundle${Date.now()}`
    const cqlLibraryName = `PopulationLinkIdBundleLibrary${Date.now()}`
    const cql = `${QiCore6Cql.cqlCMS125}\n\ndefine function "Measure Observation"(): 1`
    let sourceGroup: SourceGroup

    beforeEach('Create a measure with every link ID-bearing component', () => {
        CreateMeasurePage.CreateMeasureAPI(measureName, cqlLibraryName, SupportedModels.qiCore6, { measureCql: cql })
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        TestData.readMeasure().then((response) => {
            return TestData.updateMeasure({
                ...response.body,
                supplementalData: [{ id: ids.supplementalData, definition: 'SDE Race' }],
                riskAdjustments: [{ id: ids.riskAdjustment, definition: 'Stratification 1' }]
            }).then((updateResponse) => {
                expect(updateResponse.status, JSON.stringify(updateResponse.body)).to.equal(200)
            })
        })

        const group: MeasureGroupBody = {
            scoring: 'Ratio',
            populationBasis: 'boolean',
            populations: [
                { id: ids.initialPopulation, name: 'initialPopulation', definition: 'Initial Population' },
                { id: ids.denominator, name: 'denominator', definition: 'Denominator' },
                { id: ids.numerator, name: 'numerator', definition: 'Numerator' }
            ],
            measureObservations: [
                {
                    id: ids.measureObservation,
                    definition: 'Measure Observation',
                    criteriaReference: ids.denominator,
                    aggregateMethod: 'Count'
                },
                {
                    id: ids.numeratorObservation,
                    definition: 'Measure Observation',
                    criteriaReference: ids.numerator,
                    aggregateMethod: 'Average'
                }
            ],
            stratifications: [
                {
                    id: ids.stratification,
                    cqlDefinition: 'Stratification 1',
                    associations: ['initialPopulation']
                }
            ],
            measureGroupTypes: ['Outcome']
        }

        TestData.requestMeasureGroup<SourceGroup>('POST', group).then((response) => {
            expect(response.status, JSON.stringify(response.body)).to.equal(201)
            sourceGroup = response.body
        })
    })

    afterEach('Clean up measure', () => {
        return Utilities.deleteMeasure(measureName, cqlLibraryName)
    })

    it('adds internal IDs without changing exported display IDs', () => {
        TestData.requestMeasureBundle<MeasureBundle>().then((response) => {
            expect(response.status, JSON.stringify(response.body)).to.equal(200)
            const measure = requireExport(
                response.body.entry.find((entry) => entry.resource?.resourceType === 'Measure')?.resource,
                'bundle Measure resource'
            )

            const exportedGroup = measure.group[0]
            assertLinkId(exportedGroup, linkIdUrls.group, sourceGroup.id)

            sourceGroup.populations.forEach((sourcePopulation) => {
                const exportedPopulation = exportedGroup.population.find(
                    (population) => population.criteria?.expression === sourcePopulation.definition
                )
                const population = requireExport(exportedPopulation, `${sourcePopulation.name} export`)
                expect(population.id, `${sourcePopulation.name} display ID`).to.equal(
                    sourcePopulation.displayId || sourcePopulation.id
                )
                assertLinkId(population, linkIdUrls.population, sourcePopulation.id)
            })

            const exportedObservations = exportedGroup.population.filter(
                (population) => population.criteria?.expression === 'Measure Observation'
            )
            expect(exportedObservations, 'measure observation exports').to.have.length(2)
            assertLinkId(exportedObservations[0], linkIdUrls.population, ids.measureObservation)
            assertLinkId(exportedObservations[1], linkIdUrls.population, ids.numeratorObservation)

            const exportedStratification = exportedGroup.stratifier.find(
                (stratifier) => stratifier.criteria?.expression === 'Stratification 1'
            )
            assertLinkId(
                requireExport(exportedStratification, 'stratification export'),
                linkIdUrls.stratifier,
                ids.stratification
            )

            const exportedSde = measure.supplementalData.find(
                (supplementalData) => supplementalData.criteria?.expression === 'SDE Race'
            )
            assertLinkId(
                requireExport(exportedSde, 'SDE export'),
                linkIdUrls.supplementalData,
                ids.supplementalData
            )

            const exportedRav = measure.supplementalData.find(
                (supplementalData) => supplementalData.criteria?.expression === 'Stratification 1'
            )
            assertLinkId(
                requireExport(exportedRav, 'RAV export'),
                linkIdUrls.supplementalData,
                ids.riskAdjustment
            )
        })
    })
})
