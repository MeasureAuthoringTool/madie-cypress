import { EditMeasurePage } from "./EditMeasurePage"
import { Utilities } from "./Utilities"
import { CQLLibraryPage } from "./CQLLibraryPage"
import { MonacoEditor } from "./MonacoEditor"

type MonacoSaveCqlOptions = {
    appendNewLine?: boolean
    appendText?: string
    collapseEditor?: boolean
    successTimeout?: number
    waitForDisabled?: boolean
}

export class CQLEditorPage {

    public static readonly mainCqlDocument = '.left-panel'
    public static readonly monacoEditor = '.monaco-editor'
    public static readonly monacoLineNumbers = '.monaco-editor .margin-view-overlays .line-numbers'
    public static readonly monacoRenderedTokens = '.monaco-editor .view-lines .view-line span'
    public static readonly howItWorksLink = '[data-testid="how-it-works-link"]'
    public static readonly howItWorksContent = '[data-testid="how-it-works-content"]'
    public static readonly howItWorksCloseButton = '[data-testid="how-it-works-close"]'

    //button to save CQL
    public static readonly saveCQLButton = '[data-testid="save-cql-btn"]'

    // discard changes
    public static readonly discardChanges = '[data-testid="reset-cql-btn"]'

    //message that appears for various alerts that occur at successful saving
    public static readonly saveAlertMessage = '[id="status-handler"]'

    public static readonly errorMsg = '[data-testid="generic-errors-text-list"]'
    public static readonly warningMsg = '[data-testid="generic-warnings-text-list"]'
    public static readonly minimizeButton = '[data-testid="minimize-button-0"]'
    public static readonly secondMinimizeButton = '[data-testid="minimize-button-1"]'
    public static readonly greenMessageBox = '.madie-alert.success'
    public static readonly orangeWarningBox = '[data-testid="generic-warning-text-header"]'

    public static readonly minimizedAlertsTab = '[data-testid="minimized-alert"]'

    //success save message without errors
    public static readonly successfulCQLSaveNoErrors = '.madie-alert'

    //UMLS Not Logged in Error
    public static readonly umlsMessage = '[data-testid="valueset-success"]'

    //Code Search page
    public static readonly codesTab = '[data-testid="codes-tab"]'
    public static readonly savedCodesTab = '[data-testid="savedCodes-tab"]'
    public static readonly savedCodesTable = '[data-testid="saved-codes-tbl"]'
    public static readonly codeSystemVersionDropdown = '[id="code-system-version-selector"]'
    public static readonly codeSystemVersionOption = '[data-value="version 1"]'
    public static readonly codeText = '[data-testid="code-text-input"]'
    public static readonly codeSystemOption = '[data-value="Code System 1"]'
    public static readonly codeSystemSearchBtn = '[data-testid="codes-search-btn"]'
    public static readonly codeSystemClearBtn = '[data-testid="clear-codes-btn"]'
    public static readonly codeSystemSearchResultsTbl = '[data-testid="codes-results-tbl"]'
    public static readonly codeSystemOptionListBox = '[id="code-system-selector-listbox"]'
    public static readonly toolTip = 'tr > :nth-child(1) > .MuiButtonBase-root'
    public static readonly toolTipMsg = '.MuiTooltip-tooltip'
    public static readonly clearCodeBtn = '[data-testid="clear-codes-btn"]'
    public static readonly editCodeBtn = '[data-testid="edit-code-0"]'
    public static readonly deleteCodeBtn = '[data-testid="delete-code-0"]'
    public static readonly applyCodeBtn = '[data-testid="apply-code-0"]'
    public static readonly removeCodeBtn = '[data-testid="remove-code-0"]'
    public static readonly selectDropdownBtn = '[data-testid="select-action-0_apply"]'
    public static readonly confirmationMsgRemoveDelete = '.dialog-warning-body'

