import { CreateMeasurePage, SupportedModels } from '../../../../../Shared/CreateMeasurePage'
import { OktaLogin } from '../../../../../Shared/OktaLogin'
import { Utilities } from '../../../../../Shared/Utilities'
import { TestCaseJson } from '../../../../../Shared/TestCaseJson'
import { MeasureGroupPage } from '../../../../../Shared/MeasureGroupPage'
import { EditMeasurePage } from '../../../../../Shared/EditMeasurePage'
import { TestCasesPage } from '../../../../../Shared/TestCasesPage'
import { MeasuresPage } from '../../../../../Shared/MeasuresPage'
import { TestData } from '../../../../../Shared/TestData'
import { Toasts } from '../../../../../Shared/Toasts'

const now = Date.now()
const measureName = 'RatioPatientTwoIPsWithMOs600' + now
const CqlLibraryName = 'RatioPatientTwoIPsWithMOs600' + now
const testCaseTitleIpp1Pass = 'IPP1 PASS'
const testCaseTitleMOFail = 'MO Fail'
const testCaseDescription = 'PASS' + now
const testCaseSeries = 'SBTestSeries'
const testCaseJsonIppPass = TestCaseJson.RatioPatientTwoIPsWithMOs_PASS
const measureCQL =
    "library MultipleIPwithObs version '0.0.000'\n" +
    "using QICore version '6.0.0'\n" +
    "include FHIRHelpers version '4.4.000' called FHIRHelpers\n" +
    'codesystem "CPT": \'http://www.ama-assn.org/go/cpt\'\n' +
    'code "Office Visit": \'99215\' from "CPT"\n' +
    'parameter "Measurement Period" Interval<DateTime>\n' +
    'default Interval[@2023-01-01T00:00:00.0, @2024-01-01T00:00:00.0)\n' +
    'context Patient\n' +
    'define "Initial Population":\n' +
    'exists "Qualifying Encounters"\n\n' +
    'define "IPP2":\n' +
    'exists "Qualifying Completed Encounters"\n\n' +
    'define "Denominator":\n' +
    '"Initial Population"\n\n' +
    'define "Numerator":\n' +
    '"IPP2"\n' +
    'define "Qualifying Encounters":\n' +
    '[Encounter: "Office Visit"] ValidEncounter\n' +
    'where ValidEncounter.period during "Measurement Period"\n\n' +
    'define "Qualifying Completed Encounters":\n' +
    '[Encounter: "Office Visit"] ValidEncounter\n' +
    'where ValidEncounter.period during "Measurement Period"\n' +
    "and ValidEncounter.status = 'finished'\n\n" +
    'define function "MObsAge"():\n' +
    'CalculateAgeInYearsAt(Patient.birthDate, date from start of "Measurement Period")\n\n' +
    'define function "MOFemale"():\n' +
    "Patient.gender = 'female'\n\n" +
    'define function "MOMale"():\n' +
    "Patient.gender = 'male'"

