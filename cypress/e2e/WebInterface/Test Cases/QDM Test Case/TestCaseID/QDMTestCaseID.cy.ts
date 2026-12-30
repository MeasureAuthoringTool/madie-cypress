import { OktaLogin } from "../../../../../Shared/OktaLogin"
import { CreateMeasurePage, CreateMeasureOptions } from "../../../../../Shared/CreateMeasurePage"
import { MeasuresPage } from "../../../../../Shared/MeasuresPage"
import { EditMeasurePage } from "../../../../../Shared/EditMeasurePage"
import { Utilities } from "../../../../../Shared/Utilities"
import { CQLEditorPage } from "../../../../../Shared/CQLEditorPage"
import { TestCase, TestCasesPage } from "../../../../../Shared/TestCasesPage"
import { TestData } from "../../../../../Shared/TestData"
import { MeasureGroupPage } from "../../../../../Shared/MeasureGroupPage"
import { Header } from "../../../../../Shared/Header"
import { LandingPage } from "../../../../../Shared/LandingPage"
import { Toasts } from "../../../../../Shared/Toasts"

const testCase1: TestCase = {
    title: 'Test Case 1',
    description: 'Description 1',
    group: 'Test Series 1'
}
const testCase2: TestCase = {
    title: 'Second TC - Title for Auto Test',
    description: 'SecondTC-DENOMFail',
    group: 'SecondTC-SBTestSeries'
}
const qdmTestCaseIdCql = `library QDMTestCaseIdFixture version '0.0.000'

using QDM version '5.6'

valueset "Ethnicity": 'urn:oid:2.16.840.1.114222.4.11.837'
valueset "ONC Administrative Sex": 'urn:oid:2.16.840.1.113762.1.4.1'
valueset "Payer": 'urn:oid:2.16.840.1.114222.4.11.3591'
valueset "Race": 'urn:oid:2.16.840.1.114222.4.11.836'

codesystem "Test Code System": 'urn:oid:2.16.840.1.113883.6.1'

code "Test Code": '1234-5' from "Test Code System"

parameter "Measurement Period" Interval<DateTime>

context Patient

define "SDE Ethnicity":
  ["Patient Characteristic Ethnicity": "Ethnicity"]

define "SDE Payer":
  ["Patient Characteristic Payer": "Payer"]

define "SDE Race":
  ["Patient Characteristic Race": "Race"]

define "SDE Sex":
  ["Patient Characteristic Sex": "ONC Administrative Sex"]

define "Initial Population":
  ["Encounter, Performed": "Test Code"]

define "Denominator":
  ["Encounter, Performed": "Test Code"]

define "Denominator Exceptions":
  ["Encounter, Performed": "Test Code"]

define "Numerator":
  ["Encounter, Performed": "Test Code"]`
const timestamp = Date.now()
const measureName = 'ProportionPatient' + timestamp
const measureQDMManifestName = 'QDMManifestTest' + timestamp
const CqlLibraryName = 'ProportionPatient' + timestamp
const newMeasureName = 'Updated' + measureName
const versionNumber = '1.0.000'

const saveCqlForTestCaseCoverage = () => TestData.saveMeasureCql(`${qdmTestCaseIdCql}\n`).then(TestData.expectSavedMeasureCql)

