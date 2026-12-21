import { MeasureActionOptions, MeasuresPage } from './MeasuresPage'
import { Utilities } from './Utilities'
import { TestCasesPage } from './TestCasesPage'
import { step } from '../utils/step'

export enum EditMeasureActions {
    export = 'export',
    delete = 'delete',
    version = 'version',
    draft = 'draft',
    viewHR = 'viewHR',
    share = 'share',
    transfer = 'transfer',
    viewHistory = 'viewHistory'
}

export type MeasureLockedModalCloseMethod = 'x' | 'button'
export type MeasureDetailsMode = 'edit' | 'view'

export class EditMeasurePage {
    //dirty modal
    public static readonly dirtCheckModal =
        '[class="MuiDialog-paper MuiDialog-paperScrollPaper MuiDialog-paperWidthSm MuiDialog-paperFullWidth css-aa4ov7 react-draggable"]'

    //Edit Measure tab menu
    public static readonly readOnlyMPStartDt = '[id="measurement-period-start"]'
    public static readonly readOnlyMPEndDt = '[id="measurement-period-end"]'
    public static readonly readOnlySteward = '[id="steward"]'
    public static readonly readOnlyDevelopers = '[id="developers"]'
    public static readonly measureDetailsTab = '[data-testid=measure-details-tab]'
    public static readonly cqlEditorTab = '[data-testid=cql-editor-tab]'
    public static readonly measureGroupsTab = '[data-testid=groups-tab]'

    public static openPopulationCriteriaTab(readySelector?: string): void {
        cy.get(this.measureGroupsTab, { timeout: 30000 })
            .should('not.have.attr', 'aria-disabled', 'true')
            .then(($tab) => {
                $tab[0].click()
            })

        if (readySelector) {
            cy.get(readySelector, { timeout: 50000 }).should('exist')
        }
    }

    public static assertDeleteMeasureConfirmation(measureName: string): void {
        cy.get(this.deleteMeasureConfirmationMsg)
            .should('contain.text', measureName)
            .and(
                'contain.text',
                'Are you sure you want to delete draft of ' + measureName + 'This action cannot be undone.'
            )
    }
    public static readonly testCasesTab = '[data-testid="patients-tab"]'
    public static readonly editMeasureButtonActionBtn = '[data-testid="action-center-actual-icon"]'
    public static readonly reviewAndHistoryActionCenterButton = '[data-testid="action-center-button"]'
    public static readonly editMeasureDeleteActionBtn = '[data-testid="DeleteOutlinedIcon"]'
    public static readonly deleteMeasureBtn = '[data-testid="DeleteMeasure"]'
    public static readonly editMeasureVersionActionBtn = '[data-testid="VersionMeasure"]'
    public static readonly editMeasureDraftActionBtn = '[data-testid="DraftMeasure"]'
    public static readonly editMeasureExportActionBtn = '[data-testid="export-action-btn"]'
    public static readonly viewHRActionBtn = '[data-testid="ViewHumanReadable"]'
    public static readonly shareMeasureActionBtn = '[data-testid="share-action-btn"]'
    public static readonly transferMeasureActionBtn = '[data-testid="transfer-action-btn"]'
    public static readonly viewHistoryActionBtn = '[data-testid="ViewHistory"]'
    public static readonly reviewMeasureActionBtn = '[data-testid="ReviewMeasure"]'
    public static readonly reviewStatus = '[data-testid="measure-review-status"]'
    public static readonly editPageVersionDraftMsg = '[data-testid="edit-measure-information-success-text"]'
    public static readonly humanReadablePopup = '#draggable-dialog-title'
    public static readonly humanReadableEcqmTitle = '.ecqm-title'
    public static readonly humanReadableModal = '#view-hr-modal'
    public static readonly humanReadableExecutableOption = '[data-testid="executable-export-option"]'
    public static readonly humanReadablePublishableOption = '[data-testid="publishable-export-option"]'
    public static readonly humanReadableExportButton = '[data-testid="human-readable-export-button"]'
    public static readonly measureLockedModalMessage = '[data-testid="measure-locked-modal-message"]'
    public static readonly measureLockedModalCloseButton = '[data-testid="measure-locked-modal-close-button"]'
    public static readonly measureLockedModalCloseIcon = '[data-testid="close-button"]'