    //Value Sets page / tab
    public static readonly valueSetsTab = '[data-testid="valueSets-tab"]'
    public static readonly valueSetsCategoryDD = '[data-testid="search-by-category-input"]'
    public static readonly valueSetSearchCategoryDropDOwn = '[data-testid="search-by-category-dropdown"]'
    public static readonly valueSetSearchCategoryListBox = '[id="search-by-category-listbox"]'
    public static readonly valueSetSearchOIDURLText = '[data-testid="url-text-input"]'
    public static readonly valueSetSearchDefinitionVersion = '[data-testid="version-text-input"]'
    public static readonly valueSetSearchSrchBtn = '[data-testid="valuesets-search-btn"]'
    public static readonly valueSetSearchResultsTbl = '[data-testid="value-sets-results-tbl"]'
    public static readonly valueSetSearchFilterSubTab = '[data-testid="terminology-section-Filter-sub-heading"]'
    public static readonly valueSetSearchFilterDropDown = '[data-testid="filter-by-category-dropdown"]'
    public static readonly valueSetSearchFilterListBox = '[id="filter-by-category-listbox"]'
    public static readonly valueSetSearchFilterInput = '[data-testid="status-text-input"]'
    public static readonly valueSetSearchFilterApplyBtn = '[data-testid="valuesets-filter-btn"]'
    public static readonly valueSetDetailsScreen = '.MuiPaper-rounded'
    public static readonly valueSetSuffixInput = '[data-testid="suffix-max-length-input"]'
    public static readonly applyValueSetSuffix = '[data-testid="apply-suffix-continue-button"]'
    public static readonly applyValueSet = '[data-testid="apply-valueset-0"]'
    public static readonly valueSetActionCentreBtn = '[data-testid="action-center-button-0"]'
    public static readonly viewValueSetDetails = '[data-testid="action-center-0_View"]'
    public static readonly editValueSet = '[data-testid="action-center-0_Edit"]'

    public static assertValueSetDetails(...expectedText: string[]): void {
        cy.get(CQLEditorPage.valueSetDetailsScreen).should(($details) => {
            const detailText = $details.text().replace(/\s+/g, ' ')

            expectedText.forEach((text) => expect(detailText).to.contain(text))
        })
    }

    //CQL Builder Sub tabs
    public static readonly expandCQLBuilder = '[data-testid="expanded-button"]'
    public static readonly collapseCQLBuilder = '[data-testid="collapsed-button"]'

    //Includes page
    public static readonly editLibraryAliasInput = '[data-testid="library-alias-input"]'
    public static readonly includesTab = '[data-testid="includes-tab"]'
    public static readonly librarySearchTextBox = '[data-testid="searchTerm-text-input"]'
    public static readonly librarySearchBtn = '[data-testid="search-btn"]'
    public static readonly librarySearchTable = '[data-testid="terminology-section-sub-header-content-Library Results"]'//'[data-testid="terminology-section-Library Results-sub-heading"]'
    public static readonly savedLibrariesTab = '[data-testid="saved-libraries-tab"]'
    public static readonly toastMeasureMessage = '[data-testid="measure-editor-toast"]'
    public static readonly savedLibrariesTable = '[data-testid="includes-panel"]'
    public static readonly deleteSavedLibrary = '[data-testid="DeleteOutlineIcon"]'
    public static readonly editSavedLibrary = '[data-testid="BorderColorOutlinedIcon"]'
    public static readonly libraryResultsTable = '[data-testid="library-results-table-body"]'
    public static readonly viewSavedLibrary = '[data-testid="view-button-0"]'
    public static readonly editSavedLibraryBtn = '[data-testid="edit-button-0"]'
    public static readonly aliasName = '[data-testid="library-alias-container"]'
    public static readonly versionNumber = '[data-testid="library-version-container"]'
    public static readonly versionDropdownBtn = '[data-testid="version-select"]'
    public static readonly versionNumberList = '#mui-9'
    public static readonly confirmationModal = '[data-testid="discard-dialog"]'
    public static readonly detailsModal = '#draggable-dialog-title'

