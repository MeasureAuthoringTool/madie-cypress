import { TestCaseJson } from "../../../../../Shared/TestCaseJson"
import { CreateMeasurePage, SupportedModels } from "../../../../../Shared/CreateMeasurePage"
import { OktaLogin } from "../../../../../Shared/OktaLogin"
import { MeasuresPage } from "../../../../../Shared/MeasuresPage"
import { EditMeasurePage } from "../../../../../Shared/EditMeasurePage"
import { Utilities } from "../../../../../Shared/Utilities"
import { TestCasesPage } from "../../../../../Shared/TestCasesPage"
import { MeasureCQL } from "../../../../../Shared/MeasureCQL"
import { MeasureGroupPage, MeasureGroups, MeasureObservations, MeasureScoring, MeasureType, PopulationBasis } from "../../../../../Shared/MeasureGroupPage"
import { CQLEditorPage } from "../../../../../Shared/CQLEditorPage"
import { TestData } from "../../../../../Shared/TestData"
const { deleteDownloadsFolderBeforeAll } = require('cypress-delete-downloads-folder')

const now = Date.now()
const measure = {
    name: 'ObsExpValuesMeasure' + now,
    libName: 'ObsExpValuesLib' + now,
    model: SupportedModels.qiCore6
}
const cql = MeasureCQL.measureCQL_5138_test.replace('Library4969', measure.name)
const testCase = {
    title: 'Title for Auto Test',
    description: 'tc1',
    group: 'PASS',
    json: TestCaseJson.TestCaseJson_Valid
}
// all these declared values need to match your CQL definitions and functions
const pops: MeasureGroups = {
    initialPopulation: 'mpopEx',
    numerator: 'mpopEx',
    denominator: 'mpopEx'
}