    public static assertHumanReadableExportOptions(): void {
        cy.get(this.humanReadableModal).should('be.visible')
        cy.get(this.humanReadableExecutableOption)
            .should('contain.text', 'Executable Export')
            .and(
                'contain.text',
                'An executable export bundles all measure and library resources necessary for an external system to execute the measure as intended'
            )
            .find('input[type="radio"]')
            .should('not.be.checked')
        cy.get(this.humanReadablePublishableOption)
            .should('contain.text', 'Publishable Export')
            .and(
                'contain.text',
                'A publishable export provides a clean export of the measure designed for publication and distribution'
            )
            .find('input[type="radio"]')
            .should('not.be.checked')
        cy.get(this.humanReadableExportButton).should('be.disabled').and('have.text', 'Export')
    }

    public static selectHumanReadableExportOption(exportForPublish = false): void {
        const selectedOption = exportForPublish
            ? this.humanReadablePublishableOption
            : this.humanReadableExecutableOption
        const deselectedOption = exportForPublish
            ? this.humanReadableExecutableOption
            : this.humanReadablePublishableOption

        cy.get(selectedOption).should('be.visible').click()
        cy.get(selectedOption).find('input[type="radio"]').should('be.checked')
        cy.get(deselectedOption).find('input[type="radio"]').should('not.be.checked')
        cy.get(this.humanReadableExportButton).should('be.enabled').and('have.text', 'Export')
    }

    //Associate QDM and QI Core measures:
    public static readonly associateCmsIdDialog = '[data-testid="associate-cms-id-dialog-tbl"]'
    public static readonly sureDialog =
        '[class="MuiDialog-paper MuiDialog-paperScrollPaper MuiDialog-paperWidthSm MuiDialog-paperFullWidth css-3nccws react-draggable"]'
    public static readonly sureDialogCancelBtn =
        '[data-testid="associate-cms-identifier-confirmation-dialog-cancel-button"]'
    public static readonly sureDialogContinueBtn =
        '[data-testid="associate-cms-identifier-confirmation-dialog-continue-button"]'
    public static readonly associateCmsAssociateBtn = '[data-testid="associate-cms-id-button"]'
    public static readonly associateCopyMetaData = '[data-testid="copy-cms-id-checkbox"]'

    //Measurement Information
    public static readonly measureNameTextBox = '[data-testid="measure-name-input"]'
    public static readonly measureOwner = '[aria-label="Measure Owner"]'
    public static readonly readOnlyMeasureName = '[data-testid="measure-name-text-field"]'
    public static readonly cqlLibraryNameTextBox = '[data-testid="cql-library-name-input"]'
    public static readonly readOnlyLibraryName = '[data-testid="cql-library-name"]'
    public static readonly measurementInformationSaveButton = '[data-testid="measurement-information-save-button"]'
    public static readonly measureNameFieldLevelError = '[data-testid="measureName-helper-text"]'
    public static readonly measureId = '[data-testid="measure-id-input"]'
    public static readonly versionId = '[data-testid="version-id-input"]'
    public static readonly abbreviatedTitleTextBox = '[data-testid="ecqm-input"]'
    public static readonly generateCmsIdButton = '[data-testid="generate-cms-id-button"]'
    public static readonly cmsIdHelp = '[data-testid="cms-id-tooltip"]'
    public static readonly cmsIDDialogCancel = '[data-testid="cms-identifier-dialog-cancel-button"]'
    public static readonly cmsIDDialogContinue = '[data-testid="cms-identifier-dialog-continue-button"]'
    public static readonly cmsIdInput = '[data-testid="cms-id-text-field"]'
    public static readonly successfulMeasureSaveMsg = '[data-testid="edit-measure-information-success-text"]'
    public static readonly successfulMeasureSaveCloseButton = '[data-testid="close-error-button"]'