    //Definitions page
    public static readonly definitionsTab = '[data-testid="definitions-tab"]'
    public static readonly definitionNameTextBox = '[data-testid="definition-name-text-input"]'
    public static readonly expressionEditorTypeDropdown = '[id="type-selector"]'
    public static readonly definitionOption = '[data-testid="Definitions-option"]'
    public static readonly expressionEditorNameDropdown = '[id="name-selector"]'
    public static readonly expressionEditorNameList = '#name-selector-listbox'
    public static readonly fluentFunctionOption = '[data-testid="Fluent Functions-option"]'
    public static readonly parametersOption = '[data-testid="Parameters-option"]'
    public static readonly expressionInsertBtn = '[data-testid="expression-insert-btn"]'
    public static readonly functionsOption = '[data-testid="Functions-option"]'
    public static readonly timingOption = '[data-testid="Timing-option"]'
    public static readonly preDefinedFunctionsOption = '[data-testid="Pre-Defined Functions-option"]'
    public static readonly savedDefinitionsTab = '[data-testid="saved-definitions-tab"]'
    public static readonly savedDefinitionsTable = '[data-testid="definitions-tbl"]'
    public static readonly editCQLDefinitions = '[data-testid="edit-button-0"]'
    public static readonly deleteCQLDefinitions = '[data-testid="delete-button-0"]'
    public static readonly saveDefinitionBtn = '[data-testid="definition-save-btn"]'
    public static readonly commentTextBox = '[data-testid="definition-comment-text"]'

    //Parameters page
    public static readonly parametersTab = '[data-testid="parameters-tab"]'
    public static readonly parameterEntryTab = '[data-testid="parameter-tab"]'
    public static readonly savedParametersTab = '[data-testid="saved-parameters-tab"]'
    public static readonly parameterNameTextBox = '[data-testid="parameter-name-input"]'
    public static readonly nameTextBoxErrors = '[data-testid="parameter-name-helper-text"]'
    public static readonly clearParametersExpressionButton = '[data-testid="clear-parameter-btn"]'
    public static readonly applyParametersExpressionButton = '[data-testid="apply-parameter-btn"]'
    public static readonly parameterExpressionEditor = '[data-testid="terminology-section-sub-header-content-Expression Editor"]'
    public static readonly parameterExpressionMonacoEditor = `${CQLEditorPage.parameterExpressionEditor} .monaco-editor`
    public static readonly editParameterNameTextBox = '[data-testid="parameter-name-text-input"]'
    public static readonly saveParameterBtn = '[data-testid="parameter-save-btn"]'
    public static readonly editSavedCQLParameters = '[data-testid="edit-button-0"]'
    public static readonly deleteSavedCQLParameters = '[data-testid="delete-button-0"]'

    public static readonly modalBody = '.MuiDialog-paper'
    public static readonly modalXButton = '[data-testid="close-button"]'
    public static readonly modalActionWarning = '.dialog-warning-action'
    public static readonly deleteCancelButton = '[data-testid="delete-dialog-cancel-button"]'
    public static readonly deleteContinueButton = '[data-testid="delete-dialog-continue-button"]'

    //Functions page
    public static readonly functionsTab = '[data-testid="functions-tab"]'
    public static readonly savedFunctionsTab = '[data-testid="saved-functions-tab"]'
    public static readonly functionNameTextbox = '[data-testid="function-name-text-input"]'
    public static readonly fluentFunctionCheckbox = '[data-testid="fluentFunction"]'
    public static readonly argumentNameTextbox = '[data-testid="argument-name-input"]'
    public static readonly argumentTypeDropdown = '[id="arg-type-selector"]'
    public static readonly argumentTypeString = '[data-testid="String-option"]'
    public static readonly addArgumentBtn = '[data-testid="function-argument-add-btn"]'
    public static readonly expressionEditorType = '[id="type-selector"]'
    public static readonly expressionEditorDefinitionOption = '[data-testid="Definitions-option"]'
    public static readonly expressionEditorNameDenominatorOption = '#name-selector-option-0'
    public static readonly expressionEditorInsertBtn = '[data-testid="expression-insert-btn"]'
    public static readonly applyFunctionBtn = '[data-testid="function-apply-btn"]'
    public static readonly editSavedFunctions = '[data-testid="edit-button-0"]'
    public static readonly deleteSavedFunctions = '[data-testid="delete-button-0"]'

    //click action on the tab to get to the CQL Editor
    public static clickCQLEditorTab(): void {

        cy.get(EditMeasurePage.cqlEditorTab).should('be.visible')
        cy.get(EditMeasurePage.cqlEditorTab)
            .invoke('removeAttr', 'target')
            .click()

    }

