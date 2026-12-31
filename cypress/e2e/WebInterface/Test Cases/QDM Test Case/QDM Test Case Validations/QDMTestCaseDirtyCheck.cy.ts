import { CreateMeasureOptions, CreateMeasurePage } from '../../../../../Shared/CreateMeasurePage'
import { Header } from '../../../../../Shared/Header'
import { OktaLogin } from '../../../../../Shared/OktaLogin'
import { Utilities } from '../../../../../Shared/Utilities'
import { MeasuresPage } from '../../../../../Shared/MeasuresPage'
import { EditMeasurePage } from '../../../../../Shared/EditMeasurePage'
import { TestCasesPage } from '../../../../../Shared/TestCasesPage'
import { MeasureGroupPage } from '../../../../../Shared/MeasureGroupPage'
import { TestCaseJson } from '../../../../../Shared/TestCaseJson'
import { CQLLibrariesPage } from '../../../../../Shared/CQLLibrariesPage'
import { QdmCql } from '../../../../../Shared/QDMMeasuresCQL'
import { TestData } from '../../../../../Shared/TestData'

let testCaseDescription = 'DENOMFail' + Date.now()
let QDMTCJson = TestCaseJson.QDMTestCaseJson
let measureName = 'QDMTestMeasure' + Date.now()
let CqlLibraryName = 'TestLibrary' + Date.now()
let testCaseTitle = 'test case title'
let testCaseSeries = 'SBTestSeries'
const measureQDMCQL = QdmCql.QDM4TestCaseElementsAttributes

const measureData: CreateMeasureOptions = {}

describe('Dirty Check Validations', { tags: '@ui' }, () => {
    beforeEach('Create QDM Measure, Test Case and Login', () => {
        measureData.ecqmTitle = measureName
        measureData.cqlLibraryName = CqlLibraryName
        measureData.measureScoring = 'Ratio'
        measureData.patientBasis = 'false'
        measureData.measureCql = measureQDMCQL

        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI(measureData)
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        MeasureGroupPage.CreateRatioMeasureGroupAPI(
            false,
            false,
            'Initial Population',
            'Initial Population',
            'Initial Population',
        )
        TestCasesPage.CreateQDMTestCaseAPI(testCaseTitle, testCaseSeries, testCaseDescription, QDMTCJson)
        return OktaLogin.SessionLogin().then(() => {
            MeasuresPage.actionCenter('edit')
            return cy.get(EditMeasurePage.testCasesTab).should('be.visible').then(() => undefined)
        })
    })

    afterEach('Logout and cleanup', () => {
        return Utilities.deleteMeasure(measureName, CqlLibraryName)
    })

    it('Validate dirty check on the test case title, in the test case details tab', () => {
        //navigate to the all measures tab
        cy.get(Header.mainMadiePageButton).click()
        //Click on Edit Measure
        MeasuresPage.actionCenter('edit')

        //Navigate to Test Cases page
        cy.get(EditMeasurePage.testCasesTab).should('be.visible')
        cy.get(EditMeasurePage.testCasesTab).click()

        //Click on Edit for Test Case
        TestCasesPage.clickEditforCreatedTestCase()

        //navigate to the details page
        TestCasesPage.openDetailsTab(TestCasesPage.testCaseTitle)

        cy.get(TestCasesPage.testCaseTitle).type('{selectall}tc01')
        cy.get(TestCasesPage.testCaseTitle).should('have.value', 'tc01')
        cy.get(TestCasesPage.editTestCaseSaveButton).should('be.enabled')

        //attempt to navigate away from the test case page
        cy.get(EditMeasurePage.measureGroupsTab).should('exist')
        cy.get(EditMeasurePage.measureGroupsTab).should('be.visible')
        cy.get(EditMeasurePage.measureGroupsTab).click()

        Utilities.waitForElementVisible(CQLLibrariesPage.cqlLibraryDirtyCheck, 37000)

        //verify that the discard modal appears
        Utilities.clickOnKeepWorking()

        cy.reload()

        //navigate to the details page
        TestCasesPage.openDetailsTab(TestCasesPage.testCaseTitle)

        cy.get(TestCasesPage.testCaseTitle).type('{selectall}tc01')
        cy.get(TestCasesPage.testCaseTitle).should('have.value', 'tc01')
        cy.get(TestCasesPage.editTestCaseSaveButton).should('be.enabled')

        //attempt to navigate away from the test case page
        cy.get(EditMeasurePage.measureGroupsTab).should('exist')
        cy.get(EditMeasurePage.measureGroupsTab).should('be.visible')
        cy.get(EditMeasurePage.measureGroupsTab).click()
        Utilities.waitForElementVisible(CQLLibrariesPage.cqlLibraryDirtyCheck, 37000)
        //verify that the discard modal appears
        Utilities.clickOnDiscardChanges()
        cy.contains('Base Configuration').should('be.visible')
    })

    it('Validate dirty check on Testcase Expected/Actual tab', () => {
        //Navigate to Test Cases page
        cy.get(EditMeasurePage.testCasesTab).should('be.visible')
        cy.get(EditMeasurePage.testCasesTab).click()

        //Click on Edit for Test Case
        TestCasesPage.clickEditforCreatedTestCase()

        //Navigate to Expected/Actual tab and enter Expected values
        TestCasesPage.openExpectedActualTab({ readySelector: TestCasesPage.testCaseIPPExpected })
        cy.get(TestCasesPage.testCaseIPPExpected).type('2')
        cy.get(TestCasesPage.testCaseNUMERExpected).type('3')
        cy.get(TestCasesPage.testCaseDENOMExpected).type('4')

        //Discard the changes
        cy.get(TestCasesPage.QDMTcDiscardChangesButton).should('exist')
        cy.get(TestCasesPage.QDMTcDiscardChangesButton).should('be.enabled')
        cy.get(TestCasesPage.QDMTcDiscardChangesButton).click()

        //verify discard modal and click on keep working
        Utilities.clickOnDiscardChanges()

        cy.get(TestCasesPage.testCaseIPPExpected).should('be.empty')
        cy.get(TestCasesPage.testCaseNUMERExpected).should('be.empty')
        cy.get(TestCasesPage.testCaseDENOMExpected).should('be.empty')
    })
})