describe('Ratio based measure with measure observations', { tags: '@ui' }, () => {

    deleteDownloadsFolderBeforeAll()

    beforeEach('Create Measure, Test Case and login', () => {

        CreateMeasurePage.CreateMeasureAPI(measure.name, measure.libName, measure.model, { measureCql: cql })

        // all these declared values need to match your CQL definitions and functions
        const obs1: MeasureObservations = {
            aggregateMethod: 'Count',
            definition: 'daysObs',
            description: '<p>obs1</p>'
        }
        const obs2: MeasureObservations = {
            aggregateMethod: 'Count',
            definition: 'daysObs',
            description: '<p>obs2</p>'
        }
        MeasureGroupPage.CreateMeasureGroupAPI(MeasureType.outcome, PopulationBasis.encounter, MeasureScoring.Ratio, pops, false, obs1, obs2)

        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        TestCasesPage.CreateTestCaseAPI(testCase.title, testCase.group, testCase.description, testCase.json)
        OktaLogin.Login()
    })

    afterEach('Logout and Clean up Measures', () => {
      
        Utilities.deleteMeasure()
    })

    it('Test Case Export & Import - Persist expected values through the process', () => {

        //Click on Edit Button
        MeasuresPage.actionCenter("edit")

        // verify populations
        cy.get(EditMeasurePage.measureGroupsTab).click()
        cy.get(MeasureGroupPage.measureGroupTypeSelect).should('be.visible')

        cy.contains('span', 'Outcome').should('have.class', 'MuiChip-label')
        cy.get('#populationBasis').should('have.value', 'Encounter')
        cy.get('#scoring-select').should('have.text', 'Ratio')

        // got to test case
        cy.get(EditMeasurePage.testCasesTab).click()
        TestCasesPage.grabValidateTestCaseTitleAndSeries(testCase.title, testCase.group)

        TestCasesPage.clickEditforCreatedTestCase()
        cy.get(TestCasesPage.runTestButton).should('be.enabled')

        // validate JSON - this value need to be in the initial load, cannot scroll down
        cy.get(TestCasesPage.jsonTab).click()
        TestCasesPage.ValidateValueAddedToTestCaseJson('http://local/Encounter')

        // set expected values
        TestCasesPage.openExpectedActualTab({ checkboxSelector: TestCasesPage.testCaseIPPExpected })
        TestCasesPage.typeExpectedActualValue(TestCasesPage.testCaseIPPExpected, '3', { clearFirst: true })
        TestCasesPage.typeExpectedActualValue(TestCasesPage.testCaseDENOMExpected, '1', { clearFirst: true })
        TestCasesPage.typeExpectedActualValue(TestCasesPage.testCaseNUMERExpected, '1', { clearFirst: true })
        TestCasesPage.typeExpectedActualValue(TestCasesPage.denominatorObservationExpectedRow, '1', { clearFirst: true })
        TestCasesPage.typeExpectedActualValue(TestCasesPage.numeratorObservationRow, '1', { clearFirst: true })

        // save - return to list
        cy.get(TestCasesPage.editTestCaseSaveButton).click()
        Utilities.waitForElementDisabled(TestCasesPage.editTestCaseSaveButton, 8500)
        cy.get(EditMeasurePage.testCasesTab).click()

        // export tc
        TestCasesPage.checkTestCase(1)
        cy.get(TestCasesPage.actionCenterExport).click()
        cy.get(TestCasesPage.exportCollectionTypeOption).click()

        cy.get(TestCasesPage.TestCasesSuccessMsg).should('be.visible')
        Utilities.waitForElementToNotExist(TestCasesPage.TestCasesSuccessMsg, 10000)

        const exportPath = 'cypress/downloads/AutoTestTitle-v0.0.000-FHIR-TestCases.zip'
        cy.readFile(exportPath).should('exist')

        // delete all tc - use .check() to ensure checkbox is checked (not toggled off)

        // since the export step above may leave the checkbox in a checked state
        cy.contains('td[data-testid*="caseNumber"]', 1)
            .parent('tr')
            .find('input[type="checkbox"]')
            .check({ force: true })
        cy.get(TestCasesPage.actionCenterDelete).should('be.enabled').click()
        cy.get(CQLEditorPage.deleteContinueButton).click()

        // re-import immediately
        cy.wait(2000)
        cy.get(TestCasesPage.importTestCasesBtn).click()
        Utilities.waitForElementVisible(TestCasesPage.testCasesNonBonnieFileImportModal, 6500)
        //Upload valid Json file via drag and drop
        cy.get(TestCasesPage.filAttachDropBox).selectFile(exportPath, { force: true })
        Utilities.waitForElementVisible(TestCasesPage.importTestCaseBtnOnModal, 15000)
        cy.get(TestCasesPage.importTestCaseBtnOnModal).click()

        TestCasesPage.grabValidateTestCaseTitleAndSeries(testCase.title, testCase.group)

        TestCasesPage.grabTestCaseId(1)
        cy.get(TestCasesPage.testCaseAction0Btn).click()

        // check expected values
        TestCasesPage.openExpectedActualTab({ checkboxSelector: TestCasesPage.testCaseIPPExpected })

        cy.get(TestCasesPage.testCaseIPPExpected).should('have.value', '3')
        cy.get(TestCasesPage.testCaseDENOMExpected).should('have.value', '1')
        cy.get(TestCasesPage.testCaseNUMERExpected).should('have.value', '1')
        cy.get(TestCasesPage.denominatorObservationExpectedRow).should('have.value', '1')
        cy.get(TestCasesPage.numeratorObservationRow).should('have.value', '1')
    })
})

