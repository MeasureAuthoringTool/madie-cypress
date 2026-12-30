import { CreateMeasurePage } from '../../../../Shared/CreateMeasurePage'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { CQLEditorPage } from '../../../../Shared/CQLEditorPage'
import { Utilities } from '../../../../Shared/Utilities'
import { MeasuresPage } from '../../../../Shared/MeasuresPage'
import { EditMeasurePage } from '../../../../Shared/EditMeasurePage'
import { Header } from '../../../../Shared/Header'
import { CQLLibraryPage } from '../../../../Shared/CQLLibraryPage'
import { MonacoEditor } from '../../../../Shared/MonacoEditor'
import { TestData } from '../../../../Shared/TestData'

let measureName = 'QiCoreTestMeasure' + Date.now()
let CqlLibraryName = 'QiCoreLibrary' + Date.now()
let measureCQL =
    "library SimpleFhirLibrary version '0.0.004'\n" +
    "using QICore version '4.1.0'\n" +
    "include FHIRHelpers version '4.1.000' called FHIRHelpers\n" +
    'context Patient\n' +
    'define "Initial Population":\n' +
    '  true'
const unsavedCqlMarker = '// unsaved include change'
const savedCqlComment = '// saved include change'

const currentMeasureCql = (): string =>
    measureCQL.replace(
        /^library\s+\S+\s+version\s+'[^']+'/,
        `library ${CqlLibraryName} version '0.0.000'`
    )

const replaceCqlWithMarker = (marker: string): void => {
    CQLEditorPage.openMonacoCqlEditor()
    MonacoEditor.replaceDocumentAfterNativeClear(
        EditMeasurePage.monacoCqlEditor,
        `${currentMeasureCql()}\n${marker}`
    )
    MonacoEditor.assertRenderedText(EditMeasurePage.monacoCqlEditor, marker)
}

