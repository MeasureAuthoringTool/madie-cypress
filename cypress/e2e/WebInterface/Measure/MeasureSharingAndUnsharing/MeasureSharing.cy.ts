import { MeasureCQL } from '../../../../Shared/MeasureCQL'
import { CreateMeasurePage, SupportedModels } from '../../../../Shared/CreateMeasurePage'
import { MadieObject, PermissionActions, Utilities } from '../../../../Shared/Utilities'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { LandingPage } from '../../../../Shared/LandingPage'
import { MeasuresPage } from '../../../../Shared/MeasuresPage'
import { EditMeasurePage } from '../../../../Shared/EditMeasurePage'
import { CQLEditorPage } from '../../../../Shared/CQLEditorPage'
import { MeasureGroupPage } from '../../../../Shared/MeasureGroupPage'
import { TestCasesPage } from '../../../../Shared/TestCasesPage'
import { TestCaseJson } from '../../../../Shared/TestCaseJson'
import { Header } from '../../../../Shared/Header'
import { TestData } from '../../../../Shared/TestData'
import { MonacoEditor } from '../../../../Shared/MonacoEditor'

const measureName = 'MeasureSharing' + Date.now()
const cqlLibraryName = 'MeasureSharingLib' + Date.now()
let updatedCqlLibraryName = ''
let updatedMeasureName = ''
const measureCQL = MeasureCQL.SBTEST_CQL
const testCaseJson = TestCaseJson.TestCaseJson_Valid
const testCaseTitle = 'Title for Auto Test'
const testCaseDescription = 'DENOMFail' + Date.now()
const testCaseSeries = 'SBTestSeries'
let updatedMeasuresPageName = ''
let harpUserALT = ''

const replaceCqlForSharedUser = (): void => {
    cy.readFile<string>('cypress/fixtures/CQLForTestCaseExecution.txt').then((fixtureCql) => {
        MonacoEditor.replaceDocumentAfterNativeClear(EditMeasurePage.monacoCqlEditor, fixtureCql)
    })
}