describe('Proportion based measure with no observations', { tags: '@ui' }, () => {

    beforeEach('Create Measure, Test Case and login', () => {

        CreateMeasurePage.CreateMeasureAPI(measure.name, measure.libName, measure.model, { measureCql: cql })

        MeasureGroupPage.CreateMeasureGroupAPI(MeasureType.outcome, PopulationBasis.encounter, MeasureScoring.Proportion, pops)

        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        TestCasesPage.CreateTestCaseAPI(testCase.title, testCase.group, testCase.description, testCase.json)
        OktaLogin.Login()
    })

    afterEach('Logout and Clean up Measures', () => {

        Utilities.deleteMeasure()
    })

    it('Test Case Export & Import - Persist expected values through the process', () => {

        //Click on Edit Button
        MeasuresPage.actionCenter('edit')

        // verify populations
        cy.get(EditMeasurePage.measureGroupsTab).click()
        cy.get(MeasureGroupPage.measureGroupTypeSelect).should('be.visible')

        cy.contains('span', 'Outcome').should('have.class', 'MuiChip-label')
        cy.get('#populationBasis').should('have.value', 'Encounter')
        cy.get('#scoring-select').should('have.text', 'Proportion')

        // got to test case
        cy.get(EditMeasurePage.testCasesTab).click()
        TestCasesPage.grabValidateTestCaseTitleAndSeries(testCase.title, testCase.group)

        TestCasesPage.clickEditforCreatedTestCase()
        cy.get(TestCasesPage.runTestButton).should('be.enabled')

        // validate JSON - this value need to be in the initial load, cannot scroll down
        cy.get(TestCasesPage.jsonTab).click()
        TestCasesPage.ValidateValueAddedToTestCaseJson('http://local/Encounter')

        // set expected values
        TestCasesPage.openExpectedActualTab({ checkboxSelector: TestCasesPage.testCaseIPPExpected })
        TestCasesPage.typeExpectedActualValue(TestCasesPage.testCaseIPPExpected, '3', { clearFirst: true })
        TestCasesPage.typeExpectedActualValue(TestCasesPage.testCaseDENOMExpected, '2', { clearFirst: true })
        TestCasesPage.typeExpectedActualValue(TestCasesPage.testCaseNUMERExpected, '1', { clearFirst: true })

        // save - return to list
        cy.get(TestCasesPage.editTestCaseSaveButton).click()
        Utilities.waitForElementDisabled(TestCasesPage.editTestCaseSaveButton, 8500)
        cy.get(EditMeasurePage.testCasesTab).click()

        // export tc
        TestCasesPage.checkTestCase(1)
        cy.get(TestCasesPage.actionCenterExport).click()
        cy.get(TestCasesPage.exportCollectionTypeOption).click()

        cy.get(TestCasesPage.TestCasesSuccessMsg).should('be.visible')
        Utilities.waitForElementToNotExist(TestCasesPage.TestCasesSuccessMsg, 10000)

        const exportPath = 'cypress/downloads/AutoTestTitle-v0.0.000-FHIR-TestCases.zip'
        cy.readFile(exportPath).should('exist')

        // delete all tc - use .check() to ensure checkbox is checked (not toggled off)
        // since the export step above may leave the checkbox in a checked state
        cy.contains('td[data-testid*="caseNumber"]', 1)
            .parent('tr')
            .find('input[type="checkbox"]')
            .check({ force: true })
        cy.get(TestCasesPage.actionCenterDelete).should('be.enabled').click()
        cy.get(CQLEditorPage.deleteContinueButton).click()

        // re-import immediately
        cy.wait(2000)
        cy.get(TestCasesPage.importTestCasesBtn).click()
        Utilities.waitForElementVisible(TestCasesPage.testCasesNonBonnieFileImportModal, 6500)
        //Upload valid Json file via drag and drop
        cy.get(TestCasesPage.filAttachDropBox).selectFile(exportPath, { force: true })
        Utilities.waitForElementVisible(TestCasesPage.importTestCaseBtnOnModal, 15000)
        cy.get(TestCasesPage.importTestCaseBtnOnModal).click()

        TestCasesPage.grabValidateTestCaseTitleAndSeries(testCase.title, testCase.group)

        TestCasesPage.grabTestCaseId(1)
        cy.get(TestCasesPage.testCaseAction0Btn).click()

        // check expected values
        TestCasesPage.openExpectedActualTab({ checkboxSelector: TestCasesPage.testCaseIPPExpected })

        cy.get(TestCasesPage.testCaseIPPExpected).should('have.value', '3')
        cy.get(TestCasesPage.testCaseDENOMExpected).should('have.value', '2')
        cy.get(TestCasesPage.testCaseNUMERExpected).should('have.value', '1')
    })
})