    public static assertMeasureDetailsMode(mode: MeasureDetailsMode): void {
        if (mode === 'edit') {
            cy.get(this.measureNameTextBox).should('be.visible').and('be.enabled')
            return
        }

        cy.get(this.readOnlyMeasureName).should('be.visible')
    }

    //Endorser fields
    public static readonly endorsementNumber = '[data-testid="endorsement-number-input"]'
    public static readonly endorsingOrganizationTextBox = '[id="endorser"]'
    public static readonly endorsingOrganizationOption = '[id="endorser-option-1"]'
    public static readonly errorMessage = '[class="toast danger"]'

    //left panel
    public static readonly leftPanelDescription = '[data-testid="leftPanelMeasureDescription"]'
    public static readonly leftPanelCopyright = '[data-testid="leftPanelMeasureCopyright"]'
    public static readonly leftPanelDisclaimer = '[data-testid="leftPanelMeasureDisclaimer"]'
    public static readonly leftPanelRationale = '[data-testid="leftPanelMeasureRationale"]'
    public static readonly leftPanelStewardDevelopers = '[data-testid="leftPanelMeasureSteward"]'
    public static readonly leftPanelGuidance = '[data-testid="leftPanelMeasureGuidance"]'
    public static readonly leftPanelMClinicalGuidanceRecommendation =
        '[data-testid="leftPanelMeasureClinicalRecommendation"]'
    public static readonly leftPanelModelAndMeasurementPeriod = '[data-testid="leftPanelModelAndMeasurementPeriod"]'
    public static readonly leftPanelReportingTime = '[data-testid="leftPanelReportingTime"]'
    public static readonly leftPanelReference = '[data-testid="leftPanelMeasureReferences"]'
    public static readonly leftPanelDefinition = '[data-testid="leftPanelQDMMeasureDefinition"]'
    public static readonly leftPanelTransmissionFormat = '[data-testid="leftPanelMeasureTransmissionFormat"]'
    public static readonly leftPanelMeasureSet = '[data-testid="leftPanelMeasureSet"]'
    public static readonly leftPanelQiCoreDefinition = '[data-testid="leftPanelQiCoreMeasureDefinition"]'
    public static readonly leftPanelPurpose = '[data-testid="leftPanelMeasurePurpose"]'

    public static leftPanelTabByName(tabName: string): Cypress.Chainable<JQuery<HTMLElement>> {
        return cy.contains('[role="tab"]', tabName).should('be.visible')
    }

    public static leftPanelScreenReaderStatus(selector: string): Cypress.Chainable<JQuery<HTMLElement>> {
        return cy.get(selector).find('.sr-only')
    }

    public static leftPanelStatusIcon(selector: string): Cypress.Chainable<JQuery<HTMLElement>> {
        return cy.get(selector).find('svg')
    }

    public static leftPanelTabScreenReaderStatus(tabName: string): Cypress.Chainable<JQuery<HTMLElement>> {
        return this.leftPanelTabByName(tabName).find('.sr-only')
    }

    public static leftPanelTabStatusIcon(tabName: string): Cypress.Chainable<JQuery<HTMLElement>> {
        return this.leftPanelTabByName(tabName).find('svg')
    }

    //Measure Set
    public static readonly measureSetText = '[data-testid="generic-field-rich-text-editor"]'
    public static readonly measureSetSaveBtn = '[data-testid="measure-measure-set-save"]'