describe('Measure Creation and Testing: QI-Core 6 Ratio Patient Two IPs w/ MOs', { tags: '@ui' }, () => {
    before('Create Measure and Test Case', () => {
        CreateMeasurePage.CreateMeasureAPI(measureName, CqlLibraryName, SupportedModels.qiCore6, {
            measureCql: measureCQL,
            mpStartDate: '2023-01-01',
            mpEndDate: '2024-01-01'
        })

        TestCasesPage.CreateTestCaseAPI(testCaseTitleIpp1Pass, testCaseDescription, testCaseSeries, testCaseJsonIppPass)
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)

        MeasureGroupPage.CreateTwoInitialPopulationRatioMeasureGroupAPI(
            'Initial Population',
            'IPP2',
            'Denominator',
            'Numerator',
            { definition: 'MObsAge', aggregateMethod: 'Average' },
            { definition: 'MOFemale', aggregateMethod: 'Count' }
        )
        return OktaLogin.SessionLogin()
    })

    after('Clean up', () => {
        return Utilities.deleteMeasure()
    })

    it('End to End Ratio Patient Two IPs w/ MOs Pass Result', () => {
        OktaLogin.SessionLogin()

        //Click on Edit Button
        MeasuresPage.actionCenter('edit')

        cy.get(EditMeasurePage.testCasesTab).click()

        TestCasesPage.clickEditforCreatedTestCase()

        TestCasesPage.openExpectedActualTab({ checkboxSelector: TestCasesPage.testCaseIPPExpected })
        cy.get(TestCasesPage.testCasePopulationList).should('be.visible')

        const expectedSelections = [
            { selector: TestCasesPage.testCaseDENOMExpected },
            { selector: TestCasesPage.testCaseNUMERExpected },
            { selector: TestCasesPage.testCaseIPPExpected, index: 0 },
            { selector: TestCasesPage.testCaseIPPExpected, index: 1 }
        ]
        TestCasesPage.checkExpectedActualCheckboxes(expectedSelections)

        const expectedValues = [
            { selector: TestCasesPage.denominatorObservationExpectedRow, value: '44', clearFirst: true },
            { selector: TestCasesPage.numeratorObservationRow, value: '1', clearFirst: true }
        ]
        TestCasesPage.typeExpectedActualValues(expectedValues)

        TestCasesPage.openDetailsTab(TestCasesPage.editTestCaseSaveButton)
        TestCasesPage.saveTestCaseAndWait()
        cy.get(Toasts.otherSuccessToast).should('contain.text', 'Test case updated successfully')

        TestCasesPage.openExpectedActualTab()
        cy.get(TestCasesPage.testCasePopulationList).should('be.visible')
        TestCasesPage.assertExpectedActualValues(expectedValues)

        TestCasesPage.openTestCasesTabAndWaitForList()
        TestCasesPage.waitForValidationComplete()
        TestCasesPage.clickEditforCreatedTestCase()
        TestCasesPage.openExpectedActualTab({ readySelector: TestCasesPage.testCaseIPPExpected })
        TestCasesPage.assertExpectedActualValues(expectedValues)
        TestCasesPage.runTestCaseAndWaitForCompletion()

        cy.get(TestCasesPage.measureGroup1Label).should('have.color', '#4d7e23')

        TestCasesPage.openTestCasesTabAndWaitForList()
        TestCasesPage.executeTestCasesAndWaitForCompletion()
        TestCasesPage.assertTestCaseStatus(testCaseTitleIpp1Pass, 'Pass')
    })

    it('End to End Ratio Patient Two IPs w/ MOs, MO fail Result', () => {
        TestCasesPage.CreateTestCaseAPI(testCaseTitleMOFail, testCaseDescription, testCaseSeries, testCaseJsonIppPass)

        OktaLogin.SessionLogin()

        //Click on Edit Button
        MeasuresPage.actionCenter('edit')

        cy.get(EditMeasurePage.testCasesTab).click()

        TestCasesPage.clickEditforCreatedTestCase()

        TestCasesPage.openExpectedActualTab({ checkboxSelector: TestCasesPage.testCaseIPPExpected })
        cy.get(TestCasesPage.testCasePopulationList).should('be.visible')

        const expectedSelections = [
            { selector: TestCasesPage.testCaseDENOMExpected },
            { selector: TestCasesPage.testCaseNUMERExpected },
            { selector: TestCasesPage.testCaseIPPExpected, index: 0 },
            { selector: TestCasesPage.testCaseIPPExpected, index: 1 }
        ]
        TestCasesPage.checkExpectedActualCheckboxes(expectedSelections)

        const expectedValues = [
            { selector: TestCasesPage.denominatorObservationExpectedRow, value: '33', clearFirst: true },
            { selector: TestCasesPage.numeratorObservationRow, value: '1', clearFirst: true }
        ]
        TestCasesPage.typeExpectedActualValues(expectedValues)

        TestCasesPage.openDetailsTab(TestCasesPage.editTestCaseSaveButton)
        TestCasesPage.saveTestCaseAndWait()
        cy.get(Toasts.otherSuccessToast).should('contain.text', 'Test case updated successfully')

        TestCasesPage.openExpectedActualTab()
        cy.get(TestCasesPage.testCasePopulationList).should('be.visible')
        TestCasesPage.assertExpectedActualValues(expectedValues)

        TestCasesPage.openTestCasesTabAndWaitForList()
        TestCasesPage.waitForValidationComplete()
        TestCasesPage.clickEditforCreatedTestCase()
        TestCasesPage.openExpectedActualTab({ readySelector: TestCasesPage.testCaseIPPExpected })
        TestCasesPage.assertExpectedActualValues(expectedValues)
        TestCasesPage.runTestCaseAndWaitForCompletion()

        cy.get(TestCasesPage.measureGroup1Label).should('have.color', '#ae1c1c')

        TestCasesPage.openTestCasesTabAndWaitForList()
        TestCasesPage.executeTestCasesAndWaitForCompletion()
        TestCasesPage.assertTestCaseStatus(testCaseTitleMOFail, 'Fail')
    })
})