describe('QDM Test Case sorting by Test Case number', { tags: '@ui' }, () => {

    beforeEach('Create Measure', () => {

        const measureData: CreateMeasureOptions = {
            ecqmTitle: measureQDMManifestName,
            cqlLibraryName: CqlLibraryName,
            measureScoring: 'Proportion',
            patientBasis: 'false',
            measureCql: qdmTestCaseIdCql,
            mpStartDate: '2025-01-01',
            mpEndDate: '2025-12-31'
        }

        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI(measureData)
        saveCqlForTestCaseCoverage()
        MeasureGroupPage.CreateProportionMeasureGroupAPI(0, false, 'Initial Population', '', 'Denominator Exceptions', 'Numerator', '', 'Denominator')
        TestCasesPage.CreateQDMTestCaseAPI('QDMManifestTC', 'QDMManifestTCGroup', 'QDMManifestTC', '', false, false)
        return OktaLogin.SessionLogin().then(() => {
            MeasuresPage.actionCenter('edit')
            cy.get(EditMeasurePage.measureGroupsTab).should('be.visible').click()
            MeasureGroupPage.includeSdeData()
            return cy.then(() => undefined)
        })
    })

    afterEach('Clean up', () => {

        Utilities.deleteMeasure()
    })

    it('QDM Test Case number and sorting behavior', () => {

        //Navigate to Test Cases page and add Test Case details
        cy.get(EditMeasurePage.testCasesTab).should('be.visible')
        cy.get(EditMeasurePage.testCasesTab).click()

        TestCasesPage.createTestCase(testCase2.title, testCase2.description, testCase2.group)
        TestCasesPage.clickEditforCreatedTestCase()

        cy.get(TestCasesPage.testCaseNameDropdown).should('contain.text', 'Case #2: SecondTC-SBTestSeries - Second TC - Title for Auto Test')

        //enter a value of the dob, Race and gender
        TestCasesPage.enterPatientDemographics('05/27/1981 12:00 AM', 'Living', 'White', 'Male', 'Not Hispanic or Latino')

        //save the Test Case
        cy.get(TestCasesPage.editTestCaseSaveButton).should('be.enabled')
        cy.get(TestCasesPage.editTestCaseSaveButton).click()
        cy.get(EditMeasurePage.successMessage).should('contain.text', 'Test Case Updated Successfully')

        //Navigate to Test Cases page and add Test Case details
        cy.get(EditMeasurePage.testCasesTab).should('be.visible')
        cy.get(EditMeasurePage.testCasesTab).click()

        Utilities.waitForElementEnabled(TestCasesPage.executeTestCaseButton, 30000)

        //test case numbers appear and first click sorts list in ascending order based on test case number / ID
        Utilities.waitForElementVisible(TestCasesPage.testCaseListTable, 30000)

        // testcase 2 in 1st row, testcase 1 below
        cy.get('[data-testid="test-case-title-0_caseNumber"]').should('have.text', '2')
        cy.get('[data-testid="test-case-title-1_caseNumber"]').should('have.text', '1')

        Utilities.waitForElementVisible(TestCasesPage.tcColumnHeading, 15000)
        cy.get(TestCasesPage.tcColumnHeading).contains('Case #').click()
        Utilities.waitForElementVisible(TestCasesPage.tcColumnAscendingArrow, 15000)
        cy.get(TestCasesPage.tcColumnHeading).contains('Case #').find(TestCasesPage.tcColumnAscendingArrow).should('exist')

        // testcase 1 in 1st row, testcase 2 below
        cy.get('[data-testid="test-case-title-0_caseNumber"]').should('have.text', '1')
        cy.get('[data-testid="test-case-title-1_caseNumber"]').should('have.text', '2')

        //second click sorts in descending order
        Utilities.waitForElementVisible(TestCasesPage.tcColumnHeading, 15000)
        cy.get(TestCasesPage.tcColumnHeading).contains('Case #').click()
        Utilities.waitForElementVisible(TestCasesPage.tcColumnDescendingArrow, 15000)
        cy.get(TestCasesPage.tcColumnHeading).contains('Case #').find(TestCasesPage.tcColumnDescendingArrow).should('exist')

        // testcase 2 in 1st row, testcase 1 below
        cy.get('[data-testid="test-case-title-0_caseNumber"]').should('have.text', '2')
        cy.get('[data-testid="test-case-title-1_caseNumber"]').should('have.text', '1')

        //third click removes sorting
        Utilities.waitForElementVisible(TestCasesPage.tcColumnHeading, 30000)
        cy.get(TestCasesPage.tcColumnHeading).contains('Case #').click()
        Utilities.waitForElementToNotExist(TestCasesPage.tcColumnAscendingArrow, 15000)
        Utilities.waitForElementToNotExist(TestCasesPage.tcColumnDescendingArrow, 15000)

        // testcase 2 in 1st row, testcase 1 below
        cy.get('[data-testid="test-case-title-0_caseNumber"]').should('have.text', '2')
        cy.get('[data-testid="test-case-title-1_caseNumber"]').should('have.text', '1')

        //sort by case number and then edit some test case that is not at the top -- once user navigates back to the test case list page default sorting should appear
        Utilities.waitForElementVisible(TestCasesPage.tcColumnHeading, 30000)
        cy.get(TestCasesPage.tcColumnHeading).contains('Case #').click()
        Utilities.waitForElementVisible(TestCasesPage.tcColumnAscendingArrow, 30000)
        cy.get(TestCasesPage.tcColumnHeading).contains('Case #').find(TestCasesPage.tcColumnAscendingArrow).should('exist')

        // testcase 1 in 1st row, testcase 2 below
        cy.get('[data-testid="test-case-title-0_caseNumber"]').should('have.text', '1')
        cy.get('[data-testid="test-case-title-1_caseNumber"]').should('have.text', '2')

        // navigate to the test case's edit page
        cy.intercept('GET', /\/api\/measures\/[^/]+\/test-cases\/[^/?]+(?:\?.*)?$/).as('loadTestCaseForSortEdit')
        TestCasesPage.clickEditforCreatedTestCase()
        cy.wait('@loadTestCaseForSortEdit').its('response.statusCode').should('eq', 200)

        cy.get(TestCasesPage.QDMRace).scrollIntoView().click()
        cy.get('[data-value="Other Race__2.16.840.1.114222.4.11.836"]').click()
        cy.get(TestCasesPage.QDMRace).should('contain.text', 'Other Race')
        Utilities.waitForElementEnabled(TestCasesPage.editTestCaseSaveButton, 30000)
        cy.get(TestCasesPage.editTestCaseSaveButton).click()
        cy.get(EditMeasurePage.successMessage).should('contain.text', 'Test Case Updated Successfully')
        Utilities.waitForElementToNotExist(EditMeasurePage.successMessage, 30000)

        //Navigate back to Test Cases page
        cy.get(EditMeasurePage.testCasesTab).should('be.visible')
        cy.get(EditMeasurePage.testCasesTab).click()

        // testcase 2 in 1st row, testcase 1 below
        cy.get('[data-testid="test-case-title-0_caseNumber"]').should('have.text', '2')
        cy.get('[data-testid="test-case-title-1_caseNumber"]').should('have.text', '1')
    })

    it('QDM Test Case number appears on cloned test case', () => {

        //Navigate to Test Cases page and add Test Case details
        cy.get(EditMeasurePage.testCasesTab).should('be.visible')
        cy.get(EditMeasurePage.testCasesTab).click()

        //create test case
        TestCasesPage.createTestCase(testCase2.title, testCase2.description, testCase2.group)

        //navigate to the test case's edit page
        TestCasesPage.clickEditforCreatedTestCase()

        //enter a value of the dob, Race and gender
        TestCasesPage.enterPatientDemographics('05/27/1981 12:00 AM', 'Living', 'White', 'Male', 'Not Hispanic or Latino')

        //save the Test Case
        cy.get(TestCasesPage.editTestCaseSaveButton).should('be.enabled')
        cy.get(TestCasesPage.editTestCaseSaveButton).click()
        cy.get(EditMeasurePage.successMessage).should('contain.text', 'Test Case Updated Successfully')

        //Navigate to Test Cases page and add Test Case details
        TestCasesPage.openTestCasesTabAndWaitForList()
        Utilities.waitForElementEnabled(TestCasesPage.executeTestCaseButton, 710000)

        TestCasesPage.checkTestCase(1)
        cy.get(TestCasesPage.actionCenterClone).should('be.enabled').click()

        cy.get(EditMeasurePage.successMessage).should('contain.text', 'Test case cloned successfully')
        Utilities.waitForElementVisible(TestCasesPage.testCaseListTable, 5000)
        cy.get(TestCasesPage.testCaseListTable).should('includes.text', 'Case #StatusGroupTitleDescriptionLast SavedAction3N/AQDMManifestTCGroupQDMManifestTC')
    })
})

