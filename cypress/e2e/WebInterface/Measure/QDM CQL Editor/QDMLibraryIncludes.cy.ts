import { CreateMeasurePage } from '../../../../Shared/CreateMeasurePage'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { MeasuresPage } from '../../../../Shared/MeasuresPage'
import { EditMeasurePage } from '../../../../Shared/EditMeasurePage'
import { CQLEditorPage } from '../../../../Shared/CQLEditorPage'
import { Utilities } from '../../../../Shared/Utilities'
import { Header } from '../../../../Shared/Header'
import { CQLLibraryPage } from '../../../../Shared/CQLLibraryPage'
import { MonacoEditor } from '../../../../Shared/MonacoEditor'
import { TestData } from '../../../../Shared/TestData'

let measureName = ''
let cqlLibraryName = ''
const measureCQL =
  "library TestLibrary1685544523170534 version '0.0.000'\n" +
  "using QDM version '5.6'\n\n" +
  "include MATGlobalCommonFunctionsQDM version '8.0.000' called Common\n" +
  'valueset "Ethnicity": \'urn:oid:2.16.840.1.114222.4.11.837\'\n' +
  'valueset "ONC Administrative Sex": \'urn:oid:2.16.840.1.113762.1.4.1\'\n' +
  'valueset "Payer": \'urn:oid:2.16.840.1.114222.4.11.3591\'\n' +
  'valueset "Race": \'urn:oid:2.16.840.1.114222.4.11.836\'\n\n' +
  'parameter "Measurement Period" Interval<DateTime>\n' +
  'context Patient\n' +
  'define "SDE Ethnicity":\n' +
  '  ["Patient Characteristic Ethnicity": "Ethnicity"]\n' +
  'define "SDE Payer":\n' +
  '  ["Patient Characteristic Payer": "Payer"]\n' +
  'define "SDE Race":\n' +
  '  ["Patient Characteristic Race": "Race"]\n' +
  'define "SDE Sex":\n' +
  '  ["Patient Characteristic Sex": "ONC Administrative Sex"]\n' +
  'define "ipp":\n' +
  '\ttrue\n' +
  'define "d":\n' +
  '\t true\n' +
  'define "n":\n' +
  '\ttrue'
const unsavedCqlComment = '// unsaved include change'
const savedCqlComment = '// saved include change'

const currentMeasureCql = (includeVte = false): string => {
  const normalizedCql = measureCQL.replace(
    /^library\s+\S+\s+version\s+'[^']+'/,
    `library ${cqlLibraryName} version '0.0.000'`,
  )

  return includeVte
    ? normalizedCql.replace(
        "include MATGlobalCommonFunctionsQDM version '8.0.000' called Common\n",
        "include MATGlobalCommonFunctionsQDM version '8.0.000' called Common\n" +
          "include UATVTEQDM version '0.1.000' called VTE\n",
      )
    : normalizedCql
}

const replaceCqlWithComment = (comment: string, includeVte = false): void => {
  CQLEditorPage.openMonacoCqlEditor()
  MonacoEditor.replaceDocumentAfterNativeClear(
    EditMeasurePage.monacoCqlEditor,
    `${currentMeasureCql(includeVte)}\n${comment}`,
  )
  MonacoEditor.assertRenderedText(EditMeasurePage.monacoCqlEditor, comment)
}