    //References page
    public static readonly addReferenceButton = '[data-testid="create-reference-button"]'
    public static readonly selectMeasureReference = '.chevron-container > [data-testid="ExpandMoreIcon"]'
    public static readonly referenceTypeDropdown = '[id="measure-referenceType"]'
    public static readonly citationOption = '[data-testid="Citation-option"]'
    public static readonly justificationOption = '[data-testid="Justification-option"]'
    public static readonly unknownOption = '[data-testid="Unknown-option"]'
    public static readonly measureReferenceText = '[data-testid="reference-text-rich-text-editor"]'
    public static readonly saveButton = '[data-testid="save-button"]'
    public static readonly successMessage = '[class="toast success"]'
    public static readonly measureReferenceTable = '[data-testid="measure-references-table-body"]'
    public static readonly deleteReference = '[data-testid*="delete-measure-reference"]'
    public static readonly editReference = '[data-testid*="edit-measure-reference"]'
    public static readonly searchReferenceTextBox = '[data-testid="measure-reference-search-input"]'
    public static readonly searchReferenceIcon = '[data-testid="SearchIcon"]'
    public static readonly editQiCoreReference = '[aria-label="Edit"]'
    public static readonly deleteQiCoreReference = '[aria-label="Delete"]'

    //Definition(Terms) page
    public static readonly definitionInputTextbox = '[data-testid="measure-definition-input"]'
    public static readonly saveMeasureDefinition = '[data-testid="measure-definition-save"]'
    public static readonly createDefinitionBtn = '[data-testid="create-definition-button"]'
    public static readonly definitionTermInput = '[data-testid="measure-definition-term-input"]'
    public static readonly defintionEditorField = '[data-testid="definition-rich-text-editor"]'
    public static readonly definitionInputNonQDM = '[data-testid="definition-rich-text-editor-content"]'
    public static readonly definitionInput = '[data-testid="genericField-rich-text-editor-content"]'
    public static readonly definitionMetaTable = '[id="measure-meta-data-table"]'
    public static readonly definitionMetaTableBody = '[data-testid="measure-definitions-table-body"]'
    public static readonly emptyDefinitionVal = '[data-testid="empty-definitions"]'

    public static editDefinitionButton(term: string): string {
        return `[aria-label="Edit definition ${term}"]`
    }

    public static deleteDefinitionButton(term: string): string {
        return `[aria-label="Delete definition ${term}"]`
    }

    //Share/Un share Measure
    public static readonly shareOption = '[data-testid="Share With-option"]'
    public static readonly unshareOption = '[data-testid="Unshare-option"]'
    public static readonly harpIdInputTextBox = '[data-testid="harp-id-input"]'
    public static readonly addBtn = '[data-testid="add-user-btn"]'
    public static readonly expandArrow = '[data-testid="KeyboardArrowRightIcon"]'
    public static readonly sharedUserTable = '[data-testid="row-item"]'
    public static readonly saveUserBtn = '[data-testid="share-save-button"]'
    public static readonly successMsg = '[class="toast success"]'
    public static readonly unshareCheckBox = '.PrivateSwitchBase-input'
    public static readonly acceptBtn = '[data-testid="share-confirmation-dialog-accept-button"]'

    //Transmission Format page
    public static readonly transmissionFormatDescription = '[data-testid="transmission-format-rich-text-editor"]'
    public static readonly transmissionFormatContentField =
        '[data-testid="transmissionFormat-rich-text-editor-content"]'
    public static readonly readOnlyTFDesc = '#transmissionFormat'

    //Measure CQL Page
    //warnings / errors in CQL that appear at the top of page
    public static readonly libWarningTopMsg = '[data-testid="library-warning"]'
    public static readonly CQLMessageSuccess = '[data-testid="generic-success-text-header"]'

    public static readonly monacoCqlEditor = '[data-testid="split-view-view"] div.view-lines'
    //save button on page
    public static readonly cqlEditorSaveButton = '[data-testid="save-cql-btn"]'
    //discard changes
    public static readonly cqlEditorDiscardButton = '[data-testid="reset-cql-btn"]'
    //expand / collapse cql editor panel
    public static readonly cqlEditorExpandCollapseBtn = '[data-testid="expanded-button"]'

    //Delete Measure
    public static readonly deleteMeasureConfirmationMsg = '[role="dialog"] .MuiDialogContent-root'
    public static readonly deleteMeasureConfirmationButton = '[data-testid="delete-dialog-continue-button"]'
    public static readonly successfulMeasureDeleteMsg = '[data-testid=edit-measure-information-success-text]'