    public static openMonacoCqlEditor(timeout = 30000, requireRenderedCql = true): void {
        cy.get(EditMeasurePage.cqlEditorTab, { timeout })
            .should('not.have.attr', 'aria-disabled', 'true')
            .then(($tab) => {
                $tab[0].click()
            })

        const editor = cy.get(EditMeasurePage.monacoCqlEditor, { timeout }).should('be.visible')

        if (requireRenderedCql) {
            editor.should(($editor) => {
                expect($editor.text().trim(), 'rendered CQL').not.to.be.empty
            })
        }
    }

    public static validateSuccessfulCQLUpdate(library?: boolean): void {

        if (!library || library == null) {
            library = false
            Utilities.waitForElementDisabled(EditMeasurePage.cqlEditorSaveButton, 120000)

        } else {
            Utilities.waitForElementDisabled(CQLLibraryPage.updateCQLLibraryBtn, 120000)
        }

        cy.get(CQLEditorPage.successfulCQLSaveNoErrors).then($messages => {
            const validSubstrings = [
                'CQL updated successfully but the following issues were found',
                'CQL updated successfully',
                'CQL updated successfully but the following issues were foundLibrary statement was incorrect. MADiE has overwritten it.'
            ]
            const hasSaveConfirmation = [...$messages].some(message =>
                validSubstrings.some(substring => message.textContent?.trim().includes(substring))
            )

            expect(hasSaveConfirmation, 'CQL save confirmation alert').to.be.true
        })
    }

    public static collapseEditor(): void {
        cy.get(EditMeasurePage.cqlEditorExpandCollapseBtn).click()
    }

    public static replaceMonacoCqlDocument(cql: string): void {
        MonacoEditor.replaceDocumentAfterNativeClear(EditMeasurePage.monacoCqlEditor, cql)
    }

    public static clearMonacoCqlDocument(): void {
        MonacoEditor.clearDocument(EditMeasurePage.monacoCqlEditor)
    }

    public static replaceMonacoCqlDocumentFromFile(filePath: string): void {
        cy.readFile(filePath).then((contents) => {
            MonacoEditor.replaceDocumentAfterNativeClear(EditMeasurePage.monacoCqlEditor, contents)
        })
    }

    public static saveMonacoCql(options: MonacoSaveCqlOptions = {}): void {
        const {
            appendNewLine = true,
            appendText,
            collapseEditor = false,
            successTimeout = 50000,
            waitForDisabled = false
        } = options

        cy.get('body').then(($body) => {
            if (!$body.find(EditMeasurePage.monacoCqlEditor).filter(':visible').length) {
                CQLEditorPage.openMonacoCqlEditor()
            }
        })

        if (appendText !== undefined) {
            MonacoEditor.appendDocumentText(EditMeasurePage.monacoCqlEditor, appendText)
            // CDP insertion preserves CQL characters that realType cannot enter, but Monaco
            // only enables Save after a native editing event updates its dirty state.
            MonacoEditor.append(EditMeasurePage.monacoCqlEditor, '')
        } else if (appendNewLine) {
            MonacoEditor.append(EditMeasurePage.monacoCqlEditor, '')
        }

        cy.intercept('PUT', /\/api\/measures\/[^/?]+(?:\?.*)?$/).as('saveMeasureCql')
        cy.get(EditMeasurePage.cqlEditorSaveButton).should('be.enabled').click()
        cy.wait('@saveMeasureCql', { timeout: successTimeout }).its('response.statusCode').should('eq', 200)
        Utilities.waitForElementVisible(CQLEditorPage.successfulCQLSaveNoErrors, successTimeout)
        cy.get(CQLEditorPage.successfulCQLSaveNoErrors).should('be.visible')

        if (waitForDisabled) {
            Utilities.waitForElementDisabled(EditMeasurePage.cqlEditorSaveButton, 60000)
        }

        if (collapseEditor) {
            CQLEditorPage.collapseEditor()
        }
    }