describe('Measure Sharing', { tags: '@ui' }, () => {
    let randValue = Math.floor(Math.random() * 1000 + 1)
    let newMeasureName = measureName + randValue
    let newCqlLibraryName = cqlLibraryName + randValue

    beforeEach('Create Measure and Set Access Token', () => {
        randValue = Math.floor(Math.random() * 1000 + 1)
        newMeasureName = measureName + randValue
        newCqlLibraryName = cqlLibraryName + randValue
        updatedMeasureName = newMeasureName + 'someUpdate'
        updatedCqlLibraryName = newCqlLibraryName + 'someUpdate'
        harpUserALT = OktaLogin.getUser(true)

        CreateMeasurePage.CreateQICoreMeasureAPI(newMeasureName, newCqlLibraryName, measureCQL)
        TestData.saveMeasureCql(`${measureCQL}\n`).then(TestData.expectSavedMeasureCql)

        return OktaLogin.SessionLogin()
    })

    afterEach('Log out and Clean up', () => {
        return Utilities.releaseAllLocksForCleanup(MadieObject.Measure, true).then(() => Utilities.deleteMeasure())
    })

    it('Verify shared Measure is viewable under Shared Measure tab', () => {
        //Share Measure with ALT User
        Utilities.setSharePermissions(MadieObject.Measure, PermissionActions.GRANT, harpUserALT)

        //Login as ALT User
        OktaLogin.AltLogin()
        Utilities.waitForElementVisible(MeasuresPage.sharedMeasures, 50000)
        cy.get(MeasuresPage.sharedMeasures).click()
        cy.get(MeasuresPage.measureListTitles).wait(3000).should('contain', newMeasureName)
    })

    it('Verify Measure can be edited by the shared user', () => {
        //Share Measure with ALT User
        Utilities.setSharePermissions(MadieObject.Measure, PermissionActions.GRANT, harpUserALT)

        //Login as ALT User
        OktaLogin.AltLogin()

        //Edit Measure details
        cy.get(LandingPage.sharedMeasures).click()
        MeasuresPage.searchForMeasureByName(newMeasureName)
        MeasuresPage.assertMeasureSearchRowContains(0, newMeasureName)
        MeasuresPage.actionCenter('edit', undefined, { preventScroll: true })
        cy.get(EditMeasurePage.measureNameTextBox).clear().type(updatedMeasureName)
        cy.get(EditMeasurePage.cqlLibraryNameTextBox).clear().type(updatedCqlLibraryName)
        cy.get(EditMeasurePage.measurementInformationSaveButton).click()
        cy.get(EditMeasurePage.successfulMeasureSaveMsg).should(
            'contain.text',
            'Measurement Information Updated Successfully'
        )

        //Edit Measure CQL
        cy.get(EditMeasurePage.cqlEditorTab).click()
        replaceCqlForSharedUser()
        CQLEditorPage.saveMonacoCql({ appendNewLine: false, collapseEditor: true, waitForDisabled: true })

        //Click on the measure group tab
        cy.get(EditMeasurePage.measureGroupsTab).should('exist')
        cy.get(EditMeasurePage.measureGroupsTab).should('be.visible')
        cy.get(EditMeasurePage.measureGroupsTab).click()

        MeasureGroupPage.openNewMeasureGroupForm()
        MeasureGroupPage.setMeasureGroupType()

        Utilities.dropdownSelect(MeasureGroupPage.measureScoringSelect, MeasureGroupPage.measureScoringCohort)
        Utilities.populationSelect(MeasureGroupPage.initialPopulationSelect, 'ipp')
        cy.get(MeasureGroupPage.reportingTab).click()

        Utilities.waitForElementVisible(MeasureGroupPage.improvementNotationSelect, 5000)

        Utilities.dropdownSelect(MeasureGroupPage.improvementNotationSelect, 'Increased score indicates improvement')

        cy.get(MeasureGroupPage.saveMeasureGroupDetails).should('exist')
        cy.get(MeasureGroupPage.saveMeasureGroupDetails).should('be.visible')
        cy.get(MeasureGroupPage.saveMeasureGroupDetails).should('be.enabled')
        cy.get(MeasureGroupPage.saveMeasureGroupDetails).click()
        cy.get(MeasureGroupPage.successfulSaveMeasureGroupMsg).should('exist')
        cy.get(MeasureGroupPage.successfulSaveMeasureGroupMsg).should('be.visible')
        Utilities.waitForElementVisible(MeasureGroupPage.successfulSaveMeasureGroupMsg, 3000)

        //Create New Test case
        TestCasesPage.createTestCase(testCaseTitle, testCaseDescription, testCaseSeries, testCaseJson, false, true)
    })

    it('Verify Measure owner can share Measure from Action centre share button and shared user is able to edit Measure', () => {
        let currentUser = Cypress.expose('selectedUser')
        //Login as Regular user and share Measure with ALT user
        OktaLogin.Login()

        MeasuresPage.searchForMeasureByName(newMeasureName)
        MeasuresPage.assertMeasureSearchRowContains(0, newMeasureName)
        MeasuresPage.actionCenter('share')
        cy.get(EditMeasurePage.shareOption).click({ force: true })
        cy.get('[role="dialog"]')
            .should('be.visible')
            .within(() => {
                cy.get(EditMeasurePage.harpIdInputTextBox).type(harpUserALT)
                cy.get(EditMeasurePage.addBtn).click()

                //Verify that the Harp id is added to the share dialog table
                cy.contains(EditMeasurePage.sharedUserTable, harpUserALT).should('be.visible')
                cy.get(EditMeasurePage.saveUserBtn).click()
            })
        cy.get(EditMeasurePage.successMessage).should('contain.text', 'The measure(s) were successfully shared')

        //Login as ALT User
        OktaLogin.AltLogin()
        Utilities.waitForElementVisible(LandingPage.sharedMeasures, 50000)
        cy.get(LandingPage.sharedMeasures).click()
        MeasuresPage.searchForMeasureByName(newMeasureName)
        MeasuresPage.assertMeasureSearchRowContains(0, newMeasureName)

        //Delete button disabled for shared owner
        cy.readFile('cypress/fixtures/' + currentUser + '/measureId')
            .should('exist')
            .then((fileContents) => {
                Utilities.waitForElementVisible('[data-testid="measure-name-' + fileContents + '_select"]', 30000)
                cy.get('[data-testid="measure-name-' + fileContents + '_select"]')
                    .find('[class="px-1"]')
                    .find('[class=" cursor-pointer"]')
                    .scrollIntoView()
                    .click()
            })
        cy.get('[data-testid="delete-action-tooltip"]').should('not.be.enabled')

        //Edit Measure details
        cy.get(LandingPage.sharedMeasures).click()
        MeasuresPage.searchForMeasureByName(newMeasureName)
        MeasuresPage.assertMeasureSearchRowContains(0, newMeasureName)
        MeasuresPage.actionCenter('edit', undefined, { preventScroll: true })
        cy.get(EditMeasurePage.measureNameTextBox).clear().type(updatedMeasureName)
        cy.get(EditMeasurePage.cqlLibraryNameTextBox).clear().type(updatedCqlLibraryName)
        cy.get(EditMeasurePage.measurementInformationSaveButton).click()
        cy.get(EditMeasurePage.successfulMeasureSaveMsg).should(
            'contain.text',
            'Measurement Information Updated Successfully'
        )

        //Edit Measure CQL
        cy.get(EditMeasurePage.cqlEditorTab).click()
        replaceCqlForSharedUser()
        CQLEditorPage.saveMonacoCql({ appendNewLine: false, collapseEditor: true, waitForDisabled: true })

        //Click on the measure group tab
        cy.get(EditMeasurePage.measureGroupsTab).should('exist')
        cy.get(EditMeasurePage.measureGroupsTab).should('be.visible')
        cy.get(EditMeasurePage.measureGroupsTab).click()

        MeasureGroupPage.openNewMeasureGroupForm()
        MeasureGroupPage.setMeasureGroupType()

        Utilities.dropdownSelect(MeasureGroupPage.measureScoringSelect, MeasureGroupPage.measureScoringCohort)
        Utilities.populationSelect(MeasureGroupPage.initialPopulationSelect, 'ipp')
        cy.get(MeasureGroupPage.reportingTab).click()

        Utilities.waitForElementVisible(MeasureGroupPage.improvementNotationSelect, 5000)

        Utilities.dropdownSelect(MeasureGroupPage.improvementNotationSelect, 'Increased score indicates improvement')

        cy.get(MeasureGroupPage.saveMeasureGroupDetails).should('exist')
        cy.get(MeasureGroupPage.saveMeasureGroupDetails).should('be.visible')
        cy.get(MeasureGroupPage.saveMeasureGroupDetails).should('be.enabled')
        cy.get(MeasureGroupPage.saveMeasureGroupDetails).click()
        cy.get(MeasureGroupPage.successfulSaveMeasureGroupMsg).should('exist')
        cy.get(MeasureGroupPage.successfulSaveMeasureGroupMsg).should('be.visible')
        Utilities.waitForElementVisible(MeasureGroupPage.successfulSaveMeasureGroupMsg, 3000)

        //Create New Test case
        TestCasesPage.createTestCase(testCaseTitle, testCaseDescription, testCaseSeries, testCaseJson, false, true)
    })

    it('Action centre share button disabled for Non Measure Owner', () => {
        OktaLogin.AltLogin()

        cy.get(MeasuresPage.allMeasuresTab).click()
        MeasuresPage.searchForMeasureByName(newMeasureName)
        MeasuresPage.assertMeasureSearchRowContains(0, newMeasureName)
        MeasuresPage.selectMeasure()
        cy.get('[data-testid="share-action-btn"]').should('be.visible').and('be.disabled')
    })
})