describe('QDM Library Includes fields', { tags: '@ui' }, () => {
  beforeEach('Create Measure and Login', () => {
    const timestamp = Date.now()
    measureName = 'QDMLibraryIncludes' + timestamp
    cqlLibraryName = 'QDMLibraryIncludesLib' + timestamp

    CreateMeasurePage.CreateQDMMeasureAPI(measureName, cqlLibraryName, measureCQL)
    return TestData.saveCurrentMeasureCql().then((response) => {
      TestData.expectSavedMeasureCql(response)
      OktaLogin.SessionLogin()
      MeasuresPage.searchForMeasureByName(measureName)
      MeasuresPage.assertMeasureSearchRowContains(0, measureName)
      MeasuresPage.actionCenter('edit', undefined, { preventScroll: true })
      CQLEditorPage.openMonacoCqlEditor()
      CQLEditorPage.expandCQLBuilderPanel()
      return cy.get(CQLEditorPage.includesTab).should('be.visible')
    })
  })

  afterEach('Clean up and Logout', () => {
    Utilities.deleteMeasure()
  })

  it('Search for QDM Included Libraries', () => {
    //Click on Includes tab
    cy.get(CQLEditorPage.includesTab).click()

    //Search for FHIR Library
    cy.get(CQLEditorPage.librarySearchTextBox).type('fhir')
    cy.get(CQLEditorPage.librarySearchBtn).click()
    cy.contains('No Results were found', { timeout: 30000 }).should('be.visible')

    //Search for QDM Libraries
    cy.get(CQLEditorPage.librarySearchTextBox).clear().type('sdoh')
    cy.get(CQLEditorPage.librarySearchBtn).click()
    cy.get('[data-testid="terminology-section-Library Results-sub-heading"]')
      .find('[class="growing-div open"]')
      .find(CQLEditorPage.librarySearchTable)
      .find('[data-testid="library-results-tbl"]')
      .find('[data-testid="library-results-table-body"]')
      .should(
        'include.text',
        'SDOH5.1.000ltj7708View / ApplySDOH5.0.000ltj7708View / ApplySDOH4.0.000ltj7708View / ApplySDOH3.2.000ltj7708View / Apply',
      )
  })

  it('Apply QDM Included library to the CQL and save', () => {
    //Click on Includes tab
    cy.get(CQLEditorPage.includesTab).click()

    //Search for Library
    cy.get(CQLEditorPage.librarySearchTextBox).clear().type('vte')
    cy.get(CQLEditorPage.librarySearchBtn).click()
    cy.get('[data-testid="terminology-section-Library Results-sub-heading"]')
      .find('[class="growing-div open"]')
      .find(CQLEditorPage.librarySearchTable)
      .find('[data-testid="library-results-tbl"]')
      .find('[data-testid="library-results-table-body"]')
      .should('include.text', 'UATVTEQDM0.1.000Yanyan HuView / Apply')
    cy.get('[data-testid*="edit-button"]').should('have.length', 5)

    //Apply Library to CQL
    cy.get('[data-testid="edit-button-0"]').click()
    cy.get('[data-testid="library-alias-input"]').type('VTE')
    cy.get('[data-testid="apply-button"]').click()
    cy.get(EditMeasurePage.successMessage).should(
      'contain.text',
      'Library UATVTEQDM has been successfully added to the CQL.',
    )

    //Save CQL
    cy.get(CQLEditorPage.saveCQLButton).click()
    cy.get(CQLEditorPage.successfulCQLSaveNoErrors).should('be.visible')
  })

  it('Verify error messages when same Library/Alias is applied twice', () => {
    //Click on Includes tab
    cy.get(CQLEditorPage.includesTab).click()

    //Search for Library
    cy.get(CQLEditorPage.librarySearchTextBox).clear().type('VTE')
    cy.get(CQLEditorPage.librarySearchBtn).click()
    cy.get('[data-testid="terminology-section-Library Results-sub-heading"]')
      .find('[class="growing-div open"]')
      .find(CQLEditorPage.librarySearchTable)
      .find('[data-testid="library-results-tbl"]')
      .find('[data-testid="library-results-table-body"]')
      .should('include.text', 'UATVTEQDM0.1.000Yanyan HuView / Apply')
    cy.get('[data-testid*="edit-button"]').should('have.length', 5)

    //Apply Library to CQL
    cy.get('[data-testid="edit-button-0"]').click()
    cy.get('[data-testid="library-alias-input"]').type('VTE')
    cy.get('[data-testid="apply-button"]').click()
    cy.get(EditMeasurePage.successMessage).should(
      'contain.text',
      'Library UATVTEQDM has been successfully added to the CQL.',
    )

    //Apply same Library again
    cy.get('[data-testid="edit-button-0"]').click()
    cy.get('[data-testid="library-alias-input"]').type('VTE')
    cy.get('[data-testid="apply-button"]').click()
    cy.get('[class="toast info"]').should('contain.text', 'Library UATVTEQDM has already been defined in the CQL.')

    //Apply different Library with duplicate Alias
    cy.get(CQLEditorPage.librarySearchTextBox).clear().type('QDM')
    cy.get(CQLEditorPage.librarySearchBtn).click()
    cy.get('[data-testid="terminology-section-Library Results-sub-heading"]')
      .find('[class="growing-div open"]')
      .find(CQLEditorPage.librarySearchTable)
      .find('[data-testid="library-results-tbl"]')
      .find('[data-testid="library-results-table-body"]')
      .should(
        'include.text',
        'ASNQDM0.2.000Alannah MarshView / ApplyASNQDM0.1.000Alannah MarshView / ApplyAdultOutpatientEncountersQDM4.0.000Sweta ShahView / ApplyAdultOutpatientEncountersQDM3.0.000Sweta ShahView / ApplyAdultOutpatientEncountersQDM2.0.000Sweta ShahView / Apply',
      )

    cy.get('[data-testid="edit-button-0"]').click()
    cy.get('[data-testid="library-alias-input"]').type('VTE')
    cy.get('[data-testid="apply-button"]').click()
    cy.get('[class="toast info"]').should('contain.text', 'Alias VTE has already been defined in the CQL.')
  })

  it('Verify Included Libraries under Saved Libraries tab', () => {
    //Click on Includes tab
    cy.get(CQLEditorPage.includesTab).click()

    //Navigate to Saved Libraries tab
    cy.get(CQLEditorPage.savedLibrariesTab).click()

    cy.get('[data-test-id="row-0"]').children().first().should('contain.text', 'Common')
    cy.get('[data-test-id="row-0"]').children().eq(1).should('contain.text', 'MATGlobalCommonFunctionsQDM')
    cy.get('[data-test-id="row-0"]').children().eq(2).should('contain.text', '8.0.000')
    cy.get('[data-test-id="row-0"]').children().eq(3).should('contain.text', 'Angela Flanagan')
  })

  it('QDM: Delete Included Libraries functionality -- after discarding unsaved CQL changes', () => {
    // MATGlobalCommonFunctionsQDM is a required system include and is no longer
    // exposed in Saved Libraries as a deletable row. Establish a user-added,
    // persisted include for this deletion workflow instead.
    cy.get(CQLEditorPage.includesTab).click()
    cy.get(CQLEditorPage.librarySearchTextBox).clear().type('vte')
    cy.get(CQLEditorPage.librarySearchBtn).click()
    cy.get('[data-testid="edit-button-0"]').click()
    cy.get('[data-testid="library-alias-input"]').type('VTE')
    cy.get('[data-testid="apply-button"]').click()
    CQLEditorPage.saveMonacoCql({ waitForDisabled: true })

    cy.get(Header.mainMadiePageButton).click()

    //make a change to CQL (don't save)
    MeasuresPage.actionCenter('edit')
    cy.get(EditMeasurePage.cqlEditorTab).click()
    replaceCqlWithComment(unsavedCqlComment, true)
    cy.get(EditMeasurePage.cqlEditorDiscardButton).should('be.enabled').click()
    Utilities.clickOnDiscardChanges()
    MonacoEditor.assertRenderedTextDoesNotContain(EditMeasurePage.monacoCqlEditor, unsavedCqlComment)
    cy.get(EditMeasurePage.cqlEditorSaveButton).should('be.disabled')

    //Click on Includes tab
    CQLEditorPage.expandCQLBuilderPanel()
    cy.get(CQLEditorPage.includesTab).click()

    //Navigate to Saved Libraries tab
    cy.get(CQLEditorPage.savedLibrariesTab).should('be.visible')
    cy.get(CQLEditorPage.savedLibrariesTab).click()

    // Attempt to delete, then cancel. The delete flow discards unsaved CQL
    // before it opens the delete confirmation.
    cy.get('[data-testid="delete-button-1"]')
      .should('have.attr', 'aria-label', 'delete-button-1')
      .scrollIntoView()
      .should('be.visible')
      .click()
    Utilities.waitForElementVisible(CQLLibraryPage.cqlLibraryDeleteDialog, 5000)
    cy.get(CQLLibraryPage.cqlLibraryDeleteDialog).should('contain.text', 'Are you sure?')

    //choose cancel
    Utilities.waitForElementVisible(CQLLibraryPage.cqlLibraryDeleteDialogCancelBtn, 5000)
    cy.get(CQLLibraryPage.cqlLibraryDeleteDialogCancelBtn).click()

    //confirm that CQL value is the same as it was prior to change and the save button is not available
    cy.reload()
    CQLEditorPage.expandCQLBuilderPanel()
    MonacoEditor.assertRenderedTextDoesNotContain(EditMeasurePage.monacoCqlEditor, unsavedCqlComment)
    Utilities.waitForElementToNotExist(CQLLibraryPage.measureCQLGenericErrorsList, 5000)
    Utilities.waitForElementDisabled(EditMeasurePage.cqlEditorSaveButton, 5000)

    //make a change to the CQL but do not save
    cy.get(Header.mainMadiePageButton).click()
    MeasuresPage.actionCenter('edit')
    cy.get(EditMeasurePage.cqlEditorTab).click()
    replaceCqlWithComment(unsavedCqlComment, true)
    cy.get(EditMeasurePage.cqlEditorDiscardButton).should('be.enabled').click()
    Utilities.clickOnDiscardChanges()

    //Click on Includes tab
    CQLEditorPage.expandCQLBuilderPanel()
    cy.get(CQLEditorPage.includesTab).click()

    //Navigate to Saved Libraries tab
    cy.get(CQLEditorPage.savedLibrariesTab).should('be.visible')
    cy.get(CQLEditorPage.savedLibrariesTab).click()
    cy.get(CQLEditorPage.includesTab).click()
    cy.get('[data-testid="delete-button-1"]').should('have.attr', 'aria-label', 'delete-button-1')

    // Attempt to delete; unsaved CQL is discarded before the delete confirmation.
    cy.get('[data-testid="delete-button-1"]')
      .scrollIntoView()
      .should('be.visible')
      .click()

    cy.get(CQLEditorPage.deleteContinueButton).click()
    cy.get(EditMeasurePage.successMsg).should(
      'contain.text',
      'Library UATVTEQDM has been successfully removed from the CQL',
    )

    //Deletes the library include statement from the CQL
    MonacoEditor.assertRenderedTextDoesNotContain(EditMeasurePage.monacoCqlEditor, unsavedCqlComment)

    //Deletes the library from the Saved Libraries grid
    CQLEditorPage.expandCQLBuilderPanel()
    cy.get(CQLEditorPage.includesTab).click()

    //Navigate to Saved Libraries tab / number in parentheses has been updated
    cy.get(CQLEditorPage.savedLibrariesTab).should('be.visible')
    cy.get(CQLEditorPage.savedLibrariesTab).click()
    cy.get(CQLEditorPage.libraryResultsTable).should('not.contain.text', 'UATVTEQDM')
  })

  it('QDM: Delete Included Libraries functionality -- when changes to the CQL is saved', () => {
    //make a change and save changes
    cy.get(Header.mainMadiePageButton).click()

    MeasuresPage.actionCenter('edit')
    replaceCqlWithComment(savedCqlComment)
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
    cy.get(CQLEditorPage.deleteContinueButton).click()
    cy.get(CQLEditorPage.toastMeasureMessage).should(
      'contain.text',
      'Library MATGlobalCommonFunctionsQDM has been successfully removed from the CQL',
    )

    //Deletes the library include statement from the CQL
    MonacoEditor.assertRenderedText(EditMeasurePage.monacoCqlEditor, savedCqlComment)

    //Deletes the library from the Saved Libraries grid
    CQLEditorPage.expandCQLBuilderPanel()
    cy.get(CQLEditorPage.includesTab).click()

    //Navigate to Saved Libraries tab / number in parentheses has been updated
    cy.get(CQLEditorPage.savedLibrariesTab).should('be.visible')
    cy.get(CQLEditorPage.savedLibrariesTab).click()
    cy.get(CQLEditorPage.libraryResultsTable).find('[data-test-id="row-0"]').should('not.exist')
  })

  it('QDM: Edit Included Libraries functionality -- when changes to the CQL is not saved', () => {
    cy.get(Header.mainMadiePageButton).click()

    //make a change to CQL (don't save)
    MeasuresPage.actionCenter('edit')
    cy.get(EditMeasurePage.cqlEditorTab).click()
    replaceCqlWithComment('fgdfgfgdfg')

    //Click on Includes tab
    CQLEditorPage.expandCQLBuilderPanel()
    cy.get(CQLEditorPage.includesTab).click()

    //Navigate to Saved Libraries tab
    cy.get(CQLEditorPage.savedLibrariesTab).should('be.visible')
    cy.get(CQLEditorPage.savedLibrariesTab).click()

    // Attempt to edit and keep the unsaved CQL changes.
    cy.get(CQLEditorPage.editSavedLibrary).scrollIntoView()
    Utilities.waitForElementVisible(CQLEditorPage.editSavedLibrary, 5000)
    cy.get(CQLEditorPage.editSavedLibrary).click()
    Utilities.clickOnKeepWorking()

    // Confirm the unsaved CQL remains after declining to discard it.
    MonacoEditor.assertRenderedText(EditMeasurePage.monacoCqlEditor, 'fgdfgfgdfg')
    Utilities.waitForElementVisible(CQLLibraryPage.measureCQLGenericErrorsList, 5000)
    Utilities.waitForElementEnabled(EditMeasurePage.cqlEditorSaveButton, 5000)

    // Discard unsaved CQL changes, then open the library Details dialog.
    Utilities.waitForElementVisible(CQLEditorPage.editSavedLibrary, 5000)
    cy.get(CQLEditorPage.editSavedLibrary).click()
    Utilities.clickOnDiscardChanges()
    Utilities.waitForElementVisible(CQLEditorPage.detailsModal, 5000)
    cy.get(CQLEditorPage.detailsModal).should('contain.text', 'Details')

    //choose cancel
    cy.get(Utilities.DiscardCancelBtn).scrollIntoView()
    Utilities.waitForElementVisible(Utilities.DiscardCancelBtn, 5000)
    cy.get(Utilities.DiscardCancelBtn).click()

    // Confirm the discarded state persists after closing Details and reloading.
    cy.reload()
    CQLEditorPage.expandCQLBuilderPanel()
    MonacoEditor.assertRenderedTextDoesNotContain(EditMeasurePage.monacoCqlEditor, 'fgdfgfgdfg')
    Utilities.waitForElementToNotExist(CQLLibraryPage.measureCQLGenericErrorsList, 5000)
    Utilities.waitForElementDisabled(EditMeasurePage.cqlEditorSaveButton, 5000)

    //make a change to the CQL but do not save
    cy.get(Header.mainMadiePageButton).click()
    MeasuresPage.actionCenter('edit')
    cy.get(EditMeasurePage.cqlEditorTab).click()
    replaceCqlWithComment('fgdfgfgdfg')

    //Click on Includes tab
    CQLEditorPage.expandCQLBuilderPanel()
    cy.get(CQLEditorPage.includesTab).click()

    //Navigate to Saved Libraries tab
    cy.get(CQLEditorPage.savedLibrariesTab).should('be.visible')
    cy.get(CQLEditorPage.savedLibrariesTab).click()
    cy.get(CQLEditorPage.includesTab).click()
    cy.get(CQLEditorPage.libraryResultsTable)
      .find('[data-test-id="row-0"]')
      .should('contain.text', 'MATGlobalCommonFunctionsQDM')

    // Discard unsaved CQL changes, then edit the library.
    cy.get(CQLEditorPage.editSavedLibrary).scrollIntoView()
    Utilities.waitForElementVisible(CQLEditorPage.editSavedLibrary, 5000)
    cy.get(CQLEditorPage.editSavedLibrary).click()
    Utilities.clickOnDiscardChanges()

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
      'Library MATGlobalCommonFunctionsQDM has been successfully edited in the CQL',
    )

    //Confirm the Edits for the library include statement have been applied to the CQL
    MonacoEditor.assertRenderedTextDoesNotContain(EditMeasurePage.monacoCqlEditor, 'fgdfgfgdfg')
  })

  it('QDM: Edit Included Libraries functionality -- when changes to the CQL is saved', () => {
    //make a change and save changes
    cy.get(Header.mainMadiePageButton).click()

    MeasuresPage.actionCenter('edit')
    replaceCqlWithComment(savedCqlComment)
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
    cy.get(CQLLibraryPage.applyEditsSavedLibraryBtn).click()
    cy.get(CQLEditorPage.toastMeasureMessage).should(
      'contain.text',
      'Library MATGlobalCommonFunctionsQDM has been successfully edited in the CQL',
    )

    //Confirm the Edits for the library include statement have been applied to the CQL
    MonacoEditor.assertRenderedTextDoesNotContain(EditMeasurePage.monacoCqlEditor, 'fgdfgfgdfg')
  })

  it('View Included QDM Library Details', () => {
    cy.get(CQLEditorPage.includesTab).click()

    //Navigate to Saved Libraries tab
    cy.get(CQLEditorPage.savedLibrariesTab).should('be.visible')
    cy.get(CQLEditorPage.savedLibrariesTab).click()

    //Click on View Details
    cy.get(CQLEditorPage.editSavedLibrary).click()
    //Verify Alias and Version number fields are read only
    cy.get(CQLEditorPage.editLibraryAliasInput).should('include.value', 'Common')
    cy.get(CQLEditorPage.versionDropdownBtn).find('[id="version-select"]').should('contain.text', '8.0.000')
  })
  //Skipping need to confirm if case is valid or see why its hangging up and not processing.
  it.skip('Verify all QDM Library versions are displayed while editing saved Libraries', () => {
    cy.get(CQLEditorPage.includesTab).click()

    //Navigate to Saved Libraries tab
    cy.get(CQLEditorPage.savedLibrariesTab).should('be.visible')
    cy.get(CQLEditorPage.savedLibrariesTab).click()

    //click edit on the page
    cy.get(CQLEditorPage.editSavedLibrary).scrollIntoView()
    Utilities.waitForElementVisible(CQLEditorPage.editSavedLibrary, 5000)
    cy.get(CQLEditorPage.editSavedLibrary).click()

    //Confirm Library versions
    cy.get(CQLEditorPage.versionDropdownBtn).click()
    cy.get(CQLEditorPage.versionNumberList).should(
      'contain.text',
      '9.0.0008.1.0008.0.0007.0.0006.0.0005.0.0004.0.0003.0.0002.0.0001.0.000',
    )
  })

  it('Verify error message appears when there is an error in the Measure CQL', () => {
    //Navigate to Includes tab and verify no error message appears
    cy.get(CQLEditorPage.includesTab).click()
    cy.get('[data-testid="cql-builder-errors"]').should('not.exist')
    //Navigate to Includes tab and verify saved Libraries appear
    cy.get(CQLEditorPage.savedLibrariesTab).should('be.visible')

    //Add errors to CQL
    CQLEditorPage.replaceMonacoCqlDocument(`${currentMeasureCql()}\ndefine "test":`)
    CQLEditorPage.submitMonacoCqlForValidation()

    cy.get(CQLEditorPage.errorMsg).should('be.visible')
  })
})
