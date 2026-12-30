import { TestData } from '../../../../../Shared/TestData'
import { CreateMeasureOptions, CreateMeasurePage, SupportedModels } from '../../../../../Shared/CreateMeasurePage'
import {
    MeasureGroupPage,
    MeasureScoring,
    MeasureType,
    PopulationBasis
} from '../../../../../Shared/MeasureGroupPage'
import { MeasuresPage } from '../../../../../Shared/MeasuresPage'
import { OktaLogin } from '../../../../../Shared/OktaLogin'
import { TestCaseJson } from '../../../../../Shared/TestCaseJson'
import { TestCase, TestCasesPage } from '../../../../../Shared/TestCasesPage'
import { Toasts } from '../../../../../Shared/Toasts'
import { Utilities } from '../../../../../Shared/Utilities'

const now = Date.now()
const measureName = 'CohortEncounter600' + now
const libraryName = 'CohortEncounter600Lib' + now
const testCase: TestCase = {
    title: 'cohortEnc',
    description: 'testing test cases',
    group: 'IPPass',
    json: TestCaseJson.fromCMS529IPP
}
const cohortEncounterCql = `library CohortEncounter600 version '0.0.000'

using QICore version '6.0.0'

include FHIRHelpers version '4.4.000' called FHIRHelpers

parameter "Measurement Period" Interval<DateTime>

context Patient

define "Initial Population":
  [Encounter] InpatientEncounter
    where InpatientEncounter.status = 'finished'
      and InpatientEncounter.class.code = 'IMP'
      and AgeInYearsAt(date from start of InpatientEncounter.period) >= 65
      and InpatientEncounter.period ends during day of "Measurement Period"
`
const populations = {
    initialPopulation: 'Initial Population'
}
const opts: CreateMeasureOptions = {
    measureCql: cohortEncounterCql,
    mpStartDate: '2026-01-01',
    mpEndDate: '2026-12-31'
}

describe('Measure Creation and Testing: Cohort Episode Encounter', { tags: '@ui' }, () => {
    before('Create Measure and Test Case', () => {
        CreateMeasurePage.CreateMeasureAPI(measureName, libraryName, SupportedModels.qiCore6, opts)
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        MeasureGroupPage.CreateMeasureGroupAPI(
            MeasureType.outcome,
            PopulationBasis.encounter,
            MeasureScoring.Cohort,
            populations
        )
        TestCasesPage.CreateTestCaseAPI(testCase.title, testCase.group, testCase.description, testCase.json)

        return OktaLogin.SessionLogin()
    })

    after('Clean up', () => {
        return Utilities.deleteMeasure(measureName, libraryName)
    })

    it('End to End Cohort Episode Encounter, Pass Result', () => {
        //Click on Edit Button
        MeasuresPage.actionCenter('edit')
        TestCasesPage.openTestCasesTabAndWaitForList()
        TestCasesPage.waitForValidationComplete(testCase.title)

        TestCasesPage.clickEditforCreatedTestCase()

        TestCasesPage.openExpectedActualTab({ checkboxSelector: TestCasesPage.testCaseIPPExpected })
        cy.get(TestCasesPage.testCasePopulationList).should('be.visible')

        cy.get(TestCasesPage.testCaseIPPExpected).should('exist')
        cy.get(TestCasesPage.testCaseIPPExpected).should('be.enabled')
        cy.get(TestCasesPage.testCaseIPPExpected).should('be.visible')
        cy.get(TestCasesPage.testCaseIPPExpected).type('1')

        cy.get(TestCasesPage.detailsTab).click()
        cy.get(TestCasesPage.editTestCaseSaveButton).click()
        cy.get(Toasts.otherSuccessToast).should('contain.text', 'Test case updated successfully')

        TestCasesPage.openExpectedActualTab()
        cy.get(TestCasesPage.testCasePopulationList).should('be.visible')

        TestCasesPage.openTestCasesTabAndWaitForList()
        TestCasesPage.waitForValidationComplete(testCase.title)
        TestCasesPage.clickEditforCreatedTestCase()
        TestCasesPage.openExpectedActualTab({ readySelector: TestCasesPage.testCaseIPPExpected })
        cy.get(TestCasesPage.testCaseIPPExpected).should('have.value', '1')
        TestCasesPage.runTestCaseAndWaitForCompletion()

        cy.get(TestCasesPage.measureGroup1Label).should('have.color', '#4d7e23')

        TestCasesPage.openTestCasesTabAndWaitForList()
        TestCasesPage.executeTestCasesAndWaitForCompletion()
        cy.get(TestCasesPage.testCaseStatus).should('contain.text', 'Pass')
    })
})