describe('Measure Sharing - Multiple instances', { tags: '@ui' }, () => {
    let randValue = Math.floor(Math.random() * 1000 + 1)
    let newMeasureName = measureName + randValue
    let newCqlLibraryName = cqlLibraryName + randValue
    let hasVersionedMeasure = false
    let hasDraftMeasure = false
    const versionedMeasureCql = MeasureCQL.CQL_For_Cohort_Six

    beforeEach('Create Measure and Set Access Token', () => {
        harpUserALT = OktaLogin.getUser(true)
        hasVersionedMeasure = false
        hasDraftMeasure = false

        CreateMeasurePage.CreateMeasureAPI(newMeasureName, newCqlLibraryName, SupportedModels.qiCore6, {
            measureCql: versionedMeasureCql,
            measureScoring: 'Cohort',
            patientBasis: 'boolean'
        })
        TestData.saveMeasureCql(`${versionedMeasureCql}\n`).then(TestData.expectSavedMeasureCql)
        MeasureGroupPage.CreateCohortMeasureGroupAPI(false, false, 'Initial PopulationOne')
        OktaLogin.SessionLogin()
        MeasuresPage.actionCenter('edit')

        //Click on the measure group tab
        cy.get(EditMeasurePage.measureGroupsTab).should('exist')
        cy.get(EditMeasurePage.measureGroupsTab).should('be.visible')
        cy.get(EditMeasurePage.measureGroupsTab).click()

        cy.get(MeasureGroupPage.reportingTab).click()

        Utilities.waitForElementVisible(MeasureGroupPage.improvementNotationSelect, 5000)

        Utilities.dropdownSelect(MeasureGroupPage.improvementNotationSelect, 'Increased score indicates improvement')

        Utilities.waitForElementVisible(MeasureGroupPage.improvementNotationDescQiCore, 5000)

        cy.get(MeasureGroupPage.improvementNotationDescQiCore).type('some imporvement notation description')

        cy.get(MeasureGroupPage.saveMeasureGroupDetails).should('exist')
        cy.get(MeasureGroupPage.saveMeasureGroupDetails).should('be.visible')
        cy.get(MeasureGroupPage.saveMeasureGroupDetails).should('be.enabled')
        cy.get(MeasureGroupPage.saveMeasureGroupDetails).click()
        cy.get(MeasureGroupPage.successfulSaveMeasureGroupMsg).should('exist')
        cy.get(MeasureGroupPage.successfulSaveMeasureGroupMsg).should('be.visible')
        Utilities.waitForElementVisible(MeasureGroupPage.successfulSaveMeasureGroupMsg, 3000)

        cy.get(Header.measures).click()
        return cy
            .get(MeasuresPage.measureListTitles)
            .should('be.visible')
            .then(() => undefined)
    })

    afterEach('Log out and Clean up', () => {
        return Utilities.releaseAllLocksForCleanup(MadieObject.Measure, true).then(() => {
            if (hasVersionedMeasure) {
                const deleteDraft = hasDraftMeasure ? Utilities.deleteMeasure() : cy.then(() => undefined)
                return deleteDraft.then(() => Utilities.deleteVersionedMeasure(undefined, undefined, false, false, 1))
            }

            return Utilities.deleteMeasure()
        })
    })

    it('Verify all instances in the Measure set (Version and Draft) are shared to the user', () => {
        let currentUser = Cypress.expose('selectedUser')
        let versionNumber = '1.0.000'
        updatedMeasuresPageName = 'UpdatedTestMeasures1' + Date.now()
        let filePath = 'cypress/fixtures/' + currentUser + '/measureId'

        //Version the Measure
        MeasuresPage.actionCenter('version')
        cy.get(MeasuresPage.versionMeasuresSelectionButton).eq(0).type('{enter}')
        cy.get(MeasuresPage.confirmMeasureVersionNumber).type('1.0.000')
        cy.get(MeasuresPage.measureVersionContinueBtn).click()
        cy.get('.toast').should('contain.text', 'New version of measure is Successfully created')
        MeasuresPage.validateVersionNumber(versionNumber)
        TestData.readMeasureId().then((measureId) => {
            hasVersionedMeasure = true
            return TestData.writeFixture('measureId1', measureId)
        })

        //Draft the Versioned Measure
        MeasuresPage.selectMeasure()
        MeasuresPage.actionCenter('draft')
        cy.get(MeasuresPage.updateDraftedMeasuresTextBox).clear().type(updatedMeasuresPageName)
        //intercept draft id once measure is drafted
        cy.readFile(filePath)
            .should('exist')
            .then((fileContents) => {
                cy.intercept('POST', '/api/measures/' + fileContents + '/draft').as('draft')
            })
        cy.get(MeasuresPage.createDraftContinueBtn).click()
        cy.wait('@draft', { timeout: 60000 }).then((request) => {
            hasDraftMeasure = true
            return cy.writeFile(filePath, request?.response?.body.id)
        })
        cy.get('.toast').should('contain.text', 'New draft created successfully.')
        cy.log('Draft Created Successfully')

        //Share Measure with ALT User
        Utilities.setSharePermissions(MadieObject.Measure, PermissionActions.GRANT, harpUserALT)

        //Login as ALT User
        OktaLogin.AltLogin()
        cy.get(LandingPage.sharedMeasures).wait(500).click()
        cy.get('[class="measure-table"]').should('contain', updatedMeasuresPageName)
    })
})

