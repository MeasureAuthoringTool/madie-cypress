import { CreateMeasurePage, SupportedModels } from '../../../../../Shared/CreateMeasurePage'
import { OktaLogin } from '../../../../../Shared/OktaLogin'
import { TestCaseJson } from '../../../../../Shared/TestCaseJson'
import { MeasureGroupPage } from '../../../../../Shared/MeasureGroupPage'
import { TestCasesPage } from '../../../../../Shared/TestCasesPage'
import { MeasuresPage } from '../../../../../Shared/MeasuresPage'
import { TestData } from '../../../../../Shared/TestData'
import { Toasts } from '../../../../../Shared/Toasts'
import { Utilities } from '../../../../../Shared/Utilities'

const measureName = 'RatioPatientSingleIPNoMODRC' + Date.now()
const CqlLibraryName = 'RatioPatientSingleIPNoMODRC' + Date.now()
const testCaseTitleIppPass = 'IPP PASS'
const testCaseTitleDrcPass = 'DRC PASS'
const testCaseDescription = 'PASS' + Date.now()
const testCaseSeries = 'SBTestSeries'
const testCaseJsonIppPass = TestCaseJson.RatioPatientSingleIPNoMO_IPP_PASS
const testCaseJsonDrcPass = TestCaseJson.RatioPatientSingleIPNoMO_DRC_PASS
// The TEST terminology service rejects the legacy VSAC value sets and code
// validation. These fixture-specific checks preserve the IPP and DRC outcomes
// without requiring external terminology resolution.
const measureCQL = `library RatioPatientSingleIPNoMO version '0.0.000'
using QICore version '6.0.0'
include FHIRHelpers version '4.4.000' called FHIRHelpers

parameter "Measurement Period" Interval<DateTime>

context Patient

define "Initial Population 1":
  exists "Completed Encounters"

define "Denominator":
  exists "Completed Encounters During Measurement Period"

define "Denominator Exclusions":
  false

define "Numerator":
  exists "Completed Encounters During Measurement Period"

define "Numerator Exclusions":
  exists "Completed Encounters During Measurement Period"

define "Completed Encounters":
  [Encounter] Encounter
    where Encounter.status = 'finished'

define "Completed Encounters During Measurement Period":
  "Completed Encounters" Encounter
    where Encounter.period ends during day of "Measurement Period"`