    //Measure MetaData

    //RTE field button(s)
    public static readonly readOnlyRTEBlock = '[class="rich-text-editor_read_only"]'
    public static readonly RTEContentField = '[data-testid="genericField-rich-text-editor-content"]'
    public static readonly RTEFieldToolbar = '[data-testid="genericField-rich-text-editor-toolbar"]'
    public static readonly rteToolBar = '[data-testid="rich-text-editor-toolbar"]'
    public static readonly unDoBtn = '[data-testid="UndoIcon"]'
    public static readonly reDoBtn = '[data-testid="RedoIcon"]'
    public static readonly frmtBoldBtn = '[data-testid="FormatBoldIcon"]'
    public static readonly frmtItalicizeBtn = '[data-testid="FormatItalicIcon"]'
    public static readonly frmtUnderlineBtn = '[data-testid="FormatUnderlinedIcon"]'
    public static readonly frmtStrikeThroughBtn = '[data-testid="StrikethroughSIcon"]'
    public static readonly nmbrdListBtn = '[data-testid="FormatListNumberedIcon"]'
    public static readonly bulletedListBtn = '[data-testid="FormatListBulletedIcon"]'
    public static readonly embdTableBtn = '[data-testid="TableChartIcon"]'

    //RTE Embedded table button(s)
    public static readonly embdTableAddRowAboveBtn = '[data-testid="genericField-add-row-above-tooltip"]'
    public static readonly embdTableAddRowBelowBtn = '[data-testid="genericField-add-row-below-tooltip"]'
    public static readonly embdTableRemoveRowBtn = '[data-testid="genericField-remove-row-tooltip"]'
    public static readonly embdTableAddColLeftBtn = '[data-testid="genericField-add-column-left-tooltip"]'
    public static readonly embdTableAddColRightBtn = '[data-testid="genericField-add-column-right-tooltip"]'
    public static readonly embdTableRemoveColBtn = '[data-testid="genericField-remove-column-tooltip"]'
    public static readonly embdTableRemoveTblBtn = '[data-testid="genericField-remove-table-tooltip"]'

    //Model & Measurement Start and End date(s)
    public static readonly mpStart = '[data-testid="measurement-period-start-input"]'
    public static readonly mpEnd = '[data-testid="measurement-period-end-input"]'

    // Reporting Time page
    public static readonly reportingFrequency = '[data-testid="reporting-frequency"]'
    public static readonly reportingPeriod = '[data-testid="reporting-period"]'
    public static readonly reportingPeriodUnit = '#periodUnit'
    public static readonly reportingPeriodUnitInput = '[data-testid="reporting-period-unit"]'
    public static readonly reportingTimeOfDay = '[data-testid="reporting-time-of-day"]'
    public static readonly reportingTimeSuccess = '[data-testid="reporting-time-success"]'
    public static readonly reportingTimeCompletedIcon =
        '[data-testid="measure-details-completed-icon-sideNavReportingTime"]'

    //Measure Steward & Developers Page
    public static readonly measureStewardDrpDwn = '[data-testid="steward"]'
    public static readonly measureStewardDrpDwnOption = '#steward-option-0'
    public static readonly measureStewardObjHoldingValue = '#steward'
    public static readonly measureDeveloperDrpDwn = '[data-testid="developers"]'
    public static readonly measureDevelopersDrpDwnOption = '#developers-option-0'
    public static readonly measureDevelopersObjHoldingValue = '#developers'
    public static readonly measureDeveloperCancelIcon = '[data-testid="CancelIcon"]'
    public static readonly measureStewardDevelopersSaveButton = '[data-testid="steward-and-developers-save"]'
    public static readonly measureStewardDevelopersSuccessMessage = '[data-testid="steward-and-developers-success"]'
    public static readonly measureStewardAlertMsg = '[data-testid="steward-helper-text"]'
    public static readonly measureDevelopersAlertMsg = '[data-testid="developers-helper-text"]'