describe('Delete Test Case with Shared user', { tags: '@ui' }, () => {
    let randValue = Math.floor(Math.random() * 1000 + 1)
    let newMeasureName = measureName + randValue
    let newCqlLibraryName = cqlLibraryName + randValue

    beforeEach('Create Measure and Set Access Token', () => {
        harpUserALT = OktaLogin.getUser(true)

        CreateMeasurePage.CreateQICoreMeasureAPI(newMeasureName, newCqlLibraryName, measureCQL)
        TestCasesPage.CreateTestCaseAPI(testCaseTitle, testCaseDescription, testCaseSeries, testCaseJson)
        return cy.then(() => undefined)
    })

    afterEach('Log out and Clean up', () => {
        return Utilities.releaseAllLocksForCleanup(MadieObject.Measure, true).then(() => Utilities.deleteMeasure())
    })

    it('Verify Test Case can be deleted by the shared user', () => {
        //Share Measure with ALT User
        Utilities.setSharePermissions(MadieObject.Measure, PermissionActions.GRANT, harpUserALT)

        //Login as Alt User
        OktaLogin.AltLogin()
        cy.get(LandingPage.sharedMeasures).click()
        MeasuresPage.actionCenter('edit')

        cy.get(EditMeasurePage.testCasesTab).click()

        TestCasesPage.checkTestCase(1)
        cy.get(TestCasesPage.actionCenterDelete).click()

        cy.get(CQLEditorPage.confirmationMsgRemoveDelete).should(
            'contain.text',
            'You are choosing to delete the following Test Case(s)!' + testCaseDescription + ' - ' + testCaseTitle
        )
        cy.get(CQLEditorPage.deleteContinueButton).click()

        cy.get(TestCasesPage.testCaseListTable).should('not.contain', testCaseTitle)
    })
})