describe('Measure Creation and Testing: Ratio Patient Single IP w/o MO w/ DRC', { tags: '@ui' }, () => {
    before('Create Measure and Test Case', () => {
        CreateMeasurePage.CreateMeasureAPI(measureName, CqlLibraryName, SupportedModels.qiCore6, {
            measureCql: measureCQL,
            mpStartDate: '2022-01-01',
            mpEndDate: '2022-12-31',
        })
        MeasureGroupPage.CreateRatioMeasureGroupAPI(
            false,
            false,
            'Initial Population 1',
            'Numerator',
            'Denominator',
            'Boolean',
            'Denominator Exclusions',
            'Numerator Exclusions',
        )
        TestCasesPage.CreateTestCaseAPI(testCaseTitleIppPass, testCaseDescription, testCaseSeries, testCaseJsonIppPass)
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        return OktaLogin.SessionLogin()
    })

    after('Clean up', () => {
        return Utilities.deleteMeasure()
    })

    it('End to End Cohort Ratio Patient Single IP w/o MO w/ DRC, IPP Pass Result', () => {
        //Click on Edit Button
        MeasuresPage.actionCenter('edit')

        TestCasesPage.openTestCasesTabAndWaitForList()
        TestCasesPage.waitForValidationComplete()

        TestCasesPage.clickEditforCreatedTestCase()

        TestCasesPage.openExpectedActualTab({ checkboxSelector: TestCasesPage.testCaseIPPExpected })
        cy.get(TestCasesPage.testCasePopulationList).should('be.visible')

        cy.get(TestCasesPage.testCaseIPPExpected).should('exist')
        cy.get(TestCasesPage.testCaseIPPExpected).should('be.enabled')
        TestCasesPage.checkExpectedActualCheckbox(TestCasesPage.testCaseIPPExpected)
        cy.get(TestCasesPage.testCaseIPPExpected).should('be.checked')
        cy.get(TestCasesPage.editTestCaseSaveButton).click()
        cy.get(Toasts.otherSuccessToast).should(
            'contain.text', 'Test case updated successfully',
        )

        TestCasesPage.openTestCasesTabAndWaitForList()
        TestCasesPage.waitForValidationComplete()
        TestCasesPage.clickEditforCreatedTestCase()
        TestCasesPage.openExpectedActualTab({ readySelector: TestCasesPage.testCaseIPPExpected })
        cy.get(TestCasesPage.testCaseIPPExpected).should('be.checked')
        TestCasesPage.runTestCaseAndWaitForCompletion()

        cy.get(TestCasesPage.measureGroup1Label).should('have.color', '#4d7e23')

        TestCasesPage.openTestCasesTabAndWaitForList()
        TestCasesPage.executeTestCasesAndWaitForCompletion()
        cy.get(TestCasesPage.testCaseStatus).should('contain.text', 'Pass')
    })

    it('End to End Cohort Ratio Patient Single IP w/o MO w/ DRC, DRC Pass Result', () => {
        TestCasesPage.CreateTestCaseAPI(testCaseTitleDrcPass, testCaseDescription, testCaseSeries, testCaseJsonDrcPass)

        OktaLogin.SessionLogin()

        //Click on Edit Button
        MeasuresPage.actionCenter('edit')

        TestCasesPage.openTestCasesTabAndWaitForList()
        TestCasesPage.waitForValidationComplete()

        TestCasesPage.clickEditforCreatedTestCase()

        TestCasesPage.openExpectedActualTab({ checkboxSelector: TestCasesPage.testCaseIPPExpected })
        cy.get(TestCasesPage.testCasePopulationList).should('be.visible')
        cy.get(TestCasesPage.testCaseIPPExpected).should('be.enabled')
        TestCasesPage.checkExpectedActualCheckbox(TestCasesPage.testCaseIPPExpected)
        cy.get(TestCasesPage.testCaseIPPExpected).should('be.checked')

        cy.get(TestCasesPage.testCaseDENOMExpected).should('exist')
        cy.get(TestCasesPage.testCaseDENOMExpected).should('be.enabled')
        TestCasesPage.checkExpectedActualCheckbox(TestCasesPage.testCaseDENOMExpected)
        cy.get(TestCasesPage.testCaseDENOMExpected).should('be.checked')

        cy.get(TestCasesPage.testCaseNUMERExpected).should('exist')
        cy.get(TestCasesPage.testCaseNUMERExpected).should('be.enabled')
        TestCasesPage.checkExpectedActualCheckbox(TestCasesPage.testCaseNUMERExpected)
        cy.get(TestCasesPage.testCaseNUMERExpected).should('be.checked')

        cy.get(TestCasesPage.testCaseNUMEXExpected).should('exist')
        cy.get(TestCasesPage.testCaseNUMEXExpected).should('be.enabled')
        TestCasesPage.checkExpectedActualCheckbox(TestCasesPage.testCaseNUMEXExpected)
        cy.get(TestCasesPage.testCaseNUMEXExpected).should('be.checked')
        cy.get(TestCasesPage.editTestCaseSaveButton).click()
        cy.get(Toasts.otherSuccessToast).should(
            'contain.text', 'Test case updated successfully',
        )

        TestCasesPage.openTestCasesTabAndWaitForList()
        TestCasesPage.waitForValidationComplete()
        TestCasesPage.clickEditforCreatedTestCase()
        TestCasesPage.openExpectedActualTab({ readySelector: TestCasesPage.testCaseIPPExpected })
        cy.get(TestCasesPage.testCaseIPPExpected).should('be.checked')
        cy.get(TestCasesPage.testCaseDENOMExpected).should('be.checked')
        cy.get(TestCasesPage.testCaseNUMERExpected).should('be.checked')
        cy.get(TestCasesPage.testCaseNUMEXExpected).should('be.checked')
        TestCasesPage.runTestCaseAndWaitForCompletion()

        cy.get(TestCasesPage.measureGroup1Label).should('have.color', '#4d7e23')

        TestCasesPage.openTestCasesTabAndWaitForList()
        TestCasesPage.executeTestCasesAndWaitForCompletion()
        cy.get(TestCasesPage.testCaseStatus).should('contain.text', 'Pass')
    })
})