    /**
     * Submits a full-document Monaco replacement when the scenario asserts
     * validation errors rather than a successful CQL save.
     */
    public static submitMonacoCqlForValidation(): void {
        MonacoEditor.append(EditMeasurePage.monacoCqlEditor, '')
        cy.get(EditMeasurePage.cqlEditorSaveButton).should('be.enabled').click()
    }

    public static applyParameter(parameterName: string, parameterType: string): void {
        cy.get(CQLEditorPage.applyParametersExpressionButton).should('be.enabled').click()
        const parameterDeclaration = `parameter "${parameterName}"`
        MonacoEditor.assertRenderedText(EditMeasurePage.monacoCqlEditor, parameterDeclaration)
        MonacoEditor.appendToLineContaining(EditMeasurePage.monacoCqlEditor, parameterDeclaration, ` ${parameterType}`)
        MonacoEditor.assertRenderedText(EditMeasurePage.monacoCqlEditor, `${parameterDeclaration} ${parameterType}`)
    }

    public static minimizeAlerts(hiddenAlertSelector: string): void {
        cy.get(CQLEditorPage.minimizeButton).click()
        cy.get(hiddenAlertSelector).should('not.exist')
        cy.get(CQLEditorPage.minimizedAlertsTab).should('be.visible')
    }

    public static reopenMinimizedAlerts(options: {
        visibleAlertSelector?: string
        hiddenAlertSelector?: string
    } = {}): void {
        cy.get(CQLEditorPage.minimizedAlertsTab).click()

        if (options.visibleAlertSelector) {
            cy.get(options.visibleAlertSelector).should('be.visible')
        }

        if (options.hiddenAlertSelector) {
            cy.get(options.hiddenAlertSelector).should('not.exist')
        }

        cy.get(CQLEditorPage.minimizedAlertsTab).should('not.exist')
    }

    public static applyDefinition(): void {

        cy.get('[data-testid="definition-apply-btn"]').click()
        cy.get('[data-testid="measure-editor-toast"]').should('be.visible')
        cy.get('[data-testid="measure-editor-toast"]').should('contain.text', 'successfully added to the CQL')

    }

    // Clicking expand can trigger a URL navigation that collapses the panel.
    // This helper clicks expand, waits for the page to stabilise, and retries
    // up to several times until the definitions tab is finally visible.
    // Note: jQuery :visible does not detect CSS clipping (overflow:hidden),
    // so we check for the collapse button as the reliable "panel is open" signal.
    public static expandCQLBuilderPanel(): void {
        const maxRetries = 5

        // The builder tabs render only after the CQL Editor tab is active.
        // This is idempotent when the editor is already selected.
        CQLEditorPage.openMonacoCqlEditor()

        const attemptExpand = (attempt: number): void => {
            cy.document().its('readyState').should('eq', 'complete')
            cy.get('body').then(($body) => {
                // The collapse button is only rendered when the panel is truly open
                const panelOpen = $body.find(CQLEditorPage.collapseCQLBuilder).length > 0
                    && $body.find(CQLEditorPage.collapseCQLBuilder).is(':visible')

                if (panelOpen) {
                    cy.log('CQL Builder panel already expanded')
                    return
                }
                // If the expand button is present, click it
                if ($body.find(CQLEditorPage.expandCQLBuilder).length > 0) {
                    cy.log(`Expanding CQL Builder panel (attempt ${attempt + 1}/${maxRetries})`)
                    cy.get(CQLEditorPage.expandCQLBuilder).should('be.visible').scrollIntoView().click()
                    cy.document().its('readyState').should('eq', 'complete')

                    if (attempt + 1 < maxRetries) {
                        attemptExpand(attempt + 1)
                    }
                } else {
                    cy.log(`Neither expand nor collapse button found (attempt ${attempt + 1}/${maxRetries}), retrying...`)

                    if (attempt + 1 < maxRetries) {
                        attemptExpand(attempt + 1)
                    }
                }
            })
        }

        attemptExpand(0)
        // Final assertion: use exist + scrollIntoView to avoid overflow:hidden failures
        cy.get(CQLEditorPage.definitionsTab, { timeout: 50000 }).should('exist').scrollIntoView().should('be.visible')
    }

}
