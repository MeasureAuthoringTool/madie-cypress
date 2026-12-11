import { CreateMeasurePage, SupportedModels } from '../../../Shared/CreateMeasurePage'
import { QiCore6Cql } from '../../../Shared/FHIRMeasuresCQL'
import {
    MeasureGroupPage,
    MeasureScoring,
    MeasureType,
    PopulationBasis
} from '../../../Shared/MeasureGroupPage'
import { TestData } from '../../../Shared/TestData'
import { Utilities } from '../../../Shared/Utilities'

const reportingTimingUrl = 'http://hl7.org/fhir/uv/cqm/StructureDefinition/cqm-reportingTiming'

describe('Reporting Timing measure bundle extension', { tags: '@service' }, () => {
    const measureName = `ReportingTimingBundle${Date.now()}`
    const cqlLibraryName = `ReportingTimingBundleLibrary${Date.now()}`

    beforeEach('Create a FHIR measure with Reporting Time', () => {
        CreateMeasurePage.CreateMeasureAPI(measureName, cqlLibraryName, SupportedModels.qiCore6, {
            measureCql: QiCore6Cql.cqlCMS125
        })
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        MeasureGroupPage.CreateMeasureGroupAPI(MeasureType.outcome, PopulationBasis.boolean, MeasureScoring.Proportion, {
            initialPopulation: 'Initial Population',
            denominator: 'Denominator',
            numerator: 'Numerator'
        })
        TestData.readMeasure().then((response) => {
            return TestData.updateMeasure({
                ...response.body,
                measureMetaData: {
                    ...response.body.measureMetaData,
                    reportingTiming: {
                        repeat: {
                            frequency: 1,
                            period: 1,
                            periodUnit: 'a',
                            timeOfDay: ['00:00:00']
                        }
                    }
                }
            }).then((updateResponse) => {
                expect(updateResponse.status, JSON.stringify(updateResponse.body)).to.equal(200)
            })
        })
    })

    afterEach('Clean up measure', () => {
        return Utilities.deleteMeasure(measureName, cqlLibraryName)
    })

    it('adds Reporting Timing as a Measure-level valueTiming extension', () => {
        TestData.requestMeasureBundle().then((response) => {
            expect(response.status, JSON.stringify(response.body)).to.equal(200)
            const measure = response.body.entry.find((entry) => entry.resource?.resourceType === 'Measure')?.resource
            expect(measure, 'bundle Measure resource').to.exist

            const reportingTiming = measure.extension.find((extension) => extension.url === reportingTimingUrl)
            expect(reportingTiming, 'Reporting Timing extension').to.exist
            expect(reportingTiming.valueTiming.repeat).to.deep.equal({
                frequency: 1,
                period: 1,
                periodUnit: 'a',
                timeOfDay: ['00:00:00']
            })
        })
    })
})
