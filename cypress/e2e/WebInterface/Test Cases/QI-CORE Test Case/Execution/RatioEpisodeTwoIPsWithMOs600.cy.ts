import { CreateMeasurePage, SupportedModels } from '../../../../../Shared/CreateMeasurePage'
import { OktaLogin } from '../../../../../Shared/OktaLogin'
import { Utilities } from '../../../../../Shared/Utilities'
import { TestCaseJson } from '../../../../../Shared/TestCaseJson'
import { MeasureGroupPage } from '../../../../../Shared/MeasureGroupPage'
import { EditMeasurePage } from '../../../../../Shared/EditMeasurePage'
import { TestCasesPage } from '../../../../../Shared/TestCasesPage'
import { MeasuresPage } from '../../../../../Shared/MeasuresPage'
import { TestData } from '../../../../../Shared/TestData'

const measureName = 'RatioEpisodeTwoIPsWithMOs' + Date.now()
const CqlLibraryName = 'RatioEpisodeTwoIPsWithMOs' + Date.now()
const testCaseTitlePass = 'MO PASS'
const testCaseDescription = 'PASS' + Date.now()
const testCaseSeries = 'SBTestSeries'
const testCaseJsonIppPass = TestCaseJson.RatioEpisodeTwoIPsWithMOs_PASS
const measureCQL =
    'library ' +
    CqlLibraryName +
    " version '0.0.000'\n\n" +
    "using QICore version '6.0.0'\n\n" +
    "include FHIRHelpers version '4.4.000' called FHIRHelpers\n\n" +
    'codesystem "SNOMED": \'http://snomed.info/sct\'\n' +
    'codesystem "RxNorm": \'http://www.nlm.nih.gov/research/umls/rxnorm\'\n\n' +
    'code "Inpatient Encounter": \'183452005\' from "SNOMED"\n' +
    'code "Emergency Department Encounter": \'4525004\' from "SNOMED"\n' +
    'code "Diabetes": \'190389009\' from "SNOMED"\n' +
    'code "Hypoglycemics": \'1043563\' from "RxNorm"\n\n' +
    'context Patient\n\n' +
    'define "Initial Population 1":\n' +
    '  [Encounter: "Inpatient Encounter"]\n\n' +
    'define "Initial Population 2":\n' +
    '  [Encounter: "Emergency Department Encounter"]\n\n' +
    'define "Denominator":\n' +
    '  "Initial Population 1"\n\n' +
    'define "Numerator":\n' +
    '  "Initial Population 2"\n\n' +
    'define function "Denominator Observation"(TheEncounter Encounter):\n' +
    '  Count([MedicationRequest: "Hypoglycemics"])\n\n' +
    'define function "Numerator Observation"(TheEncounter Encounter):\n' +
    '  Count([MedicationRequest: "Hypoglycemics"])'