describe('Qi-Core Library Includes - Delete functionality', { tags: '@ui' }, () => {
    beforeEach('Create Measure and Login', () => {
        CreateMeasurePage.CreateQICoreMeasureAPI(measureName, CqlLibraryName, measureCQL)
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        OktaLogin.SessionLogin()

        MeasuresPage.actionCenter('edit', 0)

        CQLEditorPage.openMonacoCqlEditor()
        CQLEditorPage.expandCQLBuilderPanel()
    })

    afterEach('Clean up and Logout', () => {
        Utilities.deleteMeasure()
        OktaLogin.UILogout()
    })

    it('Qi Core: Delete Included Libraries functionality -- when changes to the CQL is not saved', () => {
        cy.get(Header.mainMadiePageButton).click()

        //make a change to CQL (don't save)
        MeasuresPage.actionCenter('edit', 0)

        CQLEditorPage.openMonacoCqlEditor()
        replaceCqlWithMarker(unsavedCqlMarker)

        //Click on Includes tab
        CQLEditorPage.expandCQLBuilderPanel()
        cy.get(CQLEditorPage.includesTab).click()

        //Navigate to Saved Libraries tab
        cy.get(CQLEditorPage.savedLibrariesTab).should('be.visible')
        cy.get(CQLEditorPage.savedLibrariesTab).click()

        // Attempt to delete, then cancel the delete confirmation.
        cy.get(CQLEditorPage.deleteSavedLibrary).scrollIntoView()
        Utilities.waitForElementVisible(CQLEditorPage.deleteSavedLibrary, 5000)
        cy.get(CQLEditorPage.deleteSavedLibrary).closest('button').click()
        cy.get('[role="dialog"]', { timeout: 10000 })
            .should('be.visible')
            .should('contain.text', 'Discard Changes?')
            .and('contain.text', 'Are you sure you want to discard your changes?')
        cy.get(Utilities.discardChangesContinue).click()
        cy.get(CQLLibraryPage.cqlLibraryDeleteDialog, { timeout: 10000 })
            .should('be.visible')
            .and('contain.text', 'Are you sure you want to delete this Library?')
            .and('contain.text', 'This action cannot be undone.')
        cy.get(CQLLibraryPage.cqlLibraryDeleteDialogCancelBtn).click()

        // The delete flow discards unsaved CQL before opening its confirmation dialog.
        MonacoEditor.assertRenderedTextDoesNotContain(EditMeasurePage.monacoCqlEditor, unsavedCqlMarker)
        Utilities.waitForElementToNotExist(CQLLibraryPage.measureCQLGenericErrorsList, 5000)
        Utilities.waitForElementDisabled(EditMeasurePage.cqlEditorSaveButton, 5000)

        // Confirm the discarded state persists after reloading.
        cy.reload()
        CQLEditorPage.expandCQLBuilderPanel()
        MonacoEditor.assertRenderedTextDoesNotContain(EditMeasurePage.monacoCqlEditor, unsavedCqlMarker)
        Utilities.waitForElementToNotExist(CQLLibraryPage.measureCQLGenericErrorsList, 5000)
        Utilities.waitForElementDisabled(EditMeasurePage.cqlEditorSaveButton, 5000)

        //make a change to the CQL but do not save
        cy.get(Header.mainMadiePageButton).click()
        MeasuresPage.actionCenter('edit')
        CQLEditorPage.openMonacoCqlEditor()
        replaceCqlWithMarker(unsavedCqlMarker)

        //Click on Includes tab
        CQLEditorPage.expandCQLBuilderPanel()
        cy.get(CQLEditorPage.includesTab).click()

        //Navigate to Saved Libraries tab
        cy.get(CQLEditorPage.savedLibrariesTab).should('be.visible')
        cy.get(CQLEditorPage.savedLibrariesTab).click()
        cy.get(CQLEditorPage.includesTab).click()
        cy.get(CQLEditorPage.libraryResultsTable).find('[data-test-id="row-0"]').should('contain.text', 'FHIRHelpers')

        // The delete flow discards unsaved CQL before opening its confirmation dialog.
        cy.get(CQLEditorPage.deleteSavedLibrary).scrollIntoView()
        Utilities.waitForElementVisible(CQLEditorPage.deleteSavedLibrary, 5000)
        cy.get(CQLEditorPage.deleteSavedLibrary).click()
        cy.get('[role="dialog"]', { timeout: 10000 })
            .should('be.visible')
            .and('contain.text', 'Discard Changes?')
            .and('contain.text', 'Are you sure you want to discard your changes?')
        cy.get(Utilities.discardChangesContinue).click()
        cy.get(CQLLibraryPage.cqlLibraryDeleteDialog, { timeout: 10000 })
            .should('be.visible')
            .and('contain.text', 'Are you sure you want to delete this Library?')
            .and('contain.text', 'This action cannot be undone.')

        //choose yes to delete
        Utilities.waitForElementVisible(CQLEditorPage.deleteContinueButton, 5000)
        Utilities.waitForElementEnabled(CQLEditorPage.deleteContinueButton, 5000)
        cy.get(CQLEditorPage.deleteContinueButton).click()
        cy.get(CQLEditorPage.toastMeasureMessage).should(
            'contain.text',
            'Library FHIRHelpers has been successfully removed from the CQL'
        )

        //Deletes the library include statement from the CQL
        MonacoEditor.assertRenderedTextDoesNotContain(EditMeasurePage.monacoCqlEditor, 'FHIRHelpers')
        MonacoEditor.assertRenderedText(
            EditMeasurePage.monacoCqlEditor,
            'library ' + CqlLibraryName,
            'using QICore version',
            'define "Initial Population"'
        )

        //Deletes the library from the Saved Libraries grid
        CQLEditorPage.expandCQLBuilderPanel()
        cy.get(CQLEditorPage.includesTab).click()

        //Navigate to Saved Libraries tab / number in parentheses has been updated
        cy.get(CQLEditorPage.savedLibrariesTab).should('be.visible')
        cy.get(CQLEditorPage.savedLibrariesTab).click()
        cy.get(CQLEditorPage.libraryResultsTable).find('[data-test-id="row-0"]').should('not.exist')
    })

    it('Qi Core: Delete Included Libraries functionality -- when changes to the CQL is saved', () => {
        //make a change and save changes
        cy.get(Header.mainMadiePageButton).click()

        MeasuresPage.actionCenter('edit')
        replaceCqlWithMarker(savedCqlComment)
        CQLEditorPage.saveMonacoCql()

        //Click on Includes tab
        CQLEditorPage.expandCQLBuilderPanel()
        cy.get(CQLEditorPage.includesTab).click()

        //Navigate to Saved Libraries tab
        cy.get(CQLEditorPage.savedLibrariesTab).should('be.visible')
        cy.get(CQLEditorPage.savedLibrariesTab).click()

        //delete and choose yes to confirm delete
        cy.get(CQLEditorPage.deleteSavedLibrary).scrollIntoView()
        Utilities.waitForElementVisible(CQLEditorPage.deleteSavedLibrary, 5000)
        cy.get(CQLEditorPage.deleteSavedLibrary).click()

        //confirm "are you sure" pop up
        Utilities.waitForElementVisible(CQLLibraryPage.cqlLibraryDeleteDialog, 5000)
        cy.get(CQLLibraryPage.cqlLibraryDeleteDialog).should('contain.text', 'Are you sure?')

        //choose yes to delete
        Utilities.waitForElementVisible(CQLEditorPage.deleteContinueButton, 5000)
        Utilities.waitForElementEnabled(CQLEditorPage.deleteContinueButton, 5000)
        cy.get(CQLEditorPage.deleteContinueButton).click()
        cy.get(CQLEditorPage.toastMeasureMessage).should(
            'contain.text',
            'Library FHIRHelpers has been successfully removed from the CQL'
        )

        //Deletes the library include statement from the CQL
        MonacoEditor.assertRenderedTextDoesNotContain(EditMeasurePage.monacoCqlEditor, 'FHIRHelpers')
        MonacoEditor.assertRenderedText(
            EditMeasurePage.monacoCqlEditor,
            'library ' + CqlLibraryName,
            'using QICore version',
            'define "Initial Population"'
        )

        //Deletes the library from the Saved Libraries grid
        CQLEditorPage.expandCQLBuilderPanel()
        cy.get(CQLEditorPage.includesTab).click()

        //Navigate to Saved Libraries tab / number in parentheses has been updated
        cy.get(CQLEditorPage.savedLibrariesTab).should('be.visible')
        cy.get(CQLEditorPage.savedLibrariesTab).click()
        cy.get(CQLEditorPage.libraryResultsTable).find('[data-test-id="row-0"]').should('not.exist')
    })
})

