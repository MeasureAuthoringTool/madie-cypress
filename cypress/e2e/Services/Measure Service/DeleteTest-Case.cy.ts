import { TestCaseJson } from "../../../Shared/TestCaseJson"
import { CreateMeasurePage } from "../../../Shared/CreateMeasurePage"
import { TestCasesPage } from "../../../Shared/TestCasesPage"
import { MadieObject, PermissionActions, Utilities } from "../../../Shared/Utilities"
import { MeasureCQL } from "../../../Shared/MeasureCQL"
import { OktaLogin } from "../../../Shared/OktaLogin"
import { TestData } from "../../../Shared/TestData"

const measureName = 'ServiceDeleteTC' + Date.now()
const CqlLibraryName = 'ServiceDeleteTCLib' + Date.now()
const testCaseTitle = 'Passing Test Case'
const testCaseDescription = 'DENOMPass' + Date.now()
const testCaseSeries = 'SBTestSeriesP'
const testCaseJson = TestCaseJson.TestCaseJson_Valid
const measureCQLPFTests = MeasureCQL.CQL_Populations
const randValue = (Math.floor((Math.random() * 1000) + 1))


describe('Delete test Case: Newer end point / url that takes an list array of test case ids - simple delete', { tags: '@service' }, () => {

    let newMeasureName = measureName + randValue
    let newCQLLibraryName = CqlLibraryName + randValue
    beforeEach('Create Measure, Group, Test Case and set access token', () => {

        CreateMeasurePage.CreateQICoreMeasureAPI(newMeasureName, newCQLLibraryName, measureCQLPFTests)
        TestCasesPage.CreateTestCaseAPI(testCaseTitle + 'a', testCaseDescription + ' a', testCaseSeries + 'a', testCaseJson, false, false, false)
        TestCasesPage.CreateTestCaseAPI(testCaseTitle + 'b', testCaseDescription + ' b', testCaseSeries + 'b', testCaseJson, false, true, false)

        return TestData.readTestCaseId(2)
    })

    afterEach('Clean up', () => {

        return Utilities.deleteMeasure()
    })

    const deleteTestCasesAndVerify = (releaseMeasureLock = false) => {
        return TestData.readMeasureId().then((measureId) => {
            return TestData.readTestCaseId().then((testCaseId) => {
                return TestData.readTestCaseId(2).then((secondTestCaseId) => {
                    return TestData.requestWithAccessToken<string>({
                        url: `/api/measures/${measureId}/test-cases`,
                        method: 'DELETE',
                        body: [testCaseId, secondTestCaseId]
                    }).then((response) => {
                        expect(response.status).to.eql(200)
                        expect(response.body).to.eql(`Successfully deleted test cases: ${testCaseId}, ${secondTestCaseId}`)
                    }).then(() => {
                        return TestData.requestMeasureTestCase<{ message: string }>(
                            'GET',
                            undefined,
                            { failOnStatusCode: false },
                            'selectedUser',
                            0
                        ).then((response) => {
                            expect(response.status).to.eql(404)
                            expect(response.body.message).to.eql(`Could not find Test Case with id: ${testCaseId}`)
                        })
                    }).then(() => {
                        return TestData.requestMeasureTestCase<{ message: string }>(
                            'GET',
                            undefined,
                            { failOnStatusCode: false },
                            'selectedUser',
                            2
                        ).then((response) => {
                            expect(response.status).to.eql(404)
                            expect(response.body.message).to.eql(`Could not find Test Case with id: ${secondTestCaseId}`)
                        })
                    }).then(() => {
                        if (!releaseMeasureLock) {
                            return
                        }

                        // Release the alternate user's measure lock before primary-user cleanup.
                        return TestData.requestUnlockAll('measures').then((response) => {
                            expect(response.status).to.eql(200)
                        })
                    })
                })
            })
        })
    }

    it('Delete test Case - Success scenario - New Delete End Point', () => {

        OktaLogin.setupUserSession(false)

        return deleteTestCasesAndVerify()
    })

    it('Delete test Case - user has had measure shared with them', () => {

        OktaLogin.setupUserSession(false)
        const harpUserAlt = OktaLogin.getUser(true)

        //Share Measure with ALT User
        Utilities.setSharePermissions(MadieObject.Measure, PermissionActions.GRANT, harpUserAlt)

        //set local user that does not own the measure - harpUserAlt
        OktaLogin.setupUserSession(true)
        return deleteTestCasesAndVerify(true)
    })
})