describe('Measure Creation and Testing: Ratio Episode Two IPs w/ MOs', { tags: '@ui' }, () => {
    before('Create Measure and Test Case', () => {
        CreateMeasurePage.CreateMeasureAPI(measureName, CqlLibraryName, SupportedModels.qiCore6, {
            measureCql: measureCQL,
            mpStartDate: '2022-01-01',
            mpEndDate: '2022-12-31'
        })

        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)

        OktaLogin.SessionLogin()
        cy.get(MeasuresPage.measureListTitles).should('be.visible')

        MeasuresPage.actionCenter('edit')
        EditMeasurePage.openPopulationCriteriaTab(MeasureGroupPage.measureGroupTypeSelect)
        Utilities.setMeasureGroupType()
        cy.get(MeasureGroupPage.popBasis).should('be.visible').click().type('Encounter')
        cy.get(MeasureGroupPage.popBasisOption).click()
        Utilities.dropdownSelect(MeasureGroupPage.measureScoringSelect, MeasureGroupPage.measureScoringRatio)
        cy.get(MeasureGroupPage.addSecondInitialPopulationLink).click()
        Utilities.populationSelect(MeasureGroupPage.firstInitialPopulationSelect, 'Initial Population 1')
        cy.get(MeasureGroupPage.firstInitialPopulationSelect).should('contain.text', 'Initial Population 1')
        Utilities.populationSelect(MeasureGroupPage.secondInitialPopulationSelect, 'Initial Population 2')
        cy.get(MeasureGroupPage.secondInitialPopulationSelect).should('contain.text', 'Initial Population 2')
        Utilities.populationSelect(MeasureGroupPage.denominatorSelect, 'Denominator')
        cy.get(MeasureGroupPage.denominatorSelect).should('contain.text', 'Denominator')
        cy.get(MeasureGroupPage.addDenominatorObservationLink).should('be.visible').click()
        cy.get(MeasureGroupPage.addNumeratorObservationLink).should('be.visible').click()
        Utilities.dropdownSelect(MeasureGroupPage.denominatorObservation, 'Denominator Observation')
        Utilities.dropdownSelect(MeasureGroupPage.denominatorAggregateFunction, 'Sum')
        Utilities.populationSelect(MeasureGroupPage.numeratorSelect, 'Numerator')
        cy.get(MeasureGroupPage.numeratorSelect).should('contain.text', 'Numerator')
        Utilities.dropdownSelect(MeasureGroupPage.numeratorObservation, 'Numerator Observation')
        Utilities.dropdownSelect(MeasureGroupPage.numeratorAggregateFunction, 'Sum')
        cy.get(MeasureGroupPage.reportingTab).click()
        Utilities.dropdownSelect(MeasureGroupPage.improvementNotationSelect, 'Increased score indicates improvement')
        cy.intercept('POST', '/api/measures/**/groups').as('createMeasureGroup')
        cy.get(MeasureGroupPage.saveMeasureGroupDetails).should('be.visible').click()
        cy.wait('@createMeasureGroup', { timeout: 60000 })
            .its('response.statusCode')
            .should('be.oneOf', [200, 201, 202])
        cy.get(MeasureGroupPage.successfulSaveMeasureGroupMsg).should(
            'contain.text',
            'Population details for this group saved successfully.'
        )
        cy.get(MeasureGroupPage.saveMeasureGroupDetails).should('be.disabled')

        TestCasesPage.CreateTestCaseAPI(testCaseTitlePass, testCaseSeries, testCaseDescription, testCaseJsonIppPass)
        return TestData.readTestCaseId()
    })

    after('Clean up', () => {
        return Utilities.deleteMeasure()
    })

    it('End to End Ratio Episode Two IPs w/ MOs Pass Result', () => {
        OktaLogin.SessionLogin()

        MeasuresPage.actionCenter('edit')
        cy.get(EditMeasurePage.testCasesTab).click()

        TestCasesPage.clickEditforCreatedTestCase()

        TestCasesPage.openExpectedActualTab({ checkboxSelector: TestCasesPage.testCaseIPPExpected })
        cy.get(TestCasesPage.testCasePopulationList).should('be.visible')

        const populationExpectedValues = [
            { selector: TestCasesPage.testCaseIPPExpected, value: '2', clearFirst: true, index: 0 },
            { selector: TestCasesPage.testCaseIPPExpected, value: '2', clearFirst: true, index: 1 },
            { selector: TestCasesPage.testCaseDENOMExpected, value: '2', clearFirst: true },
            { selector: TestCasesPage.testCaseNUMERExpected, value: '2', clearFirst: true }
        ]
        TestCasesPage.typeExpectedActualValues(populationExpectedValues)

        cy.get(TestCasesPage.denominatorObservationExpectedRow).should('have.length', 2)
        cy.get(TestCasesPage.numeratorObservationRow).should('have.length', 2)
        const expectedValues = [
            ...populationExpectedValues,
            { selector: TestCasesPage.denominatorObservationExpectedRow, value: '1', clearFirst: true, index: 0 },
            { selector: TestCasesPage.denominatorObservationExpectedRow, value: '1', clearFirst: true, index: 1 },
            { selector: TestCasesPage.numeratorObservationRow, value: '1', clearFirst: true, index: 0 },
            { selector: TestCasesPage.numeratorObservationRow, value: '1', clearFirst: true, index: 1 }
        ]
        TestCasesPage.typeExpectedActualValues(expectedValues)

        TestCasesPage.openDetailsTab(TestCasesPage.editTestCaseSaveButton)
        TestCasesPage.saveTestCaseAndWait()

        TestCasesPage.openExpectedActualTab({ checkboxSelector: TestCasesPage.testCaseIPPExpected })
        cy.get(TestCasesPage.testCasePopulationList).should('be.visible')
        TestCasesPage.assertExpectedActualValues(expectedValues)

        TestCasesPage.runTestCaseAndWaitForCompletion()

        cy.get(TestCasesPage.measureGroup1Label).should('have.color', '#4d7e23')

        TestCasesPage.openTestCasesTabAndWaitForList()
        TestCasesPage.waitForValidationComplete(testCaseTitlePass)
        TestCasesPage.executeTestCasesAndWaitForCompletion()
        TestCasesPage.assertTestCaseStatus(testCaseTitlePass, 'Pass')
    })
})