describe("Remove user's share access from a measure", { tags: '@ui' }, () => {
    const removeShareMeasureName = `RemoveMeasureShare${Date.now()}`
    const removeShareLibraryName = `RemoveMeasureShareLib${Date.now()}`

    beforeEach('Create Measure and Set Access Token', () => {
        harpUserALT = OktaLogin.getUser(true)

        CreateMeasurePage.CreateQICoreMeasureAPI(removeShareMeasureName, removeShareLibraryName, measureCQL)

        // initial share to harpUserAlt
        Utilities.setSharePermissions(MadieObject.Measure, PermissionActions.GRANT, harpUserALT)
        return cy.then(() => undefined)
    })

    afterEach('Log out and Clean up', () => {
        return Utilities.releaseAllLocksForCleanup(MadieObject.Measure, true).then(() => Utilities.deleteMeasure())
    })

    it('After removing access, user can no longer edit on the measure', () => {
        OktaLogin.AltLogin()
        cy.get(LandingPage.sharedMeasures).click()
        MeasuresPage.searchForMeasureByName(removeShareMeasureName)
        MeasuresPage.assertMeasureSearchRowContains(0, removeShareMeasureName)
        MeasuresPage.actionCenter('edit')

        cy.get(EditMeasurePage.testCasesTab).click()

        // Add a test case to prove edit access.
        TestCasesPage.createTestCase('fresh tc', 'created by harpUserAlt', 'PASS')

        // Revoke the share as the owner, then verify this measure is no longer shared.
        Utilities.releaseAllLocksForCleanup(MadieObject.Measure, true)
        OktaLogin.setupUserSession(false)
        Utilities.setSharePermissions(MadieObject.Measure, PermissionActions.REVOKE, harpUserALT)

        OktaLogin.AltLogin()
        cy.get(LandingPage.sharedMeasures).click()
        Utilities.waitForElementVisible(MeasuresPage.measureListTitles, 30000)
        cy.get(MeasuresPage.measureListRows).should('not.contain.text', removeShareMeasureName)
    })
})