    //Description Page
    // The element with this testid is now itself the contenteditable; the outer
    // [data-testid="generic-field-rich-text-editor"] is just a non-typeable wrapper.
    public static readonly measureGenericFieldRTETextBox = '[data-testid="genericField-rich-text-editor-content"]'
    public static readonly measureRTEPurposeContentField = '[data-testid="genericField-rich-text-editor-content"]'
    public static readonly measureDescriptionSaveButton = '[data-testid="measure-description-save"]'
    public static readonly measureDescriptionSuccessMessage = '[data-testid="measureDescriptionSuccess"]'

    //Copyright Page
    public static readonly measureCopyrightSaveButton = '[data-testid="measure-copyright-save"]'
    public static readonly measureCopyrightSuccessMessage = '[data-testid="measureCopyrightSuccess"]'

    //Disclaimer Page
    public static readonly measureDisclaimerSaveButton = '[data-testid="measure-disclaimer-save"]'
    public static readonly measureDisclaimerSuccessMessage = '[data-testid="measureDisclaimerSuccess"]'

    //Rationale Page
    public static readonly measureRationaleSaveButton = '[data-testid="measure-rationale-save"]'
    public static readonly measureRationaleSuccessMessage = '[data-testid="measureRationaleSuccess"]'

    //Purpose
    public static readonly measurePurposeSaveBtn = '[data-testid="measure-purpose-save"]'
    public static readonly measurePurposeSavedMsg = '[data-testid="measurePurposeSuccess"]'

    //Guidance Page
    public static readonly measureGuidanceSaveButton = '[data-testid="measure-guidance-usage-save"]'
    public static readonly measureGuidanceSuccessMessage = '[data-testid="measureGuidance (Usage)Success"]'

    //Clinical Guidance / Recommendation Page
    public static readonly measureClinicalRecommendationSaveButton =
        '[data-testid="measure-clinical-recommendation-statement-save"]'
    public static readonly measureClinicalRecommendationSuccessMessage =
        '[data-testid="measureClinical Recommendation StatementSuccess"]'

    private static normalizeOverlayText(text: string): string {
        return text
            .replace(/\s+/g, ' ')
            .replace(/\. (?=[A-Z])/g, '.')
            .replace(/\.(?=[A-Z])/g, '.')
            .replace(/by(?=[A-Z])/g, 'by ')
            .trim()
    }

    public static getLockedIndicatorChipSelector(): string {
        return '[data-testid$="-inuse-chip"]'
    }

    public static assertMeasureLockedModalMessage(expectedText: string): void {
        cy.get(this.measureLockedModalMessage).should(($message) => {
            const actualText = this.normalizeOverlayText($message.text())
            const normalizedExpectedText = this.normalizeOverlayText(expectedText)
            expect(actualText).to.contain(normalizedExpectedText)
        })
    }

    public static closeMeasureLockedModalByX(): void {
        step('Close locked measure modal with X')
        cy.get(this.measureLockedModalCloseIcon).should('be.visible').click()
        cy.get(this.measureLockedModalMessage).should('not.exist')
    }

    public static closeMeasureLockedModalByButton(): void {
        step('Close locked measure modal with Close button')
        cy.get(this.measureLockedModalCloseButton).should('be.visible').click()
        cy.get(this.measureLockedModalMessage).should('not.exist')
    }

    public static dismissMeasureLockedModalIfPresent(): void {
        cy.get('body').then(($body) => {
            if ($body.find(this.measureLockedModalMessage).filter(':visible').length) {
                this.closeMeasureLockedModalByButton()
            }
        })
    }

    public static dismissMeasureLockedModal(
        expectedText: string,
        closeMethod: MeasureLockedModalCloseMethod = 'button'
    ): void {
        step('Assert locked measure modal message')
        this.assertMeasureLockedModalMessage(expectedText)

        if (closeMethod === 'x') {
            this.closeMeasureLockedModalByX()
            return
        }

        this.closeMeasureLockedModalByButton()
    }