describe('QDM Measure - Test case number on a Draft Measure', { tags: '@ui' }, () => {

    beforeEach('Create Measure, Test case & Login', () => {

        const measureData: CreateMeasureOptions = {
            ecqmTitle: measureQDMManifestName,
            cqlLibraryName: CqlLibraryName,
            measureScoring: 'Proportion',
            patientBasis: 'false',
            measureCql: qdmTestCaseIdCql
        }

        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI(measureData)
        saveCqlForTestCaseCoverage()
        MeasureGroupPage.CreateProportionMeasureGroupAPI(0, false, 'Initial Population', '', 'Denominator Exceptions', 'Numerator', '', 'Denominator')
        TestCasesPage.CreateTestCaseAPI(testCase1.group, testCase1.title, testCase1.description)
        return OktaLogin.SessionLogin().then(() => {
            MeasuresPage.actionCenter('edit')
            cy.get(EditMeasurePage.measureGroupsTab).should('be.visible').click()
            MeasureGroupPage.includeSdeData()
            return cy.then(() => undefined)
        })
    })

    afterEach('Delete Measure and Logout', () => {

        Utilities.deleteVersionedMeasure(measureQDMManifestName, CqlLibraryName)
    })

    it('Test case number assigned to a Draft Measure for QDM Measure', () => {

        cy.get(Header.mainMadiePageButton).click()
        Utilities.waitForElementVisible(LandingPage.myMeasuresTab, 30000)

        //Version the Measure
        MeasuresPage.actionCenter('version')
        cy.get(MeasuresPage.versionMeasuresSelectionButton).eq(0).type('{enter}')
        cy.get(MeasuresPage.confirmMeasureVersionNumber).type(versionNumber)
        cy.get('#draggable-dialog-title').click()
        cy.get(MeasuresPage.measureVersionContinueBtn).should('be.enabled').click()
        cy.get(Toasts.successToast, { timeout: 26500 }).should('contain.text', 'New version of measure is Successfully created')
        MeasuresPage.validateVersionNumber(versionNumber)
        cy.log('Version Created Successfully')

        //Draft the Versioned Measure
        MeasuresPage.selectMeasure()
        MeasuresPage.actionCenter('draft')

        cy.get(MeasuresPage.updateDraftedMeasuresTextBox).clear().type(newMeasureName)
        cy.get(MeasuresPage.createDraftContinueBtn).click()
        cy.get(Toasts.successToast, { timeout: 11500 }).should('contain.text', 'New draft created successfully.')
        cy.log('Draft Created Successfully')

        cy.get('[data-testid="row-item"]').eq(0).contains('Edit').click()
        //Navigate to Test Cases page and add Test Case details
        cy.get(EditMeasurePage.testCasesTab).should('be.visible')
        cy.get(EditMeasurePage.testCasesTab).click()

        cy.get(TestCasesPage.newTestCaseButton).should('be.visible')
        cy.get(TestCasesPage.newTestCaseButton).should('be.enabled')
        cy.get(TestCasesPage.newTestCaseButton).click()

        cy.get(TestCasesPage.createTestCaseDialog).should('exist')
        cy.get(TestCasesPage.createTestCaseDialog).should('be.visible')

        cy.get(TestCasesPage.createTestCaseTitleInput).should('exist')
        Utilities.waitForElementEnabled(TestCasesPage.createTestCaseTitleInput, 30000)
        cy.get(TestCasesPage.createTestCaseTitleInput).type(testCase2.title)
        cy.get(TestCasesPage.createTestCaseDescriptionInput).should('exist')
        cy.get(TestCasesPage.createTestCaseDescriptionInput).should('be.visible')
        cy.get(TestCasesPage.createTestCaseDescriptionInput).should('be.enabled')
        cy.get(TestCasesPage.createTestCaseDescriptionInput).type(testCase2.description)
        cy.get(TestCasesPage.createTestCaseGroupInput).should('exist')
        cy.get(TestCasesPage.createTestCaseGroupInput).should('be.visible')
        cy.get(TestCasesPage.createTestCaseGroupInput).type(testCase2.group).type('{enter}')

        //Navigate to test case list page
        cy.get(EditMeasurePage.testCasesTab).click()
        Utilities.waitForElementEnabled(TestCasesPage.executeTestCaseButton, 710000)
        //Validate Test case ID for Draft Measure
        TestCasesPage.grabValidateTestCaseNumber(2)
    })
})