describe('Qi-Core Library Includes - Edit functionality', { tags: '@ui' }, () => {
    beforeEach('Create Measure and Login', () => {
        CreateMeasurePage.CreateQICoreMeasureAPI(measureName, CqlLibraryName, measureCQL)
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        OktaLogin.SessionLogin()

        MeasuresPage.openEditMeasureDetailsById(0)

        cy.get(EditMeasurePage.cqlEditorTab).click()
        CQLEditorPage.expandCQLBuilderPanel()
    })

    afterEach('Clean up and Logout', () => {
        return Utilities.deleteMeasure()
    })

    it('Qi Core: Edit Included Libraries functionality -- when changes to the CQL is not saved', () => {
        cy.get(Header.mainMadiePageButton).click()

        //make a change to CQL (don't save)
        MeasuresPage.openEditMeasureDetailsById()
        CQLEditorPage.openMonacoCqlEditor()
        replaceCqlWithMarker(unsavedCqlMarker)

        //Click on Includes tab
        CQLEditorPage.expandCQLBuilderPanel()
        cy.get(CQLEditorPage.includesTab).click()

        //Navigate to Saved Libraries tab
        cy.get(CQLEditorPage.savedLibrariesTab).should('be.visible')
        cy.get(CQLEditorPage.savedLibrariesTab).click()

        //attempt to edit and choose No, keep working
        cy.get(CQLEditorPage.editSavedLibrary).scrollIntoView()
        Utilities.waitForElementVisible(CQLEditorPage.editSavedLibrary, 5000)
        cy.get(CQLEditorPage.editSavedLibrary).click()

        Utilities.clickOnKeepWorking()

        //confirm contents in CQL editor still contains changes and save button is still available
        MonacoEditor.assertRenderedText(EditMeasurePage.monacoCqlEditor, unsavedCqlMarker)
        Utilities.waitForElementToNotExist(CQLLibraryPage.measureCQLGenericErrorsList, 5000)
        Utilities.waitForElementEnabled(EditMeasurePage.cqlEditorSaveButton, 5000)

        //attempt to edit and choose yes to discard changes
        Utilities.waitForElementVisible(CQLEditorPage.editSavedLibrary, 5000)
        cy.get(CQLEditorPage.editSavedLibrary).click()
        Utilities.waitForElementVisible(CQLEditorPage.confirmationModal, 5000)
        cy.get(CQLEditorPage.confirmationModal).should('contain.text', 'Discard Changes?')
        cy.get(Utilities.discardChangesContinue).click()

        //confirm "Details" pop up --
        Utilities.waitForElementVisible(CQLEditorPage.detailsModal, 5000)
        cy.get(CQLEditorPage.detailsModal).should('contain.text', 'Details')

        //choose cancel
        cy.get(Utilities.DiscardCancelBtn).scrollIntoView()
        Utilities.waitForElementVisible(Utilities.DiscardCancelBtn, 5000)
        cy.get(Utilities.DiscardCancelBtn).click()

        //confirm that CQL value is the same as it was prior to change and the save button is not available
        cy.reload()
        CQLEditorPage.expandCQLBuilderPanel()
        MonacoEditor.assertRenderedTextDoesNotContain(EditMeasurePage.monacoCqlEditor, unsavedCqlMarker)
        Utilities.waitForElementToNotExist(CQLLibraryPage.measureCQLGenericErrorsList, 5000)
        Utilities.waitForElementDisabled(EditMeasurePage.cqlEditorSaveButton, 5000)

        //make a change to the CQL but do not save
        cy.get(Header.mainMadiePageButton).click()
        MeasuresPage.openEditMeasureDetailsById()
        cy.get(EditMeasurePage.cqlEditorTab).click()
        replaceCqlWithMarker(unsavedCqlMarker)

        //Click on Includes tab
        CQLEditorPage.expandCQLBuilderPanel()
        cy.get(CQLEditorPage.includesTab).click()

        //Navigate to Saved Libraries tab
        cy.get(CQLEditorPage.savedLibrariesTab).should('be.visible')
        cy.get(CQLEditorPage.savedLibrariesTab).click()
        cy.get(CQLEditorPage.includesTab).click()
        cy.get(CQLEditorPage.libraryResultsTable).find('[data-test-id="row-0"]').should('contain.text', 'FHIRHelpers')

        //attempt to edit and choose yes to discard changes
        cy.get(CQLEditorPage.editSavedLibrary).scrollIntoView()
        Utilities.waitForElementVisible(CQLEditorPage.editSavedLibrary, 5000)
        cy.get(CQLEditorPage.editSavedLibrary).click()
        Utilities.waitForElementVisible(CQLEditorPage.confirmationModal, 5000)
        cy.get(CQLEditorPage.confirmationModal).should('contain.text', 'Discard Changes?')
        cy.get(Utilities.discardChangesContinue).click()

        //confirm "Details" pop up
        Utilities.waitForElementVisible(CQLEditorPage.detailsModal, 5000)
        cy.get(CQLEditorPage.detailsModal).should('contain.text', 'Details')

        //make an edit
        Utilities.waitForElementVisible(CQLLibraryPage.editSavedLibraryAlias, 5000)
        cy.get(CQLLibraryPage.editSavedLibraryAlias).clear()
        cy.get(CQLLibraryPage.editSavedLibraryAlias).type('CommonEdited')

        //choose apply edit
        Utilities.waitForElementVisible(CQLLibraryPage.applyEditsSavedLibraryBtn, 5000)
        Utilities.waitForElementEnabled(CQLLibraryPage.applyEditsSavedLibraryBtn, 5000)
        cy.get(CQLLibraryPage.applyEditsSavedLibraryBtn).click()
        cy.get(CQLEditorPage.toastMeasureMessage).should(
            'contain.text',
            'Library FHIRHelpers has been successfully edited in the CQL'
        )

        //Deletes the library include statement from the CQL
        MonacoEditor.assertRenderedTextDoesNotContain(EditMeasurePage.monacoCqlEditor, unsavedCqlMarker)
    })

    it('Qi Core: Edit Included Libraries functionality -- when changes to the CQL is saved', () => {
        //make a change and save changes
        cy.get(Header.mainMadiePageButton).click()

        MeasuresPage.actionCenter('edit')
        replaceCqlWithMarker(savedCqlComment)
        CQLEditorPage.saveMonacoCql()

        //Click on Includes tab
        CQLEditorPage.expandCQLBuilderPanel()
        cy.get(CQLEditorPage.includesTab).click()

        //Navigate to Saved Libraries tab
        cy.get(CQLEditorPage.savedLibrariesTab).should('be.visible')
        cy.get(CQLEditorPage.savedLibrariesTab).click()

        //click edit on the page
        cy.get(CQLEditorPage.editSavedLibrary).scrollIntoView()
        Utilities.waitForElementVisible(CQLEditorPage.editSavedLibrary, 5000)
        cy.get(CQLEditorPage.editSavedLibrary).click()

        //confirm "Details" pop up --
        Utilities.waitForElementVisible(CQLEditorPage.detailsModal, 5000)
        cy.get(CQLEditorPage.detailsModal).should('contain.text', 'Details')

        //make an edit
        Utilities.waitForElementVisible(CQLLibraryPage.editSavedLibraryAlias, 5000)
        cy.get(CQLLibraryPage.editSavedLibraryAlias).clear()
        cy.get(CQLLibraryPage.editSavedLibraryAlias).type('CommonEdited')

        //choose apply edit
        Utilities.waitForElementVisible(CQLLibraryPage.applyEditsSavedLibraryBtn, 5000)
        Utilities.waitForElementEnabled(CQLLibraryPage.applyEditsSavedLibraryBtn, 5000)
        cy.get(CQLLibraryPage.applyEditsSavedLibraryBtn).click()

        cy.get(CQLEditorPage.toastMeasureMessage).should(
            'contain.text',
            'Library FHIRHelpers has been successfully edited in the CQL'
        )

        //Deletes the library include statement from the CQL
        MonacoEditor.assertRenderedText(EditMeasurePage.monacoCqlEditor, savedCqlComment)
    })
})