    public static assertLockedIndicatorTooltip(expectedTooltip: string): void {
        const chipSelector = this.getLockedIndicatorChipSelector()

        cy.get(chipSelector).should('be.visible').trigger('mouseover', { force: true })
        cy.get('.MuiTooltip-tooltip').should(($tooltip) => {
            const actualTooltip = this.normalizeOverlayText($tooltip.text())
            const normalizedExpectedTooltip = this.normalizeOverlayText(expectedTooltip)
            expect(actualTooltip).to.contain(normalizedExpectedTooltip)
        })
    }

    public static assertReviewActionEnabled(): void {
        this.openReviewOrHistoryActionCenter(this.reviewMeasureActionBtn)
        cy.get(this.reviewAndHistoryActionCenterButton)
            .find(this.reviewMeasureActionBtn)
            .should('be.visible')
            .and('be.enabled')
            .trigger('mouseover')
        cy.get('.MuiTooltip-tooltip:visible').last().should('have.text', 'Review')
        cy.get(this.reviewAndHistoryActionCenterButton).find(this.reviewMeasureActionBtn).trigger('mouseout')
    }

    public static assertReviewStatus(status: 'Ready' | 'In Progress' | 'Complete'): void {
        cy.get(this.reviewStatus).should('be.visible').and('have.text', `Review Status: ${status}`)
    }

    public static hoverReviewStatus(): void {
        cy.get(this.reviewStatus).should('be.visible').realHover({ scrollBehavior: false })
    }

    public static assertAssignedReviewerTooltip(expectedReviewerNames: string[]): void {
        cy.get('.MuiTooltip-tooltip:visible')
            .last()
            .should(($tooltip) => {
                const reviewerNames = $tooltip
                    .text()
                    .split(/\r?\n/)
                    .map((reviewerName) => reviewerName.trim())
                    .filter(Boolean)

                expect(reviewerNames, 'assigned reviewer tooltip').to.deep.equal(expectedReviewerNames)
            })
    }

    public static assertReviewStatusReady(): void {
        this.assertReviewStatus('Ready')
    }

    public static assertReviewStatusAbsent(): void {
        cy.get(this.reviewStatus).should('not.exist')
    }

    public static openReviewDialog(): void {
        this.openReviewOrHistoryActionCenter(this.reviewMeasureActionBtn)
        cy.get(this.reviewAndHistoryActionCenterButton)
            .find(this.reviewMeasureActionBtn)
            .should('be.visible')
            .and('be.enabled')
            .click()
    }

    private static openActionCenter(): void {
        cy.get(this.editMeasureButtonActionBtn)
            .scrollIntoView()
            .should('be.visible')
            .closest('button')
            .should('be.enabled')
            .then(($button) => {
                $button[0].click()
            })
    }

    private static openReviewOrHistoryActionCenter(actionSelector: string): void {
        cy.get(this.reviewAndHistoryActionCenterButton)
            .should('be.visible')
            .find(actionSelector)
            .then(($action) => {
                if (!$action.is(':visible')) {
                    this.openActionCenter()
                }
            })

        cy.get(this.reviewAndHistoryActionCenterButton).find(actionSelector).should('be.visible')
    }

