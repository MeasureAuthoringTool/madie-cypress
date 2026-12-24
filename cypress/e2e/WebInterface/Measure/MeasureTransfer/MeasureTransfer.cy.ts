import { MeasureCQL } from "../../../../Shared/MeasureCQL"
import { CreateMeasurePage } from "../../../../Shared/CreateMeasurePage"
import { Utilities } from "../../../../Shared/Utilities"
import { OktaLogin } from "../../../../Shared/OktaLogin"
import { MeasuresPage } from "../../../../Shared/MeasuresPage"
import { EditMeasureActions, EditMeasurePage } from "../../../../Shared/EditMeasurePage"
import { CQLEditorPage } from "../../../../Shared/CQLEditorPage"
import { MeasureGroupPage } from "../../../../Shared/MeasureGroupPage"
import { TestCasesPage } from "../../../../Shared/TestCasesPage"
import { TestCaseJson } from "../../../../Shared/TestCaseJson"
import { Header } from "../../../../Shared/Header"
import { Toasts } from "../../../../Shared/Toasts"
import { TestData } from '../../../../Shared/TestData'

const measureName = 'MeasureTransfer'
const cqlLibraryName = 'MeasureTransferLib'
const randomMeasureName = 'TransferedMeasure'

const versionNumber = '1.0.000'
let harpUserALT = ''
let measureTransferred = false
let testCaseMeasureTransferred = false
const measureCQL = MeasureCQL.SBTEST_CQL
const testCaseJson = TestCaseJson.TestCaseJson_Valid
const testCaseTitle = 'Title for Auto Test'
const testCaseDescription = 'DENOMFail'
const testCaseSeries = 'SBTestSeries'

describe('Measure Transfer - Measure set transfer & Non-owner checks', { tags: '@ui' }, () => {

    beforeEach('Create Measure and Set Access Token', () => {

        harpUserALT = OktaLogin.getUser(true)
        measureTransferred = false
        const now = Date.now()
        CreateMeasurePage.CreateQICoreMeasureAPI(measureName + now, cqlLibraryName + now, measureCQL)
        TestData.saveMeasureCql(measureCQL).then(TestData.expectSavedMeasureCql)
        MeasureGroupPage.CreateCohortMeasureGroupAPI(false, false, 'ipp')
        // The scenarios below switch users, so a full login is required.
        // The API save above translates CQL without opening Monaco.
        return OktaLogin.Login()
    })

    afterEach('Clean up transferred measure', () => {
        return Utilities.deleteVersionedMeasure(measureName, cqlLibraryName, false, measureTransferred)
    })

    it('Verify all instances in the Measure set (Version and Draft) are Transferred to the new owner', () => {

        cy.get(Header.measures).click()
        Utilities.waitForElementVisible(MeasuresPage.measureListTitles, 60000)

        //Version the Measure
        MeasuresPage.actionCenter('version')
        cy.get(MeasuresPage.versionMeasuresSelectionButton).eq(0).type('{enter}')
        cy.get(MeasuresPage.confirmMeasureVersionNumber).type(versionNumber)
        cy.get(MeasuresPage.measureVersionContinueBtn).click()
        cy.get(Toasts.generalToast).should('contain.text', 'New version of measure is Successfully created')
        cy.log('Version Created Successfully')

        //Draft the Versioned Measure
        MeasuresPage.selectMeasure()
        MeasuresPage.actionCenter('draft')
        cy.intercept('/api/measures/*/draft').as('drafted')
        cy.get(MeasuresPage.updateDraftedMeasuresTextBox).clear().type(randomMeasureName)
        cy.get(MeasuresPage.createDraftContinueBtn).click()

        let currentUser = Cypress.expose('selectedUser')
        cy.wait('@drafted').then(int => {
            // capture measureId of new draft
            cy.writeFile('cypress/fixtures/' + currentUser + '/measureId1', int?.response?.body.id)
        })
        cy.get(Toasts.generalToast).should('contain.text', 'New draft created successfully.')
        cy.log('Draft Created Successfully')

        //Share Measure with ALT User
        MeasuresPage.actionCenter('transfer', 1)
        //Verify message on the transfer pop up screen
        cy.get('[class="transfer-dialog-info-text"]').should('contain.text', 'You are about to Transfer ownership of the 1 selected measure(s) below. All versions and drafts will be transferred, but only the most recent measure name appears in the list below.This action cannot be undone.')
       
        // added for https://jira.cms.gov/browse/MAT-9627
        cy.get(MeasuresPage.newOwnerTextbox).type('notAnActualUser')
        cy.get(MeasuresPage.transferContinueButton).click()
        cy.get(MeasuresPage.newOwnerErrorText).should('contain.text', 'The provided HARP ID is not associated with an active MADiE user.')
       
        cy.get(MeasuresPage.newOwnerTextbox).clear().type(harpUserALT)
        cy.intercept('PUT', '**/api/measures/transfer?retainShareAccess=false').as('transferMeasure')
        cy.get(MeasuresPage.transferContinueButton).click()
        cy.wait('@transferMeasure').then(({ response }) => {
            expect(response?.statusCode).to.eq(200)
            measureTransferred = true
        })

        //Login as ALT User
        OktaLogin.AltLogin()
        Utilities.waitForElementVisible(MeasuresPage.measureListTitles, 45000)

        // ALT User now owns both measures in the measureSet
        cy.get(MeasuresPage.measureListTitles).should('contain', randomMeasureName)

        currentUser = Cypress.expose('selectedUser')
        cy.readFile('cypress/fixtures/' + currentUser + '/measureId1').should('exist').then((fileContents) => {
            cy.get('[data-testid="measure-name-' + fileContents + '_expandArrow"]').click().wait(1000)
            cy.get(MeasuresPage.measureListTitles).should('contain', measureName)
        })

    })

    it('Verify Transfer button disabled for non Measure owner', () => {
        // Switch from the measure owner to the non-owner.
        OktaLogin.AltLogin()

        Utilities.waitForElementVisible(MeasuresPage.allMeasuresTab, 60000)
        cy.get(MeasuresPage.allMeasuresTab).click()

        //Select the Measure
        let currentUser = Cypress.expose('selectedUser')
        cy.readFile('cypress/fixtures/' + currentUser + '/measureId').should('exist').then((fileContents) => {
            Utilities.waitForElementVisible('[data-testid="measure-name-' + fileContents + '_select"]', 30000)
            cy.get('[data-testid="measure-name-' + fileContents + '_select"]').find('[class="px-1"]').find('[class=" cursor-pointer"]').scrollIntoView()
            cy.get('[data-testid="measure-name-' + fileContents + '_select"]').find('[class="px-1"]').find('[class=" cursor-pointer"]').click()
        })

        cy.get('[data-testid="transfer-action-tooltip"]').should('not.be.enabled')
        cy.get('[data-testid="transfer-action-tooltip"]').trigger('mouseover')
        cy.get('.MuiTooltip-tooltip').should('contain.text', 'You cannot transfer a measure you do not own, you have selected at least 1 measure that you do not own')

    })
})

