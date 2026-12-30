import { CreateMeasurePage, SupportedModels } from '../../../../../Shared/CreateMeasurePage'
import { OktaLogin } from '../../../../../Shared/OktaLogin'
import { Utilities } from '../../../../../Shared/Utilities'
import { TestCaseJson } from '../../../../../Shared/TestCaseJson'
import { MeasureGroupPage } from '../../../../../Shared/MeasureGroupPage'
import { EditMeasurePage } from '../../../../../Shared/EditMeasurePage'
import { TestCasesPage } from '../../../../../Shared/TestCasesPage'
import { MeasuresPage } from '../../../../../Shared/MeasuresPage'
import { TestData } from '../../../../../Shared/TestData'

const measureName = 'CohortEpisodeEncounter' + Date.now()
const CqlLibraryName = 'CohortEpisodeEncounter' + Date.now()
const testCaseTitle = 'PASS'
const testCaseDescription = 'PASS' + Date.now()
const testCaseSeries = 'SBTestSeries'
const testCaseJson = TestCaseJson.CohortEpisodeEncounter_PASS

const measureCQL =
    "library CohortEpisodeEncounter1699460161402 version '0.0.000'\n\n" +
    "using QICore version '6.0.0'\n\n" +
    "include FHIRHelpers version '4.4.000' called FHIRHelpers\n" +
    "include CQMCommon version '4.1.000' called Global\n\n" +
    'context Patient\n\n' +
    'define "Initial Population":\n' +
    '   Global."Inpatient Encounter"'

describe('Measure Creation and Testing: Cohort Episode Encounter', { tags: '@ui' }, () => {
    before('Create Measure and Test Case', () => {
        CreateMeasurePage.CreateMeasureAPI(measureName, CqlLibraryName, SupportedModels.qiCore6, {
            measureCql: measureCQL,
            mpStartDate: '2012-01-02',
            mpEndDate: '2013-01-01',
        })
        MeasureGroupPage.CreateCohortMeasureGroupAPI(false, false, 'Initial Population', 'Encounter')
        TestCasesPage.CreateTestCaseAPI(testCaseTitle, testCaseDescription, testCaseSeries, testCaseJson)
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        return OktaLogin.SessionLogin()
            .get(MeasuresPage.measureListTitles)
            .should('be.visible')
    })

    after('Clean up', () => {
        return Utilities.deleteMeasure()
    })

    it('End to End Cohort Episode Encounter, Pass Result', () => {
        //Click on Edit Button
        MeasuresPage.actionCenter('edit')

        TestCasesPage.openTestCasesTabAndWaitForList()

        TestCasesPage.clickEditforCreatedTestCase()

        TestCasesPage.openExpectedActualTab({ readySelector: TestCasesPage.testCaseIPPExpected })
        const expectedValues = [{ selector: TestCasesPage.testCaseIPPExpected, value: '1', clearFirst: true }]
        TestCasesPage.typeExpectedActualValues(expectedValues)
        TestCasesPage.saveTestCaseAndWait({ expectedPopulationValues: { initialPopulation: '1' } })

        TestCasesPage.openExpectedActualTab({ readySelector: TestCasesPage.testCaseIPPExpected })
        TestCasesPage.assertExpectedActualValues(expectedValues)

        TestCasesPage.runTestCaseAndWaitForCompletion()

        cy.get(TestCasesPage.measureGroup1Label).should('have.color', '#4d7e23')

        TestCasesPage.openTestCasesTabAndWaitForList()
        TestCasesPage.executeTestCasesAndWaitForCompletion()
        TestCasesPage.assertTestCaseStatus(testCaseTitle, 'Pass')
    })
})