    public static actionCenter(action: EditMeasureActions, options?: MeasureActionOptions): void {
        if (action === EditMeasureActions.viewHistory) {
            this.openReviewOrHistoryActionCenter(this.viewHistoryActionBtn)
        } else {
            this.openActionCenter()
        }

        switch (action) {
            case EditMeasureActions.export: {
                const exportForPublish = options?.exportForPublish

                cy.get(this.editMeasureExportActionBtn).should('be.visible')
                cy.get(this.editMeasureExportActionBtn).should('be.enabled')
                cy.get(this.editMeasureExportActionBtn).click()
                cy.get(MeasuresPage.exportDialog).should('be.visible')
                MeasuresPage.selectExportOption(exportForPublish)
                const exportRequest = MeasuresPage.interceptExportRequest()
                MeasuresPage.submitExport()

                MeasuresPage.waitForExportRequest(exportRequest)
                Utilities.waitForElementVisible(MeasuresPage.exportFinishedCheck, 125000)
                cy.get(TestCasesPage.successMsg).should('contain.text', 'Measure exported successfully')
                cy.get(TestCasesPage.QDMTcDiscardChangesButton).click()
                break
            }

            case EditMeasureActions.version: {
                cy.get(this.editMeasureVersionActionBtn).should('be.visible')
                cy.get(this.editMeasureVersionActionBtn).should('be.enabled')
                cy.get(this.editMeasureVersionActionBtn).click()

                // version modal
                cy.get('#draggable-dialog-title').find('h2').should('have.text', 'Create Version')

                cy.get(MeasuresPage.versionMeasuresSelectionButton).click()
                cy.get(MeasuresPage.measureVersionMajor).click()
                // please leave this in place. it needs a short pause here for the modal to present new fields
                // quality-audit-ignore fixed waits - the version modal has no committed readiness state after changing version type
                cy.wait(1000)

                cy.get('#new-version')
                    .invoke('val')
                    .then((value) => {
                        cy.get(MeasuresPage.confirmMeasureVersionNumber).type(value!.toString())
                    })

                cy.get(MeasuresPage.measureVersionContinueBtn).click()

                Utilities.validateToastMessage('New version of measure is Successfully created')
                break
            }
            case EditMeasureActions.draft: {
                cy.get(this.editMeasureDraftActionBtn).should('be.visible')
                cy.get(this.editMeasureDraftActionBtn).should('be.enabled')
                cy.get(this.editMeasureDraftActionBtn).click()

                // ToDo: provide way to upgrade model here 4.1.1 -> 6.0.0

                cy.get(MeasuresPage.createDraftContinueBtn).click()

                Utilities.validateToastMessage('New draft created successfully.')
                break
            }
            case EditMeasureActions.delete: {
                cy.get(this.editMeasureDeleteActionBtn).should('be.visible')
                cy.get(this.editMeasureDeleteActionBtn).should('be.enabled')
                cy.get(this.editMeasureDeleteActionBtn).click()

                cy.get(this.deleteMeasureConfirmationButton).click()

                Utilities.validateToastMessage('Measure successfully deleted')
                break
            }
            case EditMeasureActions.viewHR: {
                cy.get(this.viewHRActionBtn).should('be.visible')
                cy.get(this.viewHRActionBtn).should('be.enabled')
                cy.get(this.viewHRActionBtn).click()

                break
            }

            case EditMeasureActions.share: {
                cy.get(this.shareMeasureActionBtn).should('be.visible')
                cy.get(this.shareMeasureActionBtn).should('be.enabled')
                cy.get(this.shareMeasureActionBtn).click()

                break
            }

            case EditMeasureActions.transfer: {
                cy.get(this.transferMeasureActionBtn).should('be.visible')
                cy.get(this.transferMeasureActionBtn).should('be.enabled')
                cy.get(this.transferMeasureActionBtn).click()

                break
            }

            case EditMeasureActions.viewHistory: {
                cy.get(this.reviewAndHistoryActionCenterButton)
                    .find(this.viewHistoryActionBtn)
                    .should('be.visible')
                    .and('be.enabled')
                    .click()

                break
            }

            default: {
            }
        }
    }

    public static addMeasureDefinition(term: string, definitionText: string) {
        cy.get(this.createDefinitionBtn).click()

        cy.get(this.definitionTermInput).clear().type(term)

        cy.get(this.definitionInput).clear().type(definitionText)

        cy.get(this.saveButton).click()

        cy.contains('td', term).should('be.visible')
    }

    public static addMeasureDefinitionNonQDM(term: string, definitionText: string) {
        cy.get(this.createDefinitionBtn).click()

        cy.get(this.definitionTermInput).clear().type(term)

        cy.get(this.definitionInputNonQDM).clear().type(definitionText)

        cy.get(this.saveButton).click()

        cy.contains('td', term).should('be.visible')
    }
}