describe('Delete Test Case with Transferred user', { tags: '@ui' }, () => {

    beforeEach('Create Measure and Set Access Token', () => {

        harpUserALT = OktaLogin.getUser(true)
        testCaseMeasureTransferred = false

        const now = Date.now()
        CreateMeasurePage.CreateQICoreMeasureAPI(measureName + now, cqlLibraryName + now, measureCQL)
        TestData.saveMeasureCql(measureCQL).then(TestData.expectSavedMeasureCql)
        TestCasesPage.CreateTestCaseAPI(testCaseTitle, testCaseDescription, testCaseSeries, testCaseJson)
        // This hook transfers ownership and the test logs in as the new owner.
        OktaLogin.Login()
        Utilities.waitForElementVisible(MeasuresPage.measureListTitles, 45000)

        MeasuresPage.actionCenter('edit')

        EditMeasurePage.actionCenter(EditMeasureActions.transfer)
        //Verify message on the transfer pop up screen
        cy.get('[class="transfer-dialog-info-text"]').should('contain.text', 'You are about to Transfer ownership of the 1 selected measure(s) below. All versions and drafts will be transferred, but only the most recent measure name appears in the list below.This action cannot be undone.')
        cy.get(MeasuresPage.newOwnerTextbox).type(harpUserALT)
        cy.intercept('PUT', '**/api/measures/transfer?retainShareAccess=false').as('transferTestCaseMeasure')
        cy.get(MeasuresPage.transferContinueButton).click()
        return cy.wait('@transferTestCaseMeasure').then(({ response }) => {
            expect(response?.statusCode).to.eq(200)
            testCaseMeasureTransferred = true
        })
    })

    afterEach('Clean up transferred measure', () => {
        return Utilities.deleteVersionedMeasure(measureName, cqlLibraryName, false, testCaseMeasureTransferred)
    })

    it('Verify Test Case can be deleted by the new owner after transfer', () => {

        //Login as Alt User
        OktaLogin.AltLogin()
        MeasuresPage.actionCenter('edit')
        EditMeasurePage.dismissMeasureLockedModal('This measure is currently being edited by')

        cy.get(EditMeasurePage.testCasesTab).click()

        TestCasesPage.checkTestCase(1)
        cy.get(TestCasesPage.actionCenterDelete).click()

        cy.get(CQLEditorPage.confirmationMsgRemoveDelete).should('contain.text', 'You are choosing to delete the following Test Case(s)!'+ testCaseDescription + ' - '+ testCaseTitle)
        cy.get(CQLEditorPage.deleteContinueButton).click()

        cy.get(TestCasesPage.testCaseListTable).should('not.contain', testCaseTitle)
    })
})
