import { Utilities } from '../../../Shared/Utilities'
import { Environment } from '../../../Shared/Environment'
import { CreateMeasurePage, SupportedModels } from '../../../Shared/CreateMeasurePage'
import { MeasureGroupPage } from '../../../Shared/MeasureGroupPage'
import { TestCasesPage } from '../../../Shared/TestCasesPage'
import { v4 as uuidv4 } from 'uuid'
import { QiCore6Cql } from '../../../Shared/FHIRMeasuresCQL'
import { TestCaseJson } from '../../../Shared/TestCaseJson'
import { OktaLogin } from '../../../Shared/OktaLogin'
import { TestData } from '../../../Shared/TestData'
import { Measure, TestCase, GroupPopulation, PopulationType } from '@madie/madie-models'
const dayjs = require('dayjs')

const now = Date.now()
const measure = {
    name: 'AdminCorrectExpValues' + now,
    libraryName: 'ACExpValuesLib' + now,
    ecqmTitle: 'ACEV',
    model: SupportedModels.qiCore6,
    mpStartDate: dayjs().subtract('1', 'year').format('YYYY-MM-DD'),
    mpEndDate: dayjs().format('YYYY-MM-DD')
}
const measureCQL = QiCore6Cql.cqlCMS1017
const testCase = TestCaseJson.fromCMS1017NumPass
let harpUser = ''

describe('Admin API - Reset test case expected values', { tags: '@service' }, () => {
    afterEach('Clean up', () => {
        return Utilities.deleteVersionedMeasure(measure.name, measure.libraryName).then(() => {
            return Utilities.deleteMeasure(measure.name, measure.libraryName, false, false, 2)
        })
    })

    it('Reset test case expected values of current draft back to state from last version of the measure', () => {
        const adminAPIKey = Environment.credentials().adminApiKey
        // establish original measure - measureId
        CreateMeasurePage.CreateMeasureAPI(measure.name, measure.libraryName, SupportedModels.qiCore6, {
            measureCql: measureCQL
        })
        MeasureGroupPage.CreateRatioMeasureGroupAPI(
            false,
            false,
            'Initial Population',
            'Numerator',
            'Denominator',
            'Encounter'
        )
        TestCasesPage.CreateTestCaseAPI('title', 'series', 'desc', testCase)
        TestData.saveMeasureCql(`${measureCQL}\n`).then((response) => {
            TestData.expectSavedMeasureCql(response)
        })

        // set expected value "true" on test case
        let updatedTestCase: TestCase
        TestData.readMeasureId().then((measureId) => {
            return TestData.readTestCaseId().then((testCaseId) => {
                return TestData.requestWithAccessToken<TestCase>({
                    failOnStatusCode: false,
                    url: `/api/measures/${measureId}/test-cases/${testCaseId}`,
                    method: 'GET'
                }).then((response) => {
                    expect(response.status).to.eql(200)

                    return TestData.readMeasureGroupId().then((groupId) => {
                        const tcExpectedValue: GroupPopulation = {
                            groupId: groupId,
                            populationBasis: 'Encounter',
                            populationValues: [
                                {
                                    actual: 1,
                                    expected: 1,
                                    id: uuidv4(),
                                    name: PopulationType.INITIAL_POPULATION
                                }
                            ],
                            scoring: 'Ratio',
                            stratificationValues: []
                        }

                        // response.body = original test case, .assign() is TS needed to merge the data into 1 object
                        updatedTestCase = Object.assign(response.body, { groupPopulations: [tcExpectedValue] })

                        return TestData.requestWithAccessToken<TestCase>({
                            failOnStatusCode: false,
                            url: `/api/measures/${measureId}/test-cases/${testCaseId}`,
                            body: updatedTestCase,
                            method: 'PUT'
                        }).then((response) => {
                            expect(response.status).to.eql(200)
                        })
                    })
                })
            })
        })

        // version measure
        TestData.versionMeasure('major', 0, { failOnStatusCode: false }).then((response) => {
            expect(response.status).to.eql(200)
            expect(response.body.version).to.include('1.0.000')
        })

        // create draft
        TestData.requestMeasureDraft({
            measureName: measure.name,
            cqlLibraryName: measure.libraryName,
            model: measure.model,
            createdBy: harpUser,
            cql: 'cohortMeasureCQL',
            elmJson: 'elmJson',
            ecqmTitle: 'ecqmTitle',
            measurementPeriodStart: measure.mpStartDate + 'T00:00:00.000Z',
            measurementPeriodEnd: measure.mpEndDate + 'T00:00:00.000Z'
        }).then((response) => {
            expect(response.status).to.eql(201)
            return TestData.writeFixture('measureId2', response.body.id)
                .then(() => {
                    return TestData.writeFixture('versionId2', response.body.versionId)
                })
                .then(() => {
                    return TestData.writeFixture('measureSetId2', response.body.measureSetId)
                })
                .then(() => {
                    return TestData.writeTestCaseId(response.body.testCases[0].id, 2)
                })
        })

        /* 
            current state:
            versioned measure = measureId, testCaseId - testcase expected value = true
            draft measure = measureId2, testCaseId2 - testcase expected value = true
        */

        // get testcase data on draft measure
        let testCaseResponse: TestCase
        TestData.readMeasureId(2).then((measureId) => {
            return TestData.readTestCaseId(2).then((testCaseId) => {
                return TestData.requestWithAccessToken<TestCase>({
                    failOnStatusCode: false,
                    url: `/api/measures/${measureId}/test-cases/${testCaseId}`,
                    method: 'GET'
                }).then((response) => {
                    expect(response.status).to.eql(200)
                    testCaseResponse = response.body

                    // update tc - expected value = false
                    testCaseResponse.groupPopulations[0].populationValues[0].expected = false

                    return TestData.requestWithAccessToken<TestCase>({
                        failOnStatusCode: false,
                        url: `/api/measures/${measureId}/test-cases/${testCaseId}`,
                        method: 'PUT',
                        body: testCaseResponse
                    }).then((response) => {
                        expect(response.status).to.eql(200)
                        expect(response.body.groupPopulations[0].populationValues[0].expected).eql(false)
                    })
                })
            })
        })

        // hit admin endpoint to reset draft measure's tc to versioned measure values
        TestData.readMeasureId().then((measureId) => {
            return TestData.requestMeasureById<Measure>('GET', measureId, { failOnStatusCode: false }).then(
                (response) => {
                    expect(response.status).to.eql(200)
                    const versionedMeasure: Measure = response.body

                    OktaLogin.setupAdminSession()

                    return TestData.readMeasureId(2).then((draftMeasureId) => {
                        return TestData.requestWithAccessToken<Measure>({
                            failOnStatusCode: false,
                            url: `/api/admin/measures/${draftMeasureId}`,
                            headers: {
                                'api-key': adminAPIKey
                            },
                            method: 'PUT',
                            body: versionedMeasure
                        }).then((adminResponse) => {
                            expect(adminResponse.status).to.eql(200)
                        })
                    })
                }
            )
        })

        OktaLogin.setupUserSession(false)

        // verify original (measureId) expected values (true) are same on measureId2
        TestData.readMeasureId(2).then((measureId) => {
            return TestData.readTestCaseId(2).then((testCaseId) => {
                return TestData.requestWithAccessToken<TestCase>({
                    failOnStatusCode: false,
                    url: `/api/measures/${measureId}/test-cases/${testCaseId}`,
                    method: 'GET'
                }).then((response) => {
                    expect(response.status).to.eql(200)
                    expect(response.body.groupPopulations[0].populationValues[0].expected).eql(1)
                })
            })
        })
    })
})