describe('QDM Test Case - Deleting all test cases resets test case counter', { tags: '@ui' }, () => {

    let qdmMeasureName = measureName + timestamp
    let qdmCqlLibraryName = CqlLibraryName + timestamp

    beforeEach('Create Measure', () => {

        const measureData: CreateMeasureOptions = {
            ecqmTitle: qdmMeasureName,
            cqlLibraryName: qdmCqlLibraryName,
            measureScoring: 'Proportion',
            patientBasis: 'false',
            measureCql: qdmTestCaseIdCql,
            mpStartDate: '2025-01-01',
            mpEndDate: '2025-12-31'
        }

        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI(measureData)
        saveCqlForTestCaseCoverage()
        MeasureGroupPage.CreateProportionMeasureGroupAPI(0, false, 'Initial Population', '', 'Denominator Exceptions', 'Numerator', '', 'Denominator')
        TestCasesPage.CreateQDMTestCaseAPI('QDMManifestTC', 'QDMManifestTCGroup', 'QDMManifestTC', '', false, false)
        return OktaLogin.SessionLogin().then(() => {
            MeasuresPage.actionCenter('edit')
            cy.get(EditMeasurePage.measureGroupsTab).should('be.visible').click()
            MeasureGroupPage.includeSdeData()
            return cy.then(() => undefined)
        })
    })

    afterEach('Clean up', () => {

        Utilities.deleteMeasure()
    })

    it('Test case number resets when test case count equals 0', () => {

        //Navigate to Test Cases page and add Test Case details
        cy.get(EditMeasurePage.testCasesTab).should('be.visible')
        cy.get(EditMeasurePage.testCasesTab).click()

        //create test case
        TestCasesPage.createTestCase(testCase2.title, testCase2.description, testCase2.group)

        //navigate to the test case's edit page
        TestCasesPage.clickEditforCreatedTestCase()

        //enter a value of the dob, Race and gender
        TestCasesPage.enterPatientDemographics('05/27/1981 12:00 AM', 'Living', 'White', 'Male', 'Not Hispanic or Latino')

        //save the Test Case
        cy.get(TestCasesPage.editTestCaseSaveButton).should('be.enabled')
        cy.get(TestCasesPage.editTestCaseSaveButton).click()
        cy.get(EditMeasurePage.successMessage).should('contain.text', 'Test Case Updated Successfully')

        // navigate to test case tab
        cy.get(EditMeasurePage.testCasesTab).should('be.visible')
        cy.get(EditMeasurePage.testCasesTab).click()
        Utilities.waitForElementEnabled(TestCasesPage.executeTestCaseButton, 710000)

        // verify there are 2 test cases shown
        cy.get(TestCasesPage.testCaseCountByCaseNumber).should("have.length", 2)

        // delete test case #1
        TestCasesPage.checkTestCase(1)
        cy.get(TestCasesPage.actionCenterDelete).click()
        cy.get(CQLEditorPage.confirmationMsgRemoveDelete).should('contain.text', 'You are choosing to delete the following Test Case(s)!QDMManifestTCGroup - QDMManifestTC')
        cy.get(CQLEditorPage.deleteContinueButton).click()

        // verify test case #1 no longer shown, test case #2 is still shown
        cy.get(TestCasesPage.testCaseListTable).should('not.contain', 'QDMManifestTC')
        TestCasesPage.grabValidateTestCaseTitleAndSeries(testCase2.title, testCase2.group)

        // delete test case #2
        TestCasesPage.checkTestCase(2)
        cy.get(TestCasesPage.actionCenterDelete).click()
        cy.get(CQLEditorPage.deleteContinueButton).click()

        // verify no test cases associated with this measure
        cy.get(TestCasesPage.testCaseCountByCaseNumber).should("have.length", 0)
        cy.get(EditMeasurePage.testCasesTab).should('contain.text', 'Test Cases (0)')

        // create new case
        TestCasesPage.createTestCase(testCase1.title, testCase1.description, testCase1.group)

        // verify one test case shown
        cy.get(TestCasesPage.testCaseCountByCaseNumber).should("have.length", 1)
        cy.get(EditMeasurePage.testCasesTab).should('contain.text', 'Test Cases (1)')

        // verify test case is test case #1
        TestCasesPage.grabValidateTestCaseNumber(1)
    })
})
