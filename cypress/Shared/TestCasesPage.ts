import { EditMeasurePage } from './EditMeasurePage'
import { Environment } from './Environment'
import { Utilities } from './Utilities'
import dateTimeISO = CypressCommandLine.dateTimeISO
import { CQLEditorPage } from './CQLEditorPage'
import { MeasuresPage } from './MeasuresPage'
import { step } from '../utils/step'
import { FixtureOwner, TestData } from './TestData'
import { LockedEntityValidation } from './LockedEntityValidation'
import { MonacoEditor } from './MonacoEditor'

export type TestCase = {
  title: string
  description: string
  group: string
  json?: string
}

export enum TestCaseAction {
  clone,
  copyToMeasure,
  delete,
  exportCollection,
  exportTransaction,
  shiftDates,
}

export type TestCaseLockedModalCloseMethod = 'x' | 'button'

export class TestCasesPage {
  //Composite Measure Test Case Page
  public static readonly compositeAvailableTab = '[data-testid="create-tab"]'
  public static readonly compositeAddedTab = '[data-testid="elements-tab"]'
  public static readonly compositeAddedPanel = '[data-testid=added-panel]'
  public static readonly compositeJsonTab = '[data-testid="json-tab"]'
  public static readonly compositeInsertTestCaseBtn = '[data-testid="insert-test-case-button"]'
  public static readonly compositeBackToAllProfilesBtn = '[data-testid="back-to-all-profiles-button"]'
  public static readonly compositeTestCaseTitle = '[data-testid="composite-test-case-title"]'
  public static readonly compositeTCAddedTable = '[class="data-elements-table test-case-summary-table"]'
  public static readonly compositeTCHowItWorksContent = '[data-testid="how-it-works-content"]'
  public static readonly compositeTCHowItWorksLink = '[data-testid="how-it-works-link"]'
  public static readonly compositeTCHowItWorksLinkCloseBtn = '[data-testid="how-it-works-close"]'

  //Qi Core 6
  public static readonly topElementsTab = '[data-testid="elements-tab"]'
  public static readonly topJsonTab = '[data-testid="json-tab"]'
  public static readonly testCaseAvailableElementTab = '[data-testid="available-tab"]'
  public static readonly testCaseAddedElementTab = '[data-testid="added-tab"]'
  public static readonly elementActionBtn = '[id="basic-button"]'
  public static readonly elementActionEditBtn =
    '[class="MuiButtonBase-root MuiMenuItem-root MuiMenuItem-gutters MuiMenuItem-root MuiMenuItem-gutters css-1km1ehz"]'
  public static readonly elementMetaTabBtn =
    '[class="MuiButtonBase-root MuiTab-root MuiTab-textColorPrimary css-1dwgyyd"]'
  public static readonly elementActionCenterBtn = '[data-testid="elements-action-center-button"]'
  public static readonly elementActionCenterBtnIcon = '[data-testid="elements-action-center-actual-icon"]'
  public static readonly elementActionCenterDeleteBtn = '[data-testid="DeleteOutlinedIcon"]'
  public static readonly elementActionCenterConfirmDialog =
    '[class="MuiDialog-paper MuiDialog-paperScrollPaper MuiDialog-paperWidthSm MuiDialog-paperFullWidth css-3nccws react-draggable"]'
  public static readonly actionConfirmDialogMsg = '[class="dialog-warning-body"]'

  //observation fields
  public static readonly denom0Observation = '[id="denominatorObservation0-expected-cb"]'
  public static readonly denom1Observation = '[id="denominatorObservation1-expected-cb"]'
  public static readonly denom2Observation = '[id="denominatorObservation2-expected-cb"]'
  public static readonly numer0Observation = '[id="numeratorObservation0-expected-cb"]'
  public static readonly numer1Observation = '[id="numeratorObservation1-expected-cb"]'
  public static readonly numer2Observation = '[id="numeratorObservation2-expected-cb"]'

  //QDM Bread Crumb
  public static readonly testCasesBCLink = '[id="edit-test-case-bread-crumbs"]'
  public static readonly testCasesBCText = '[data-testid="qdm-test-cases-testcase"]'

  //QDM Shift Test Case dates
  public static readonly testCaseDataSideLink = '[data-testid="test-case-data"]'
  public static readonly shiftAllTestCaseDates = '[data-testid="shift-test-case-dates-input"]'
  public static readonly shftAllTestCasesSaveBtn = '[data-testid="test-case-data-save"]'
  public static readonly shiftAllTestCasesSuccessMsg = '[data-testid="shift-all-test-case-dates-success-text"]'
  public static readonly shiftSpecificTestCaseDates = '[data-testid="shift-dates-input"]'
  public static readonly shiftSpecificTestCasesCancelBtn = '[data-testid="shift-dates-cancel-button"]'
  public static readonly shiftSpecificTestCasesSaveBtn = '[data-testid="shift-dates-save-button"]'
  public static readonly TestCasesSuccessMsg = '[data-testid="test-case-list-success"]'
  public static readonly executionContextWarning = '[data-testid="warn-title"]'

  //QDM Test Case Demographics elements
  public static readonly QDMDob = '[data-testid="date-of-birth-input"]'
  public static readonly QDMLivingStatus = '[id="demographics-living-status-selector"]'
  public static readonly QDMLivingStatusOPtion = '[data-value="Living"]'
  public static readonly QDMRace = '[id="demographics-race-selector"]'

  // changed label to "sex" - only label text changed, all these selectors are the same 12/30/24
  public static readonly QDMGender = '[id="demographics-gender-selector"]'
  public static readonly SelectionOptionChoice = '.MuiList-root'
  public static readonly QDMEthnicity = '[id="demographics-ethnicity-selector"]'

  //QDM Test Case Demographics herlper text elements
  public static readonly QDMDOBHelperTxt = '[id="birth-date-helper-text"]'

  //QDM Test Case Elements elements / objects -- sub tabs sections
  public static readonly ElementsSubTabHeading = '[class="test-case-tab-heading"]'
  public static readonly AssessmentElementTab = '[data-testid="elements-tab-assessment"]'
  public static readonly CareGoalElementTab = '[data-testid="elements-tab-care_goal"]'
  public static readonly ConditionElementTab = '[data-testid="elements-tab-condition"]'
  public static readonly MedicationElementTab = '[data-testid="elements-tab-medication"]'
  public static readonly EncounterElementTab = '[data-testid="elements-tab-encounter"]'
  public static readonly CharacteristicElementTab = '[data-testid="elements-tab-patient_characteristic"]'
  public static readonly qdmTCElementTable = '[class="data-elements-table"]'

  //QDM Test Case Elements elements / objects -- Encounter
  public static readonly ExpandedOSSDetailCard = '[data-testid="data-element-card"]'
  public static readonly ExpandedOSSDetailCardClose = '[data-testid="close-element-card"]'
  public static readonly ExpandedOSSDetailCardTitle = '[class="title"]'
  public static readonly ExpandedOSSDetailCardTitleSubDetail = '[class="sub-text"]'
  public static readonly ExpandedOSSDetailCardTiming = '[class="timing"]'
  public static readonly ExpandedOSSDetailCardTabCodes = '[data-testid="sub-navigation-tab-codes"]'
  public static readonly ExpandedOSSDetailCardTabAttributes = '[data-testid="sub-navigation-tab-attributes"]'
  public static readonly EncounterEDVCard = '[data-testid="data-type-Encounter, Performed: Emergency Department Visit"]'
  public static readonly EncounterEICard = '[data-testid="data-type-Encounter, Performed: Encounter Inpatient"]'
  public static readonly EncounterOSCard = '[data-testid="data-type-Encounter, Performed: Observation Services"]'

  //QDM Test Case Elements elements / objects -- Laboratory
  public static readonly locationPeriodStartDate = '[data-testid="location-period-start-input"]'
  public static readonly locationPeriodEndDate = '[data-testid="location-period-end-input"]'
  public static readonly relevantPeriodStartDate = '[data-testid="relevant-period-start-input"]'
  public static readonly relevantPeriodEndDate = '[data-testid="relevant-period-end-input"]'
  public static readonly authorDateTime = '[data-testid="author-datetime-input"]'
  public static readonly prevalencePeriodStartDate = '[data-testid="prevalence-period-start-input"]'
  public static readonly prevalencePeriodEndDate = '[data-testid="prevalence-period-end-input"]'

  //QDM Test Case Elements elements / objects -- Characteristic
  public static readonly CharacteristicMAPCard =
    '[data-testid="data-type-Patient Characteristic Payer: Medicare Advantage payer"]'
  public static readonly CharacteristicMFFSPCard =
    '[data-testid="data-type-Patient Characteristic Payer: Medicare FFS payer"]'

  //QDM misc test case page objects
  public static readonly editTestCaseDescriptionInlineError = '[data-testid="test-case-description-helper-text"]'
  public static readonly QDMTcDiscardChangesButton = '[data-testid="ds-btn"]'

  //SDE Sub tab
  public static readonly qdmSDESidNavLink = '[data-testid="nav-link-sde"]'
  public static readonly qdmSDESubTab = '[data-testid="sde-tab"]'
  public static readonly saveSDEOption = '[data-testid="sde-save"]'

  // RAV sub stab
  public static readonly qdmRAVSideNavLink = '[data-testid="nav-link-rav"]'
  public static readonly qdmRAVSubTab = '[data-testid="rav-tab"]'
  public static readonly saveRAVOption = '[data-testid="rav-save"]'
  public static readonly discardRavChangesOption = '[data-testid="cancel-button"]'

  //Execution Options sub tab
  public static readonly executionOptionsSubTab = '[data-testid="nav-link-execution-options"]'
  public static readonly executeInvalidTestCasesCheckBox = '[data-testid="execute-invalid-test-cases"]'
  public static readonly saveExecutionOptionsBtn = '[data-testid="execution-options-save"]'
  public static readonly executionOptionsSuccessMsg = '[class="toast success"]'
  public static readonly executionOptionsToastMsg = '[data-testid="warn-title"]'

  //Test case QRDA Export
  public static readonly testcaseQRDAExportBtn = '[data-testid="export-action-icon"]'
  public static readonly successMsg = '.toast'

  //TC error concerning CQL and PC mismatch
  public static readonly testCaseResultrow = '[data-testid="test-case-row-0"]'
  public static readonly testCaseResultrow2 = '[data-testid="test-case-row-1"]'

  //edit test case without knowing test case ID
  public static readonly actionBtnNoId = '[class="action-button"]'
  public static readonly btnContainer = '[class="btn-container"]'

  //tabs on the test case page
  public static readonly cqlHasErrorsMsg = '[data-testid="test-case-cql-has-errors-message"]'
  public static readonly detailsTab = '[data-testid="details-tab"]'
  public static readonly tctExpectedActualSubTab = '[data-testid="expectoractual-tab"]'

  //QDM Test Case
  public static readonly qdmExpansionRadioOptionGroup = '[data-testid="manifest-expansion-radio-buttons-group"]'
  public static readonly qdmExpansionSubTab = '[data-testid="nav-link-expansion"]'
  public static readonly testCaseSidebarExpandIcon = '[data-testid="test-case-sidebar-expand-icon"]'
  public static readonly testCaseConfigurationNavCollapser = '[data-testid="test-case-configuration-nav-collapser"]'
  public static readonly qdmManifestSelectDropDownBox = '[id="manifest-select"]'
  public static readonly qdmMantifestMayFailTestOption = '[data-testid="manifest-option-ecqm-update-2022-05-05"]'
  public static readonly qdmManifestSaveBtn = '[data-testid="manifest-expansion-save-button"]'
  public static readonly qdmManifestSuccess = '[data-testid="manifest-expansion-success-text"]'
  public static readonly draftOverridesTable = '[data-testid="draft-value-set-overrides-table"]'
  public static readonly draftOverridesTableBody = '[data-testid="draft-value-set-overrides-table-body"]'
  public static readonly viewExpansionModal = '[data-testid="view-value-set-expansion-modal"]'
  public static readonly viewExpansionUrl = '[data-testid="view-value-set-expansion-url-input"]'
  public static readonly viewExpansionEditor = '[data-testid="view-value-set-expansion-json-editor"]'
  public static readonly viewExpansionClose = '[data-testid="view-value-set-expansion-close-button"]'

  public static draftOverrideRow(identifier: string): string {
    return `[data-testid="draft-value-set-override-row-${identifier}"]`
  }

  public static includeDraftSwitch(identifier: string): string {
    return `[data-testid="include-draft-switch-${identifier}"]`
  }

  public static includeDraftControl(identifier: string): string {
    return `[data-testid="include-draft-${identifier}"]`
  }

  public static viewExpansionButton(identifier: string): string {
    return `[data-testid="view-expansion-${identifier}"]`
  }

  public static openExpansionSubTab(readySelector = this.qdmExpansionRadioOptionGroup): Cypress.Chainable<JQuery<HTMLElement>> {
    return cy.get('body').then(($body) => {
      if ($body.find(this.testCaseSidebarExpandIcon).length) {
        cy.get(this.testCaseSidebarExpandIcon).should('be.visible').click()
      }
    }).then(() => cy.get('body').then(($body) => {
      if (!$body.find(this.qdmExpansionSubTab).length) {
        cy.get(this.testCaseConfigurationNavCollapser).should('be.visible').click()
      }
    })).then(() => {
      cy.get(this.qdmExpansionSubTab).should('be.visible').then(($tab) => {
        if ($tab.attr('aria-selected') !== 'true') {
          $tab[0].click()
        }
      })
      return cy.get(readySelector).should('be.visible')
    })
  }

  //CQL area on Test Case page
  public static readonly tcCQLArea = '[data-testid="test-case-cql-editor"]'

  //misc test case page objects
  public static readonly tcColumnAscendingArrow = '[data-testid="KeyboardArrowUpIcon"]'
  public static readonly tcColumnDescendingArrow = '[data-testid="KeyboardArrowDownIcon"]'
  public static readonly tcColumnHeading = '[class="cursor-pointer select-none header-button"]'
  public static readonly tcGroupCoverageHighlighting = '[data-testid^="group-coverage-nav-"]'
  public static readonly qdmTCHighlightingDU = '[data-testid="definitions-used-section"]'
  public static readonly tcIPHighlightingDetails = '[data-testid="IP-highlighting"]'
  public static readonly tcCQLHighlightingDetails = '[data-testid="cql-highlighting"]'
  public static readonly tcHLCollapseResultBtn = '[data-testid="ExpandLessIcon"]'
  public static readonly tcHLResultsSection = '[data-testid="results-section"]'
  public static readonly tcDENOMHighlightingDetails = '[data-testid="DENOM-highlighting"]'
  public static readonly tcNUMERHighlightingDetails = '[data-testid="NUMER-highlighting"]'
  public static readonly tcDEFINITIONSHighlightingDetails = '[data-testid="definitions-highlighting"]'
  public static readonly tcFUNCTIONSHighlightingDetails = '[data-testid="functions-highlighting"]'
  public static readonly tcUNUSEDHightlightingDetails = '[data-testid="unused-highlighting"]'
  public static readonly tcHighlightingTab = '[data-testid="highlighting-tab"]'
  public static readonly ippActualCheckBox = '[data-testid="test-population-initialPopulation-actual"]'
  public static readonly numActualCheckBox = '[data-testid="test-population-numerator-actual"]'
  public static readonly denomActualCheckBox = '[data-testid="test-population-denominator-actual"]'
  public static readonly denomExclusionActualCheckBox = '[data-testid="test-population-denominatorExclusion-actual"]'
  public static readonly newTestCaseButton = '[data-testid="create-new-test-case-button"]'
  public static readonly testCaseDescriptionTextBox = '[data-testid=test-case-description]'
  public static readonly meassureCQLVOTab = '[data-testid="measurecql-tab"]'
  public static readonly voTCCQLobject = '[data-testid="split-view-view"] div.view-lines'
  public static readonly voTCCQLEditor = '[data-testid="split-view-view"] [contenteditable="true"]'
  public static readonly testCaseSeriesTextBox = '[data-testid="test-case-series"] > .MuiOutlinedInput-root'
  public static readonly editTestCaseSaveButton = '[data-testid="edit-test-case-save-button"]'
  public static readonly editTCSaveTooltip = '[data-testid="save-button-tooltip"]'
  public static readonly errorToastMsg = '[data-testid="error-toast"]'
  public static readonly testCaseJsonEditor = '[data-testid="test-case-json-editor"]'
  public static readonly testCaseJsonEditorInput = '[data-testid="test-case-json-editor-input"]'
  public static readonly monacoJsonEditorSurface = '[data-testid="split-view-view"] div.view-lines'
  public static readonly testCaseTitle = '[data-testid="test-case-title"]'
  public static readonly roTestCaseTitle = '[id="test-case-title"]'
  public static readonly reportsButton = '[data-testid="reports-button"]'
  public static readonly executeTestCaseButton = '[data-testid="execute-test-cases-button"]'
  public static readonly overlappingCodesButton = '[data-testid="overlapping-codes"]'
  public static readonly overlappingCodesExportBtn = '[data-testid="overlapping-codes-report-export-btn"]'
  public static readonly overlappingCodesTable = '[data-testid="overlapping-codes-tbl"]'
  public static readonly exportSuccessMsg = '[data-testid="overlapping-codes-success-text"]'
  public static readonly tcSearchInput = '[data-testid="test-case-list-search-input"]'
  public static readonly tcTriggerSearch = '[data-testid="test-cases-trigger-search"]'
  public static readonly tcSearchIcone = '[data-testid="SearchIcon"]'
  public static readonly tcClearSearch = '[data-testid="test-cases-clear-search"]'
  public static readonly clearIconBtn = '[data-testid="ClearIcon"]'
  public static readonly tcFilterInput = '[data-testid="filter-by-select"]'
  public static readonly tcFilterByGroup = '[data-testid="filter-by-Group"]'
  public static readonly tcFilterByDeselect = '[data-testid="filter-by--"]'
  public static readonly testCaseStatus = '[class="MuiBox-root css-0"]'
  public static readonly createTestCaseTitleInlineError = '[data-testid="create-test-case-title-helper-text"]'
  public static readonly testCaseGroupInlineError = '[data-testid="test-case-series-helper-text"]'
  public static readonly editTestCaseTitleInlineError = '[data-testid="test-case-title-helper-text"]'
  public static readonly testCaseJsonValidationErrorBtn = '[data-testid="show-json-validation-errors-button"]'
  public static readonly testCaseJsonValidationDisplayList = '[data-testid="json-validation-errors-list"]'
  public static readonly testCasePopulationList = '[data-testid="create-test-case-populations"]'
  public static readonly testCaseExecutionError = '[data-testid="generic-fail-text-list"]'
  public static readonly testCaseSyntaxError = '[data-testid="test-case-alerts"]'
  public static readonly runTestButton = '[data-testid="run-test-case-button"]'
  public static readonly runTestAlertMsg = '[data-testid="calculation-info-alert"]'
  public static readonly testCaseListPassingPercTab = '[data-testid="passing-tab"]'
  public static readonly testCaseListCoveragePercTab = '[data-testid="coverage-tab"]'
  public static readonly testCaseListValidationPercTab = '[data-testid="validation-tab"]'
  public static readonly testCaseListCoverageHighlighting = '[data-testid="code-coverage-highlighting"]'
  public static readonly testCaseListTable = '[data-testid="test-case-tbl"]'
  public static readonly testCaseListCells = `${TestCasesPage.testCaseListTable} th, ${TestCasesPage.testCaseListTable} td`
  public static readonly testCaseListHeaderCheckbox = `${TestCasesPage.testCaseListTable} thead input[type="checkbox"]`
  public static readonly testCaseListRowCheckboxes = `${TestCasesPage.testCaseListTable} tbody input[type="checkbox"]`
  public static readonly testCaseAction0Btn = '[data-testid="test-case-title-0_action"]'
  public static readonly tcCoverageTabIPpop = '[data-testid="Initial Population-population"]'
  public static readonly tcCoverageTabDenompop = '[data-testid="Denominator-population"]'
  public static readonly tcCoverageTabDenomExcludepop = '[data-testid="Denominator Exclusion-population"]'
  public static readonly tcCoverageTabNumpop = '[data-testid="Numerator-population"]'
  public static readonly tcCoverageTabUsedDef = '[data-testid="Definitions-definition"]'
  public static readonly tcCoverageTabFunctsDef = '[data-testid="Functions-definition"]'
  public static readonly tcCoverageTabUnusedDef = '[data-testid="Unused-definition"]'
  public static readonly tcCoverageSections = '[class="accordion-section"]'
  public static readonly tcCoverageContent = '[class="accordion-content"]'
  public static readonly testCaseCountByCaseNumber = '[data-testid*="_caseNumber"]'
  public static readonly editTestcaseSDEWarning = '[data-testid="test_case_execution_warnings"]'
  public static readonly editTestcaseRelevantElementsWarning = '[data-testid="test_case_missing_data_elements"]'

  //Test Case Population Values
  public static readonly testCaseIPPExpected = '[data-testid="test-population-initialPopulation-expected"]'
  public static readonly testCaseNUMERExpected = '[data-testid="test-population-numerator-expected"]'
  public static readonly testCaseNUMEXExpected = '[data-testid="test-population-numeratorExclusion-expected"]'
  public static readonly testCaseDENOMExpected = '[data-testid="test-population-denominator-expected"]'
  public static readonly testCaseDENEXExpected = '[data-testid="test-population-denominatorExclusion-expected"]'
  public static readonly testCaseDENEXCEPTxpected = '[data-testid="test-population-denominatorException-expected"]'
  public static readonly testCaseMSRPOPLExpected = '[data-testid="test-population-measurePopulation-expected"]'
  public static readonly testCaseMSRPOPLEXExpected =
    '[data-testid="test-population-measurePopulationExclusion-expected"]'
  public static readonly testCasePopulationValuesTable = '[data-testid="test-case-population-list-tbl"]'
  public static readonly initialPopulationRow = '[data-testid="test-row-population-id-initialPopulation"]'
  public static readonly numeratorRow = '[data-testid="test-row-population-id-numerator"]'
  public static readonly numeratorExclusionRow = '[data-testid="test-row-population-id-numeratorExclusion"]'
  public static readonly denominatorRow = '[data-testid="test-row-population-id-denominator"]'
  public static readonly denominatorExclusionRow = '[data-testid="test-row-population-id-denominatorExclusion"]'
  public static readonly denominatorExceptionRow = '[data-testid="test-row-population-id-denominatorException"]'
  public static readonly measureObservationRow = '[data-testid="test-population-measurePopulationObservation-expected"]'
  public static readonly numeratorObservationRow = '[data-testid="test-population-numeratorObservation-expected"]'
  public static readonly measureGroup1Label = '[data-testid="measure-group-1"]'
  public static readonly measureGroup2Label = '[data-testid="measure-group-2"]'
  public static readonly denominatorObservationExpectedRow =
    '[data-testid="test-population-denominatorObservation-expected"]'

  //QDM Test Case Page
  public static readonly elementsTab = '[data-testid=elements-tab]'
  public static readonly jsonTab = '[data-testid=json-tab]'
  public static readonly runQDMTestCaseBtn = '[data-testid="qdm-test-case-run-button"]'

  //Test Case Page
  public static readonly dobSelectValueElementTab = '[class="MuiFormControl-root MuiTextField-root css-1uwaluo"]'
  public static readonly ethnicityDetailedElementTab = '[data-testid="demographics-ethnicity-detailed-input"]'
  public static readonly ethnicityOmbElementTab = '[id="demographics-ethnicity-omb-select-id"]'
  public static readonly raceDetailedElementTab = '[data-testid="demographics-race-detailed-input"]'
  public static readonly raceOmbselectBoxElementTab = '[id="raceOMB"]'
  public static readonly raceOmbElementTab = '[data-testid="demographics-race-omb"]'
  public static readonly genderDdOnElementTab = '[id="gender-selector"]'
  public static readonly genderSelectValuesElementTab = '[class="MuiList-root MuiList-padding MuiMenu-list css-r8u8y9"]'
  public static readonly highlightingPCTabSelector = '[data-testid="population-criterion-selector"]'
  public static readonly lastSavedDate = '[data-testid="test-case-title-0_lastModifiedAt"]'
  public static readonly testCaseNameDropdown = '#edit-test-case-bread-crumbs > .MuiInputBase-root > .MuiSelect-select'
  public static readonly testCaseNameDropdownLockedIcon = `${TestCasesPage.testCaseNameDropdown} [data-testid="locked-icon"]`
  public static readonly testCaseNameDropdownOptions = 'li[role="option"]'
  public static readonly testCaseListCheckBox = '.px-1 > input'
  public static readonly testCaseLockedModalMessage = '[data-testid="test case-locked-modal-message"]'
  public static readonly testCaseLockedModalMessageText = '[data-testid="test case-locked-modal-message"] p'
  public static readonly testCaseLockedModalCloseButton = '[data-testid="test case-locked-modal-close-button"]'
  public static readonly testCaseLockedModalCloseIcon = 'button[aria-label="Close"]'

  //Stratifications
  public static readonly initialPopulationStratificationExpectedValue =
    '[data-testid="Strata 1-initialPopulation-expected"]'
  public static readonly measurePopulationStratificationExpectedValue =
    '[data-testid="Strata 1-measurePopulation-expected"]'
  public static readonly initialPopulationStrata2ExpectedValue = '[data-testid="Strata 2-initialPopulation-expected"]'
  public static readonly measurePopulationStrata2ExpectedValue = '[data-testid="Strata 2-measurePopulation-expected"]'
  public static readonly qdmStrata1ExpectedValue = '[data-testid="test-population-Strata-1 -expected-0"]'
  public static readonly qdmStrata2ExpectedValue = '[data-testid="test-population-Strata-2 -expected-0"]'
  public static readonly qdmStratifiedInitialPopulationExpectedValue =
    '[data-testid="strat-test-population-initialPopulation-expected-0"]'
  public static readonly qdmStratifiedMeasurePopulationExpectedValue =
    '[data-testid="strat-test-population-measurePopulation-expected-1"]'

  //measure versioning attempt with invalid test case
  public static readonly versionMeasureWithTCErrors =
    '[class="MuiDialog-paper MuiDialog-paperScrollPaper MuiDialog-paperWidthSm MuiDialog-paperFullWidth css-1uop03p react-draggable"]'
  public static readonly versionMeasurewithTCErrorsCancel = '[data-testid="invalid-test-dialog-cancel-button"]'
  public static readonly versionMeasurewithTCErrorsContinue = '[data-testid="invalid-test-dialog-continue-button"]'

  //Test Case Expected/Actual Values
  public static readonly nonBooleanExpectedValueError = '[class="qpp-error-message"]'
  public static readonly measureObservationExpectedValueError =
    '[data-testid="measurePopulationObservation-error-helper-text"]'
  public static readonly denominatorObservationExpectedValueError =
    '[data-testid="denominatorObservation-error-helper-text"]'
  public static readonly numeratorObservationExpectedValueError =
    '[data-testid="numeratorObservation-error-helper-text"]'
  public static readonly cvMeasureObservationActualValue =
    '[data-testid="test-population-measurePopulationObservation-actual"]'
  public static readonly denominatorMeasureObservationActualValue =
    '[data-testid="test-population-denominatorObservation-actual"]'
  public static readonly numeratorMeasureObservationActualValue =
    '[data-testid="test-population-numeratorObservation-actual"]'
  public static readonly measureActualCheckbox = '[class="madie-check actual"]'

  //New Test Case Modal
  public static readonly createTestCaseDialog = '[data-testid="dialog-form"]'
  public static readonly createTestCaseTitleInput = '[data-testid="create-test-case-title-input"]'
  public static readonly createTestCaseDescriptionInput = '[data-testid="create-test-case-description"]'
  public static readonly createTestCaseGroupInput = '[id="test-case-series"]'
  public static readonly createTestCaseSaveButton = '[data-testid="create-test-case-save-button"]'

  //import test case
  public static readonly importTestCasesBtn = '[data-testid="import-test-cases-button"]'
  public static readonly filAttachDropBox = '[data-testid="file-drop-input"]'
  public static readonly importInProgress = '[data-testid = "testcase-list-loading-spinner"]'
  public static readonly importWarningMessages = '[data-testid="import-warning-messages"]'

  //Warning Modal
  public static readonly discardChangesConfirmationBody = '[id="discard-changes-dialog-body"]'

  //Delete Test Case
  public static readonly deleteAllTestCasesBtn = '[data-testid="delete-all-test-cases-button"]'

  //Import Test cases
  public static readonly importTestCaseBtnOnModal = '[data-testid="test-case-import-import-btn"]'
  public static readonly importTestCaseCancelBtnOnModal = '[data-testid="test-case-import-cancel-btn"]'
  public static readonly importTestCaseAlertMessage = '[class="madie-alert warning"]'
  public static readonly importTestCaseBtn = '[data-testid="import-test-case-btn"]'
  public static readonly tcFileDrop = '[data-testid="file-drop-div"]'
  public static readonly tcImportButton = '[data-testid="select-file-button"]'
  public static readonly tcImportError = '[data-testid="test-case-import-error-div"]'
  public static readonly testCasesNonBonnieFileImportModal = '[data-testid="test-case-import-content-div"]'
  public static readonly testCasesNonBonnieFileImportFileLineAfterSelectingFile =
    '[data-testid="test-case-preview-header"]'
  public static readonly importTestCaseSuccessInfo = '[id="content"]'

  //Export Test Cases
  public static readonly exportTestCasesBtn = '[data-testid="export-test-cases-button"]'
  public static readonly exportTransactionTypeOption = '[data-testid="export-transaction-bundle"]'
  public static readonly exportCollectionTypeOption = '[data-testid="export-collection-bundle"]'

  //QDM Test Case Elements Tab
  public static readonly QDMElementsTab = '[data-testid="elements-section"]'

  //QDM Test Case Attributes
  public static readonly laboratoryElement = '[data-testid="elements-tab-laboratory_test"]'
  public static readonly plusIcon = '[data-testid="AddCircleOutlineIcon"]'
  public static readonly addAttribute = '[data-testid="add-attribute-button"]'
  public static readonly selectAttributeDropdown = '[id="attribute-select"]'
  public static readonly referenceRangeAttribute = '[data-testid="option-Reference Range"]'
  public static readonly interpretationAttribute = '[data-testid="option-Interpretation"]'
  public static readonly resultAttribute = '[data-testid="option-Result"]'
  public static readonly valueSetSelector = '[data-testid="value-set-selector"]'
  public static readonly ABEMBDiathesisValue = '[data-testid="option-2.16.840.1.113883.3.3157.4036"]'
  public static readonly attributeType = '[id="type-select"]'
  public static readonly quantityType = '[data-testid="option-Quantity"]'
  public static readonly quantityValueInput = '[data-testid="quantity-value-input-quantity"]'
  public static readonly quantityUnitInput = '[data-testid="quantity-unit-input-quantity-input"]'
  public static readonly attributeChip = 'tbody > tr > :nth-child(3)'
  public static readonly codeSystemSelector = '[id="code-system-selector"]'
  public static readonly codeLOINCValue = '[data-testid="code-system-option-LOINC"]'
  public static readonly codeSystemValueSelector = '[data-testid="code-selector"]'
  public static readonly codeSystemOptionValue = '[data-testid="option-112648003"]'
  public static readonly codeSelector = '[id="code-selector"]'

  //Pagination
  public static readonly paginationNextButton = '[data-testid="NavigateNextIcon"]'
  public static readonly paginationPreviousButton = '[data-testid=NavigateBeforeIcon]'
  public static readonly paginationLimitSelect = '#pagination-limit-select'
  public static readonly paginationLimitEquals25 = '[data-value="25"]'
  public static readonly paginationLimitAll = '[data-value="All"]'
  public static readonly countVisibleTestCases = 'tr[data-testid*="test-case-row-"]'

  //QDM Test Case Negation tab and associated fields
  public static readonly negationTab = '[data-testid="sub-navigation-tab-negation_rationale"]'
  public static readonly valueSetDirectRefCode = '[id="value-set-selector"]'
  public static readonly valueSetOptionValue = '[data-testid="option-2.16.840.1.113883.3.117.1.7.1.93"]'

  // test case list Action Center
  public static readonly actionCenterDelete = '[data-testid="delete-action-btn"]'
  public static readonly actionCenterClone = '[data-testid="clone-action-btn"]'
  public static readonly actionCenterCopyToMeasure = '[data-testid="copy-action-btn"]'
  public static readonly actionCenterExport = 'form [data-testid="export-action-btn"]'
  public static readonly actionCenterMakeJsonMatchUi = '[data-testid="make-json-match-ui-action-btn"]'
  public static readonly actionCenterShiftDates = '[data-testid="shift-test-case-dates-action-btn"]'
  public static readonly actionCenterCopyTooltip = '[data-testid="copy-tooltip"]'
  public static readonly actionCenterExportTooltip = '[data-testid="export-tooltip"]'
  public static readonly actionCenterShiftDatesTooltip = '[data-testid="shift-test-case-dates-tooltip"]'

  // copy to modal
  public static readonly copyToSave = '[data-testid="copy-test-cases-continue-button"]'
  public static readonly makeJsonMatchUiContinueButton = '[data-testid="make-json-match-ui-continue-button"]'

  // left nav expand (means we are already collapsed)/collapse (means we are expanded/normal)
  public static readonly leftNavCollapse = '[data-testid="test-case-sidebar-collapse-icon"]'
  public static readonly leftNavExpand = '[data-testid="test-case-sidebar-expand-icon"]'
  public static readonly leftNavMenuList = '[data-testid="test-case-sidebar"]'

  public static readonly openDateCalculator = '[data-testid="editor-calculator-button"]'
  public static readonly calculatorTool = {
    durDiffTab: '[data-testid="duration-difference-tab"]',
    startDate: '[data-testid="start-date-input"]',
    endDate: '[data-testid="end-date-input"]',
    precision: '#precision-select',
    includeEndDateCheckbox: '#endDateInclusive',
    calculateDuration: '[data-testid="calculate-duration"]',
    durationResults: '[data-testid="duration-result"]',
    differenceResults: '[data-testid="difference-result"]',
    computedDateTab: '[data-testid="computed-date-tab"]',
    initialDate: '[data-testid="initial-date-input"]',
    addRadio: '[data-testid="add-subtract-option-radio-buttons-group"] input[type="radio"]:first',
    subtractRadio: '[data-testid="add-subtract-option-radio-buttons-group"] input[type="radio"]:last',
    dwmyInput: '[data-testid="precision-number-input"]',
    dwmyUnitsSelect: '[data-testid="precision-select"]',
    calculateDate: '[data-testid="calculate-computed-date"]',
    computedDateResults: '[data-testid="computed-date-result"]',
    copyComputedDate: '[data-testid="copy-computed-date"]',
    close: '[data-testid="calculation-close-button"]',
  }

  private static fixtureOwner(altUser?: boolean): FixtureOwner {
    return altUser ? 'selectedAltUser' : 'selectedUser'
  }

  public static getViewEditTestCaseButtonSelector(testCaseId: string): string {
    return `[data-testid="view-edit-test-case-button-${testCaseId}"]`
  }

  private static testCaseIdFixtureName(twoTestCases?: boolean): string {
    return twoTestCases ? 'testCaseId2' : 'testCaseId'
  }

  private static testCasePatientIdFixtureName(twoTestCases?: boolean): string {
    return twoTestCases ? 'testCasePId2' : 'testCasePId'
  }

  private static measureNumber(secondMeasure?: boolean, measureNumber = 0): number {
    return secondMeasure ? 2 : measureNumber
  }

  private static normalizeOverlayText(text: string): string {
    return text
      .replace(/\s+/g, ' ')
      .replace(/\. (?=[A-Z])/g, '.')
      .replace(/\.(?=[A-Z])/g, '.')
      .replace(/by(?=[A-Z])/g, 'by ')
      .trim()
  }

  public static assertTestCaseLockedModalMessage(expectedText: string): void {
    cy.get(this.testCaseLockedModalMessage).should('be.visible')
    cy.get(this.testCaseLockedModalMessageText).should(($message) => {
      const messageNode = $message.get(0)
      const rawText = messageNode?.innerText || messageNode?.textContent || $message.text()
      const actualText = this.normalizeOverlayText(String(rawText))
      const normalizedExpectedText = this.normalizeOverlayText(expectedText)
      expect(actualText, `actual test case modal text: ${actualText}`).to.contain(normalizedExpectedText)
    })
  }

  public static closeTestCaseLockedModalByX(): void {
    step('Close locked test case modal with X')
    cy.get(this.testCaseLockedModalCloseIcon).should('be.visible').click()
    cy.get(this.testCaseLockedModalMessage).should('not.exist')
  }

  public static closeTestCaseLockedModalByButton(): void {
    step('Close locked test case modal with Close button')
    cy.get(this.testCaseLockedModalCloseButton).should('be.visible').click()
    cy.get(this.testCaseLockedModalMessage).should('not.exist')
  }

  public static dismissTestCaseLockedModal(
    expectedText: string,
    closeMethod: TestCaseLockedModalCloseMethod = 'button'
  ): void {
    step('Assert locked test case modal message')
    this.assertTestCaseLockedModalMessage(expectedText)

    if (closeMethod === 'x') {
      this.closeTestCaseLockedModalByX()
      return
    }

    this.closeTestCaseLockedModalByButton()
  }

  public static qdmStratifiedMeasureObservationExpectedValue(index: number): string {
    return `[data-testid="strat-test-population-measurePopulationObservation-expected-${index}"]`
  }

  //This function grabs the data-testid value off of the view button and extracts the id out of it.
  //Then, it puts that id in a file. For added control, the optional "eleTableEntry" parameter can be
  //used to specify which entry we are wanting to grab the id off of. For example, if you have two entries
  //on the element table and you want to grab the id off of the second entry, then you would pass a simple 2
  //digit into the function call. If no value is given for this optional parameter, then it will assume the
  //value needs to be 1 -- the first entry in the table.
  public static grabElementId(eleTableEntry?: number): void {
    let attrData = ''
    let elemid = ''
    let elementId: string[] = []
    if (eleTableEntry === null || eleTableEntry === undefined) {
      eleTableEntry = 1
    }
    cy.get(TestCasesPage.qdmTCElementTable)
      .find('tr')
      .eq(eleTableEntry)
      .find('[class="MuiSpeedDial-root MuiSpeedDial-directionRight css-td7g9m"]')
      .then(($element) => {
        attrData = $element.attr('data-testid')!.toString().valueOf()
        return attrData
      })
      .then((attrData) => {
        elementId = attrData.split('-', 4)
        cy.log('The data-testid value is ' + attrData)
        console.log('The data-testid value is ' + attrData)
        cy.log(attrData)
        cy.log('The data-testid value is ' + attrData)
        console.log('The element id value is ' + elementId[2])
        cy.log(elementId[2])
        elemid = elementId[2].toString().valueOf()
        TestData.writeElementId(elemid)
      })
  }

  public static grabAddedId(eleTableEntry?: number): void {
    if (eleTableEntry === null || eleTableEntry === undefined) {
      eleTableEntry = 1
    }

    cy.get(TestCasesPage.compositeTCAddedTable)
      .find('tr')
      .eq(eleTableEntry)
      .find('[data-testid^="action-center-"]')
      .invoke('attr', 'data-testid')
      .then((attrData) => {
        expect(attrData).to.exist

        const elemid = attrData!.replace('action-center-', '')

        cy.log('The data-testid value is ' + attrData)
        cy.log('The element id value is ' + elemid)

        TestData.writeElementId(elemid)
      })
  }

  public static assertActionCenterCopyTooltip(): void {
    step('Assert Copy To action center tooltip label')
    cy.get(this.actionCenterCopyTooltip).should('have.attr', 'aria-label', 'Copy to Icon')
  }

  public static assertActionCenterExportTooltip(): void {
    step('Assert Export action center tooltip label')
    cy.get(this.actionCenterExportTooltip).should('have.attr', 'aria-label', 'Export Test case(s)')
  }

  public static assertActionCenterShiftDatesTooltip(): void {
    step('Assert Shift Dates action center tooltip label')
    cy.get(this.actionCenterShiftDatesTooltip).should('have.attr', 'aria-label', 'Shift test case dates')
  }

  /*
        this is functionally similar to the above grabElementId, but works with testCaseId
        the primary use-case for grabTestCaseId would be to prep for using testCaseAction()
    */
  public static grabTestCaseId(testCaseNumber: number): void {
    // ToDo: expand to allow option for testCaseId2

    let testCaseId: string

    cy.contains('td[data-testid*="caseNumber"]', testCaseNumber)
      .parent('tr')
      .find('button.qpp-c-button')
      .invoke('attr', 'data-testid')
      .then((idValue) => {
        testCaseId = idValue!.split('-')[5].toString().valueOf()
        TestData.writeTestCaseId(testCaseId)
      })
  }

  public static clickCreateTestCaseButton(): void {
    step('Click Create Test Case Button')
    //setup for grabbing the measure create call
    let measureID: string | null = null
    TestData.readMeasureId()
      .then((id) => {
        measureID = id
        cy.intercept('POST', '/api/measures/' + measureID + '/test-cases').as('testcase')
        this.clickVisibleEnabled(this.createTestCaseSaveButton, 50000)
        //saving testCaseId to file to use later
        cy.wait('@testcase', { timeout: 60000 }).then(({ response }) => {
          expect(response?.statusCode).to.eq(201)
          TestData.writeTestCaseId(response?.body.id)
          cy.log(response?.body.message)
        })
      })

    cy.get(this.createTestCaseDialog, { timeout: 60000 }).should('not.exist')
    cy.get(EditMeasurePage.testCasesTab).should('have.attr', 'aria-selected', 'true')
  }

  public static grabValidateTestCaseNumber(testCaseNumber: number): void {
    cy.get('[data-testid="test-case-title-0_caseNumber"]').should('be.visible')
    cy.get('[data-testid="test-case-title-0_caseNumber"]')
      .invoke('text')
      .then((visibleNumber) => {
        expect(visibleNumber).to.include(testCaseNumber)
      })
  }

  public static grabValidateTestCaseTitleAndSeries(testCaseTitle: string, testCaseSeries: string): void {
    cy.get('[data-testid="test-case-title-0_series"]', { timeout: 30000 })
      .should('be.visible')
      .and('contain.text', testCaseSeries)

    cy.get('[data-testid="test-case-title-0_title"]', { timeout: 30000 })
      .should('be.visible')
      .and('contain.text', testCaseTitle)
  }
  //Similar to our other action functions for test cases and measures,
  //this function gives it's user the ability to pass a required text that
  //indicates one of the available actions that can be done on an element(ie: Edit, Clone, Delete)
  //**NOTE**: Before this function can be called, the grabElementId(eleTableEntry) function must be called, first.
  public static qdmTestCaseElementAction(action: string): void {
    TestData.readElementId()
      .then((fileContents) => {
        const actionCenterSelector = `[data-testid="action-center-${fileContents}"]`
        switch (action.valueOf().toString().toLowerCase()) {
          case 'edit': {
            this.openQdmElementActionMenu(actionCenterSelector)
            this.clickQdmElementAction(`[data-testid="edit-element-${fileContents}"]`)
            break
          }
          case 'clone': {
            this.openQdmElementActionMenu(actionCenterSelector)
            this.clickQdmElementAction(`[data-testid="clone-element-${fileContents}"]`)
            break
          }
          case 'delete': {
            this.openQdmElementActionMenu(actionCenterSelector)
            this.clickQdmElementAction(`[data-testid="delete-element-${fileContents}"]`)
            break
          }
          default: {
          }
        }
      })
  }

  public static compositeTestCaseAddedAction(action: string): void {
    TestData.readElementId()
      .then((fileContents) => {
        // Click tooltip first
        this.clickVisibleEnabled(`[data-testid="action-center-tooltip-${fileContents}"]`, 30000)

        switch (action.toLowerCase()) {
          case 'edit':
            this.clickVisibleEnabled(`[data-testid="action-center-${fileContents}_Edit"]`, 30000)
            break

          case 'clone':
          case 'copy':
            this.clickVisibleEnabled(`[data-testid="action-center-${fileContents}_Clone"]`, 30000)
            break

          case 'delete':
          case 'remove':
            this.clickVisibleEnabled(`[data-testid="action-center-${fileContents}_Remove"]`, 30000)
            break

          default:
            throw new Error(`Unsupported action: ${action}`)
        }
      })
  }

  public static createTestCase(
    testCaseTitle: string,
    testCaseDescription: string,
    testCaseSeries: string,
    testCaseJson?: string,
    handleElementsTab?: boolean,
    useNativeJsonClear = false,
  ): void {
    step(
      'Create a Test Case with Title: ' +
        testCaseTitle +
        ', Description: ' +
        testCaseDescription +
        ', Series: ' +
        testCaseSeries +
        (testCaseJson ? ', and JSON: ' + testCaseJson : ''),
    )
    //Navigate to Test Cases page and add Test Case details
    this.openTestCasesTabAndWaitForList()
    this.clickVisibleEnabled(this.newTestCaseButton, 35000)

    cy.get(this.createTestCaseDialog).should('exist')
    cy.get(this.createTestCaseDialog).should('be.visible')

    cy.get(this.createTestCaseTitleInput).should('exist')
    Utilities.waitForElementVisible(this.createTestCaseTitleInput, 30000)
    Utilities.waitForElementEnabled(this.createTestCaseTitleInput, 30000)
    cy.get(this.createTestCaseGroupInput).should('exist')
    cy.get(this.createTestCaseGroupInput).should('be.visible')
    cy.get(this.createTestCaseGroupInput).type(testCaseSeries).type('{enter}')
    cy.get(this.createTestCaseTitleInput).type(testCaseTitle.toString())
    cy.get(this.createTestCaseDescriptionInput).should('exist')
    cy.get(this.createTestCaseDescriptionInput).should('be.visible')
    cy.get(this.createTestCaseDescriptionInput).should('be.enabled')
    cy.get(this.createTestCaseDescriptionInput).focus()
    cy.get(this.createTestCaseDescriptionInput).type(testCaseDescription)

    this.clickCreateTestCaseButton()

    //Verify created test case Title and Series exists on Test Cases Page
    this.grabValidateTestCaseTitleAndSeries(testCaseTitle, testCaseSeries)

    cy.log('Test Case created successfully')

    if (testCaseJson) {
      if (handleElementsTab) {
        cy.intercept('PUT', '/api/fhir/cql/relevant-elements').as('qiCoreRelevantElements')
      }

      //edit test test case
      this.clickEditforCreatedTestCase()

      if (handleElementsTab) {
        cy.wait('@qiCoreRelevantElements', { timeout: 60000 })
          .its('response.statusCode')
          .should('eq', 200)
      }

      this.editTestCaseJson(testCaseJson, true, useNativeJsonClear)

      this.activateTab(this.detailsTab, 30000)

      //Save edited / updated to test case
      this.clickVisibleEnabled(this.editTestCaseSaveButton, 30000)
      Utilities.waitForElementDisabled(this.editTestCaseSaveButton, 9500)
      cy.log('JSON added to test case successfully')

      this.returnToTestCasesList(this.newTestCaseButton)
    }
  }

  public static editTestCaseJson(testCaseJson: string, navigateToJsonTab = false, useNativeClear = false): void {
    if (navigateToJsonTab) {
      this.openJsonTab()
    }

    this.waitForJsonEditorReady()

    if (useNativeClear) {
      MonacoEditor.replaceDocumentAfterNativeClear(TestCasesPage.monacoJsonEditorSurface, testCaseJson)
      return
    }

    MonacoEditor.replaceDocument(TestCasesPage.monacoJsonEditorSurface, testCaseJson)
  }

  public static openJsonTab(): void {
    cy.get('body').then(($body) => {
      if ($body.find(TestCasesPage.topJsonTab).length) {
        this.activateTab(TestCasesPage.topJsonTab, 30000)
        cy.get(TestCasesPage.topJsonTab).should('have.attr', 'aria-selected', 'true')
      }

      this.waitForJsonEditorReady()
    })
  }

  public static waitForJsonEditorReady(): void {
    cy.get(TestCasesPage.monacoJsonEditorSurface).should('be.visible')
  }

  public static assertJsonEditorText(...expectedText: string[]): void {
    MonacoEditor.assertRenderedText(TestCasesPage.monacoJsonEditorSurface, ...expectedText)
  }

  public static saveTestCaseAndWait(options: {
    expectedPopulationValues?: Record<string, string>
  } = {}): void {
    const { expectedPopulationValues } = options

    cy.intercept('PUT', '/api/measures/**/test-cases/**').as('saveTestCase')

    cy.get(this.editTestCaseSaveButton)
      .should('be.visible')
      .should('be.enabled')
      .click()

    cy.wait('@saveTestCase', { timeout: 60000 }).then(({ request, response }) => {
      expect(response?.statusCode, 'test-case save response').to.be.oneOf([200, 202])

      if (expectedPopulationValues) {
        const populationValues = request.body?.groupPopulations?.flatMap((group: {
          populationValues?: Array<{ name: string; expected?: string | number | null }>
        }) => group.populationValues ?? []) ?? []

        Object.entries(expectedPopulationValues).forEach(([name, expected]) => {
          const population = populationValues.find((value: { name: string }) => value.name === name)
          expect(population, `saved ${name} population`).to.exist
          expect(String(population?.expected), `saved ${name} expected value`).to.eq(expected)
        })
      }
    })

    Utilities.waitForElementDisabled(this.editTestCaseSaveButton, 30000)
  }

  public static runTestCaseAndWaitForCompletion(runButtonSelector = this.runTestButton): void {
    cy.intercept('POST', '**/test-cases/**').as('runTestCase')

    cy.get(runButtonSelector)
      .should('be.visible')
      .should('be.enabled')
      .click()

    cy.wait('@runTestCase', { timeout: 105000 })
      .its('response.statusCode')
      .should('be.oneOf', [200, 201, 202])
  }

  public static openTestCasesTabAndWaitForList(): Cypress.Chainable<void> {
    cy.intercept({ method: 'GET', url: /\/api\/measures\/[^/]+\/test-cases(?:\/list)?(?:\?.*)?$/ }).as('testCaseList')

    this.openTestCasesTab(this.testCaseListTable)

    return cy.wait('@testCaseList', { timeout: 60000 })
      .its('response.statusCode')
      .should('eq', 200)
      .then(() => undefined)
  }

  public static waitForValidationComplete(testCaseTitle?: string, maxAttempts = 24): Cypress.Chainable<null> {
    if (testCaseTitle) {
      cy.intercept({ url: /\/api\/measures\/[^/]+\/test-cases(?:\/list)?(?:\?.*)?$/ }).as('testCaseValidationList')
    }

    return this.waitForValidationCompleteAttempt(testCaseTitle, 0, maxAttempts)
  }

  private static waitForValidationCompleteAttempt(
    testCaseTitle: string | undefined,
    attempt: number,
    maxAttempts: number,
  ): Cypress.Chainable<null> {
    const refreshValidationList = testCaseTitle
      ? cy.reload()
        .wait('@testCaseValidationList', { timeout: 60000 })
        .then(({ response }) => {
          expect(response?.statusCode, 'test-case validation list response').to.eq(200)

          const testCases = Array.isArray(response?.body) ? response.body : response?.body?.testCases
          const testCase = testCases?.find((item: { title?: string }) => item.title === testCaseTitle)
          expect(testCase, `test case "${testCaseTitle}" in validation response`).to.exist

          const outcome = testCase?.hapiOperationOutcome
          const validationInProgress = ['Pending', 'Validating'].includes(testCase.validationStatus)
          if (!validationInProgress && (outcome?.successful === false || (outcome?.code ?? 0) >= 400)) {
            const diagnostics = outcome.outcomeResponse?.issue
              ?.map((issue: { diagnostics?: string }) => issue.diagnostics)
              .filter(Boolean)
              .join(' | ')
            const details = [
              `validationStatus: ${testCase.validationStatus ?? 'unknown'}`,
              `hapiOperationOutcome.code: ${outcome.code ?? 'unknown'}`,
              `message: ${outcome.message ?? 'unknown'}`,
              `validationTaskId: ${testCase.validationTaskId ?? 'unknown'}`,
              diagnostics ? `diagnostics: ${diagnostics}` : undefined,
            ].filter(Boolean).join('\n')

            if (testCase.validationStatus === 'Valid') {
              cy.log(`Test-case JSON validation completed as Valid for "${testCaseTitle}" despite HAPI diagnostics:\n${details}`)
              return cy.wrap(null, { log: false })
            }

            throw new Error(`Test-case JSON validation failed for "${testCaseTitle}":\n${details}`)
          }

          return cy.wrap(null, { log: false })
        })
      : cy.wrap(null, { log: false })

    return refreshValidationList.then(() => cy.get(this.testCaseListValidationPercTab, { timeout: 30000 })
      .invoke('text')
      .then((validationText) => {
        if (validationText.includes('100%')) {
          return cy.wrap(null, { log: false })
        }

        if (attempt >= maxAttempts) {
          throw new Error(
            `Test-case validation did not reach 100% after ${maxAttempts} retries. Last value: "${validationText}"`,
          )
        }

        // Validation is asynchronous after a measure-group update. Refresh the
        // list so each poll observes a new server response rather than stale UI.
        // quality-audit-ignore fixed waits - intentional polling interval between server-backed validation refreshes
        return cy.wait(5000)
          .then(() => this.waitForValidationCompleteAttempt(testCaseTitle, attempt + 1, maxAttempts))
          .then(() => null)
      }))
  }

  public static executeTestCasesAndWaitForCompletion(): void {
    cy.intercept('POST', '**/test-cases/**').as('executeTestCases')

    cy.get(this.executeTestCaseButton)
      .should('be.visible')
      .should('be.enabled')
      .click()

    cy.wait('@executeTestCases', { timeout: 105000 })
      .its('response.statusCode')
      .should('be.oneOf', [200, 201, 202])
  }

  public static assertTestCaseStatus(title: string, expectedStatus: 'Pass' | 'Fail' | 'Invalid'): void {
    cy.contains(`${this.testCaseListTable} tr`, title, { timeout: 60000 })
      .should('contain.text', expectedStatus)
  }

  public static updateTestCase(
    updatedTestCaseTitle: string,
    updatedTestCaseDescription: string,
    updatedTestCaseSeries: string,
  ): void {
    cy.intercept('PUT', '/api/measures/**/test-cases/**').as('saveTestCase')

    this.openDetailsTab(this.testCaseTitle)

    // Title
    cy.get(this.testCaseTitle).should('exist').and('be.visible').and('be.enabled')
    this.clearAndTypeStable(this.testCaseTitle, updatedTestCaseTitle)

    // Description
    this.clearAndTypeStable(this.testCaseDescriptionTextBox, updatedTestCaseDescription)

    // Series (avoid Enter → click option or blur to commit)
    Utilities.waitForElementVisible(this.createTestCaseGroupInput, 5000)

    // Try the autocomplete option-click path (uncomment the freeSolo fallback if needed)
    this.commitSeriesViaOptionClick(this.createTestCaseGroupInput, updatedTestCaseSeries, {
      // If options come from API, intercept before typing and pass the alias here:
      // searchAlias: '@seriesSearch'
    })
    // Fallback if your field is freeSolo/plain input:
    // this.commitSeriesFreeSolo(this.createTestCaseGroupInput, updatedTestCaseSeries);

    // Save (either becomes enabled, or you might have autosave—in either case we wait for PUT)
    cy.get(this.editTestCaseSaveButton, { timeout: 20000 })
      .should('be.visible')
      .should(($btn) => {
        const disabled = $btn.prop('disabled') || $btn.attr('aria-disabled') === 'true' || $btn.hasClass('Mui-disabled')
        expect(disabled, 'Save should be enabled').to.eq(false)
      })
      .click()

    cy.wait('@saveTestCase', { timeout: 60000 }).its('response.statusCode').should('be.oneOf', [200, 202])

    cy.get(this.successMsg, { timeout: 60000 }).each((msg) => {
      expect(msg.text()).to.be.oneOf([
        'Test case updated successfully!',
        'Test case updated successfully with errors in JSON',
        'Test case updated successfully with warnings in JSON',
        'Test case updated successfully! Test case validation has started running, please continue working in MADiE.',
      ])
    })

    cy.get(EditMeasurePage.testCasesTab).scrollIntoView()
    Utilities.waitForElementVisible(EditMeasurePage.testCasesTab, 30000)
    cy.get(EditMeasurePage.testCasesTab).click()

    this.grabValidateTestCaseTitleAndSeries(updatedTestCaseTitle, updatedTestCaseSeries)

    cy.log('Test Case updated successfully')
  }

  public static executeBooleanPassingTestCaseAndOpenHighlighting(
    options: {
      populationIndex?: number
      waitForRunButtonEnabledMs?: number
      waitForRunCompletionMs?: number
    } = {},
  ): void {
    const { populationIndex = 0, waitForRunButtonEnabledMs, waitForRunCompletionMs } = options

    this.openExpectedActualTab({ checkboxSelector: this.testCaseIPPExpected })

    Utilities.waitForElementVisible(this.testCaseIPPExpected, 35000)
    cy.get(this.testCaseIPPExpected).eq(populationIndex).scrollIntoView().check({ force: true })

    this.runTestCaseAndOpenHighlighting({
      waitForRunButtonEnabledMs,
      waitForRunCompletionMs,
    })
  }

  public static runTestCaseAndOpenHighlighting(
    options: {
      waitForRunButtonEnabledMs?: number
      waitForRunCompletionMs?: number
    } = {},
  ): void {
    const { waitForRunButtonEnabledMs, waitForRunCompletionMs } = options

    if (waitForRunButtonEnabledMs) {
      Utilities.waitForElementEnabled(this.runTestButton, waitForRunButtonEnabledMs)
    }

    cy.get(this.runTestButton).should('be.visible')
    cy.get(this.runTestButton).should('be.enabled')
    cy.get(this.runTestButton).click()

    if (waitForRunCompletionMs) {
      Utilities.waitForElementEnabled(this.runTestButton, waitForRunCompletionMs)
    }

    cy.get(this.tcHighlightingTab).should('exist')
    cy.get(this.tcHighlightingTab).should('be.visible')
    cy.get(this.tcHighlightingTab).click()
  }

  public static openExpectedActualTab(options: {
    checkboxSelector?: string
    readySelector?: string
  } = {}): void {
    const { checkboxSelector, readySelector } = options
    const selector = checkboxSelector ?? readySelector

    this.activateTab(this.tctExpectedActualSubTab, 35000)

    if (selector) {
      cy.get(selector).should('exist')
    }

    this.normalizeExpectedActualPopulationPanel({
      requirePanel: !selector,
    })
  }

  public static openTestCasesTab(readySelector?: string): void {
    cy.get(EditMeasurePage.testCasesTab, { timeout: 30000 })
      .should('not.have.attr', 'aria-disabled', 'true')
      .then(($tab) => {
        $tab[0].click()
      })

    if (readySelector) {
      cy.get(readySelector, { timeout: 35000 }).should('exist')
    }
  }

  public static returnToTestCasesList(readySelector?: string): void {
    cy.get(EditMeasurePage.testCasesTab, { timeout: 30000 })
      .should('not.have.attr', 'aria-disabled', 'true')
      .then(($tab) => {
        $tab[0].click()
      })

    if (readySelector) {
      cy.get(readySelector, { timeout: 35000 }).should('exist')
    }
  }

  public static openDetailsTab(readySelector?: string): void {
    this.activateTab(this.detailsTab, 30000)

    if (readySelector) {
      cy.get(readySelector, { timeout: 35000 }).should('be.visible')
    }
  }

  public static replaceTestCaseDetailsInput(selector: string, value: string): void {
    this.clearAndTypeStable(selector, value)
  }

  public static checkExpectedActualCheckbox(
    checkboxSelector: string,
    options: {
      index?: number
    } = {},
  ): void {
    const { index } = options

    this.normalizeExpectedActualPopulationPanel()
    const getCheckbox = () => {
      const checkbox = cy.get(checkboxSelector)
      return typeof index === 'number' ? checkbox.eq(index) : checkbox
    }

    getCheckbox()
      .should('exist')
      .should('be.visible')
      .should('be.enabled')

      .then(($checkbox) => {
        if (!$checkbox.is(':checked')) {
          getCheckbox().check({ scrollBehavior: 'center' })
        }
      })

    getCheckbox().should('be.checked')
  }

  public static checkExpectedActualCheckboxes(selections: Array<{
    selector: string
    index?: number
  }>): void {
    const checkedSelections: Array<{ selector: string; index?: number }> = []

    selections.forEach((selection) => {
      this.checkExpectedActualCheckbox(selection.selector, { index: selection.index })

      checkedSelections.push(selection)
      this.assertExpectedActualCheckboxesChecked(checkedSelections)
    })
  }

  public static assertExpectedActualCheckboxesChecked(selections: Array<{
    selector: string
    index?: number
  }>): void {
    selections.forEach(({ selector, index }) => {
      const checkbox = cy.get(selector)
      const expectedCheckbox = typeof index === 'number' ? checkbox.eq(index) : checkbox
      expectedCheckbox.should('be.checked')
    })
  }

  public static ensureExpectedActualCheckboxesAfterFhirExpansion(
    selections: Array<{ selector: string; index?: number }>,
    readySelectors: string[],
    attemptsRemaining = 3,
    waitForInitialExpansion = true,
  ): void {
    if (waitForInitialExpansion) {
      this.spyFhirExpectedActualTraffic()
    }

    const resetSelections = () => {
      selections.forEach((selection) => {
        const getCheckbox = () => {
          const checkbox = cy.get(selection.selector)
          return typeof selection.index === 'number' ? checkbox.eq(selection.index) : checkbox
        }

        getCheckbox().then(($checkbox) => {
          if ($checkbox.is(':checked')) {
            return getCheckbox().uncheck({ scrollBehavior: 'center' })
          }
        })

        getCheckbox().should('not.be.checked')
        getCheckbox().check({ scrollBehavior: 'center' })
        getCheckbox().should('be.checked')
      })
    }

    if (waitForInitialExpansion) {
      const firstSelection = selections[0]
      expect(firstSelection, 'FHIR expected-population selection').to.exist

      this.checkExpectedActualCheckbox(firstSelection.selector, { index: firstSelection.index })
      cy.wait('@fhirExpectedActualExpansion', { timeout: 60000 })
        .its('response.statusCode')
        .should('eq', 200)
    }

    const expectedActualPanelIsReady = () => {
      return cy.get('body').then(($body) => {
        const selectionsPersisted = selections.every((selection) => {
          const checkboxes = $body.find(selection.selector)
          const checkbox = typeof selection.index === 'number'
            ? checkboxes.eq(selection.index)
            : checkboxes
          return checkbox.is(':checked')
        })

        const inputsReady = readySelectors.every((selector) => {
          const input = $body.find(selector)
          return input.length > 0 && input.is(':visible') && !input.prop('disabled')
        })

        return selectionsPersisted && inputsReady
      })
    }

    // The expansion can replace the Expected/Actual controls. Reset each desired
    // selection until the post-expansion form exposes the required inputs.
    resetSelections()

    expectedActualPanelIsReady().then((ready) => {
      if (ready) {
        this.assertExpectedActualCheckboxesChecked(selections)
        readySelectors.forEach((selector) => {
          cy.get(selector).should('be.visible').and('be.enabled')
        })
        return
      }

      expect(attemptsRemaining, 'FHIR Expected/Actual controls should stabilize').to.be.greaterThan(1)
      this.ensureExpectedActualCheckboxesAfterFhirExpansion(
        selections,
        readySelectors,
        attemptsRemaining - 1,
        false,
      )
    })
  }

  public static spyFhirExpectedActualTraffic(): void {
    // Passive spies: these aliases make the FHIR refresh and the related API
    // calls visible in the runner without waiting on or changing their traffic.
    cy.intercept('PUT', '/api/terminology/value-sets/expansion/fhir').as('fhirExpectedActualExpansion')
    cy.intercept('GET', '/api/measures/**').as('fhirExpectedActualMeasureApi')
    cy.intercept('GET', '**/manifest/**').as('fhirExpectedActualManifestApi')
  }

  public static clickExpectedActualCheckbox(
    checkboxSelector: string,
    options: {
      index?: number
    } = {},
  ): void {
    const { index } = options

    this.normalizeExpectedActualPopulationPanel()
    const checkbox = cy.get(checkboxSelector)

    if (typeof index === 'number') {
      checkbox.eq(index).should('exist').should('be.visible').click({ scrollBehavior: 'center' })
      return
    }

    checkbox.should('exist').should('be.visible').click({ scrollBehavior: 'center' })
  }

  public static uncheckExpectedActualCheckbox(
    checkboxSelector: string,
    options: {
      index?: number
    } = {},
  ): void {
    const { index } = options

    this.normalizeExpectedActualPopulationPanel()
    const getCheckbox = () => {
      const checkbox = cy.get(checkboxSelector)
      return typeof index === 'number' ? checkbox.eq(index) : checkbox
    }

    getCheckbox()
      .should('exist')
      .should('be.checked')
      .should('be.visible')
      .uncheck({ scrollBehavior: 'center' })

    getCheckbox().should('not.be.checked')
  }

  public static typeExpectedActualValue(
    inputSelector: string,
    value: string,
    options: {
      clearFirst?: boolean
      index?: number
      assertValue?: boolean
    } = {},
  ): void {
    const { clearFirst = false, index, assertValue = true } = options

    this.normalizeExpectedActualPopulationPanel()
    const getInput = () => {
      const input = cy.get(inputSelector)

      return typeof index === 'number' ? input.eq(index) : input
    }
    getInput().should('exist').should('be.visible').should('be.enabled')

    // Qi Core can replace controlled inputs while the panel is settling. Re-query
    // after readiness so type() acts on the current node, not a detached subject.
    if (clearFirst) {
      getInput().type(`{selectAll}{backspace}${value}`, { scrollBehavior: 'center' })
    } else {
      getInput().type(value, { scrollBehavior: 'center' })
    }

    if (assertValue) {
      getInput().should('have.value', value)
    }
  }

  public static typeExpectedActualValues(values: Array<{
    selector: string
    value: string
    index?: number
    clearFirst?: boolean
  }>): void {
    const enteredValues: Array<{ selector: string; value: string; index?: number }> = []

    values.forEach((entry) => {
      this.typeExpectedActualValue(entry.selector, entry.value, {
        clearFirst: entry.clearFirst,
        index: entry.index,
      })
      enteredValues.push(entry)
      this.assertExpectedActualValues(enteredValues)
    })
  }

  public static clearExpectedActualValues(values: Array<{
    selector: string
    index?: number
  }>): void {
    values.forEach(({ selector, index }) => {
      this.normalizeExpectedActualPopulationPanel()
      const input = cy.get(selector)
      const expectedInput = typeof index === 'number' ? input.eq(index) : input

      expectedInput
        .should('exist')
        .should('be.visible')
        .should('be.enabled')
        .type('{selectAll}{backspace}', { scrollBehavior: 'center' })

      const clearedInput = cy.get(selector)
      const currentInput = typeof index === 'number' ? clearedInput.eq(index) : clearedInput
      currentInput.should('have.value', '')
    })
  }

  public static assertExpectedActualValues(values: Array<{
    selector: string
    value: string
    index?: number
  }>): void {
    values.forEach(({ selector, value, index }) => {
      const input = cy.get(selector)
      const expectedInput = typeof index === 'number' ? input.eq(index) : input
      expectedInput.should('have.value', value)
    })
  }

  public static toggleHighlightingResults(highlightingSectionSelector: string): void {
    cy.get(highlightingSectionSelector)
      .should('be.visible')
      .contains('Results')
      .first()
      .should('exist')
      .should('not.have.attr', 'aria-disabled', 'true')
      .then(($control) => {
        $control[0].click()
      })
  }

  private static normalizeExpectedActualPopulationPanel(options: {
    requirePanel?: boolean
  } = {}): void {
    const { requirePanel = false } = options

    if (requirePanel) {
      Utilities.waitForElementVisible(this.testCasePopulationList, 35000)
    }

    cy.get('body').then(($body) => {
      const panel = $body.find(this.testCasePopulationList)

      if (!panel.length) {
        return
      }

      cy.get(this.testCasePopulationList).then(($panel) => {
        const scrollContainers = [
          $panel[0] as HTMLElement,
          ...$panel.parents().toArray().map((element) => element as HTMLElement),
        ].filter((element) => element.scrollWidth > element.clientWidth)

        scrollContainers.forEach((element) => {
          element.scrollLeft = 0
        })
      })
    })
  }

  private static clickVisibleEnabled(selector: string, timeout = 20000): void {
    cy.get(selector, { timeout: 30000 })
      .scrollIntoView()
      .should('be.visible')
      .should('be.enabled')
      .click()
  }

  private static activateTestCaseRowButton(
    selector: string,
    expectedPath: string,
    attemptsRemaining = 3,
  ): void {
    cy.get(selector, { timeout: 30000 })
      .scrollIntoView()
      .should('be.visible')
      .should('be.enabled')
      .then(($button) => {
        $button[0].click()
      })

    cy.location('pathname', { timeout: 30000 }).then((pathname) => {
      if (pathname.includes(expectedPath)) {
        return
      }

      if (attemptsRemaining <= 1) {
        throw new Error(`Test case row action did not navigate to ${expectedPath}. Current path: ${pathname}`)
      }

      this.activateTestCaseRowButton(selector, expectedPath, attemptsRemaining - 1)
    })
  }

  private static activateTab(selector: string, timeout = 20000): void {
    cy.get(selector, { timeout })
      .should('not.have.attr', 'aria-disabled', 'true')
      .then(($tab) => {
        if ($tab.attr('aria-selected') !== 'true') {
          $tab[0].click()
        }
      })
  }

  private static clickVisible(selector: string, timeout = 20000): void {
    cy.get(selector, { timeout })
      .filter(':visible')
      .scrollIntoView()
    cy.get(selector, { timeout })
      .filter(':visible')
      .should('be.visible')
      .click()
  }

  public static openCodeSystemSelector(timeout = 20000): void {
    this.clickVisible(this.codeSystemSelector, timeout)
  }

  private static openQdmElementActionMenu(actionCenterSelector: string): void {
    cy.get(actionCenterSelector, { timeout: 50000 })
      .scrollIntoView()
      .should('be.visible')

    cy.get(actionCenterSelector, { timeout: 50000 })
      .find('button')
      .first()
      .should('be.visible')
      .and('be.enabled')
      .then(($button) => {
        $button[0].click()
      })
  }

  private static clickQdmElementAction(selector: string): void {
    cy.get(selector, { timeout: 55000 })
      .should('be.visible')
      .should('be.enabled')
      .then(($button) => {
        $button[0].click()
      })
  }

  // -----------------------------
  // PRIVATE STATIC HELPERS
  // -----------------------------

  /** Clear and type without pausing between controlled-input updates. */
  private static clearAndTypeStable(selector: string, value: string) {
    cy.get(selector, { timeout: 20000 })
      .should('be.visible')
      .should('be.enabled')
      .type(`{selectAll}{backspace}${value}`, { delay: 0 })
    cy.get(selector).should('have.value', value).blur()
  }

  /** Commit to a MUI-like Autocomplete by clicking option (no Enter to avoid bubbling) */
  private static commitSeriesViaOptionClick(
    inputWrapperSelector: string,
    series: string,
    opts: {
      listboxSelector?: string
      optionSelector?: string
      searchAlias?: `@${string}` | null
    } = {},
  ) {
    const {
      listboxSelector = '[role="listbox"], .MuiAutocomplete-listbox',
      optionSelector = '[role="option"], .MuiAutocomplete-option',
      searchAlias = null,
    } = opts

    // Many MUI inputs wrap an inner <input>. Try inner input first, fallback to the wrapper.
    const inputOrInner = `${inputWrapperSelector} input, ${inputWrapperSelector}`

    cy.get(inputOrInner, { timeout: 20000 })
      .should('be.visible')
      .should('be.enabled')
      .focus()
      .type('{selectAll}{del}')
      .should('have.value', '')
      .type(series, { delay: 0 })

    if (searchAlias) cy.wait(searchAlias, { timeout: 15000 })

    cy.get(listboxSelector, { timeout: 20000 }).should('be.visible')
    cy.get(listboxSelector)
      .find(optionSelector)
      .should('have.length.greaterThan', 0)
      .then(($opts) => {
        const exact = [...$opts].find((el) => el.textContent?.trim() === series)
        if (exact) {
          cy.wrap(exact).click({ force: true })
        } else {
          cy.contains(optionSelector, series, { matchCase: false }).first().click({ force: true })
        }
      })

    cy.get(inputOrInner).blur() // commit
  }

  /** For freeSolo/plain inputs: type and blur to commit (no Enter used) */
  private static commitSeriesFreeSolo(inputWrapperSelector: string, series: string) {
    const inputOrInner = `${inputWrapperSelector} input, ${inputWrapperSelector}`
    cy.get(inputOrInner, { timeout: 20000 })
      .should('be.visible')
      .should('be.enabled')
      .focus()
      .type('{selectAll}{del}')
      .should('have.value', '')
      .type(series)
      .should('have.value', series)
      .blur() // commit without Enter
  }

  public static clickEditforCreatedTestCase(
    secondTestCase?: boolean,
    readySelector = this.testCaseTitle,
    options: { openDetails?: boolean } = {},
  ): void {
    let callstackIntercepted = false

    cy.intercept('PUT', '/api/fhir/cql/callstacks', (req) => {
      callstackIntercepted = true
    }).as('callstacks')

    TestData.readTestCaseId(secondTestCase ? 2 : 0)
      .then((tcId) => {
        const buttonSelector = this.getViewEditTestCaseButtonSelector(tcId)

        this.openTestCasesTab(buttonSelector)
        this.activateTestCaseRowButton(buttonSelector, `/test-cases/${tcId}`)

        cy.then(() => {
          if (callstackIntercepted) {
            cy.wait('@callstacks', { timeout: 90000 })
          } else {
            cy.log('No callstack request detected, continuing...')
          }
        })

        cy.url({ timeout: 60000 }).should('include', `/test-cases/${tcId}`)
        if (options.openDetails === false) {
          cy.get(readySelector, { timeout: 35000 }).should('be.visible')
          return
        }

        this.openDetailsTab(readySelector)
      })
  }

  public static assertSelectedLockedTestCaseDropdownTooltip(expectedTooltip: string): void {
    step('Assert locked test case dropdown selected value tooltip')

    cy.get(this.testCaseNameDropdownLockedIcon)
      .should('be.visible')
      .trigger('mouseover', { force: true })

    cy.get(this.testCaseNameDropdownLockedIcon)
      .invoke('attr', 'aria-label')
      .then((ariaLabel) => {
        expect((ariaLabel ?? '').trim()).to.contain(expectedTooltip)
      })
  }

  public static assertLockedTestCaseDropdownOptionTooltip(optionText: string, expectedTooltip: string): void {
    step('Assert locked test case dropdown option tooltip')

    cy.get(this.testCaseNameDropdown).should('be.visible').click()
    cy.contains(this.testCaseNameDropdownOptions, optionText, { timeout: 30000 })
      .should('be.visible')
      .as('lockedTestCaseOption')

    cy.get('@lockedTestCaseOption').trigger('mouseover', { force: true })
    cy.get('@lockedTestCaseOption')
      .find('[data-testid="locked-icon"]')
      .should('be.visible')
      .trigger('mouseover', { force: true })
      .invoke('attr', 'aria-label')
      .then((ariaLabel) => {
        expect((ariaLabel ?? '').trim()).to.contain(expectedTooltip)
      })

    cy.get('body').then(($body) => {
      if ($body.find('.MuiTooltip-tooltip').length > 0) {
        LockedEntityValidation.assertVisibleTooltipText(expectedTooltip)
      }
    })
  }

  public static CreateTestCaseAPI(
    title: string,
    series: string,
    description: string,
    jsonValue?: string,
    secondMeasure?: boolean,
    twoTestCases?: boolean,
    altUser?: boolean,
    measureNumber?: number,
  ): string {
    const owner = this.fixtureOwner(altUser)
    const user = TestData.setupUserScope(owner)
    cy.log('Current user is: ' + user)
    const resolvedMeasureNumber = this.measureNumber(secondMeasure, measureNumber ?? 0)

    //Add Test Case to the Measure
    TestData.requestMeasureTestCase<any>(
      'POST',
      {
        name: 'TEST',
        series: series,
        title: title,
        description: description,
        json: jsonValue,
        hapiOperationOutcome: {
          code: 201,
          message: null,
          outcomeResponse: null,
        },
      } as any,
      {},
      owner,
      null,
      resolvedMeasureNumber
    ).then((response) => {
      expect(response.status).to.eql(201)
      expect(response.body.id).to.be.exist
      expect(response.body.series).to.eql(series)
      expect(response.body.title).to.eql(title)
      expect(response.body.description).to.eql(description)
      TestData.writeTestCaseId(response.body.id, twoTestCases ? 2 : 0, owner)
      TestData.writeTestCasePatientId(response.body.patientId, twoTestCases ? 2 : 0, owner)
    })
    return user
  }

  public static CreateQDMTestCaseAPI(
    title: string,
    series: string,
    description: string,
    jsonValue?: string,
    twoTestCases?: boolean,
    altUser?: boolean,
    measureNumber?: number,
  ): string {
    const owner = this.fixtureOwner(altUser)
    const user = TestData.setupUserScope(owner)

    //Add Test Case to the Measure
    TestData.requestMeasureTestCase<any>(
      'POST',
      {
        name: 'TEST',
        series: series,
        title: title,
        description: description,
        json: jsonValue,
      },
      {},
      owner,
      null,
      measureNumber ?? 0
    ).then((response) => {
      expect(response.status).to.eql(201)
      expect(response.body.id).to.be.exist
      expect(response.body.series).to.eql(series)
      //expect(response.body.json).to.eql(jsonValue)
      expect(response.body.title).to.eql(title)
      expect(response.body.description).to.eql(description)
      TestData.writeTestCaseId(response.body.id, twoTestCases ? 2 : 0, owner)
    })
    return user
  }

  public static ValidateValueAddedToTestCaseJson(ValueToBeAdded: string): void {
    this.assertJsonEditorText(ValueToBeAdded)
  }

  public static enterPatientDemographics(
    dob?: dateTimeISO,
    livingStatus?: string,
    race?: string,
    gender?: string,
    ethnicity?: string,
  ): void {
    if (livingStatus) {
      const livingStatusSelector = `[data-value="${livingStatus}"]`

      this.clickVisible(TestCasesPage.QDMLivingStatus, 50000)
      this.clickVisible(livingStatusSelector, 30000)
      cy.get(TestCasesPage.QDMLivingStatus).should('contain.text', livingStatus)
    }

    if (race) {
      this.clickVisible(TestCasesPage.QDMRace, 50000)
      cy.contains('[role="listbox"] [role="option"]', race, {
        matchCase: false,
        timeout: 50000,
      })
        .should('be.visible')
        .click()
      cy.get(TestCasesPage.editTestCaseSaveButton, { timeout: 30000 })
        .should('be.visible')
        .then(($saveButton) => {
          if (!$saveButton.is(':disabled')) {
            cy.wrap($saveButton).click()
            Utilities.waitForElementDisabled(TestCasesPage.editTestCaseSaveButton, 30000)
          }
        })
    }

    if (gender) {
      this.clickVisible(TestCasesPage.QDMGender, 30000)
      cy.contains('li[role="option"]', gender).click()
      cy.get(TestCasesPage.QDMGender).should('contain.text', gender)
    }

    if (ethnicity) {
      this.clickVisible(TestCasesPage.QDMEthnicity, 30000)
      cy.get('[role="listbox"]', { timeout: 30000 })
        .should('be.visible')
        .contains('[role="option"]', ethnicity, { matchCase: false })
        .should('be.visible')
        .click()
    }

    if (dob) {
      cy.get(TestCasesPage.QDMDob)
        .filter(':visible')
        .should('be.visible')
        .should('be.enabled')
        .should('not.have.attr', 'readonly')
      cy.get(TestCasesPage.QDMDob)
        .filter(':visible')
        .clear()
        .type(dob)
        .should('have.value', dob)
    }
  }

  // input the visible "Case #" value to have that test case's checkbox toggled from its current status
  public static checkTestCase(testCaseNumber: number): void {
    this.checkTestCaseRow('td[data-testid*="caseNumber"]', testCaseNumber)
  }

  public static checkTestCaseByTitle(testCaseTitle: string): void {
    this.checkTestCaseRow('td[data-testid*="_title"]', testCaseTitle)
  }

  private static checkTestCaseRow(cellSelector: string, cellValue: string | number, attempt = 1): void {
    const maxAttempts = 3
    const row = () => cy.contains(cellSelector, cellValue).parent('tr')
    const checkbox = () => row().find('input[type="checkbox"]')

    row()
      .scrollIntoView()
      .should('be.visible')

    checkbox()
      .should('be.visible')
      .then(($checkbox) => {
        if (!$checkbox.is(':checked')) {
          checkbox().check()
        }
      })

    checkbox()
      .then(($checkbox) => {
        if ($checkbox.is(':checked')) {
          return
        }

        if (attempt >= maxAttempts) {
          expect($checkbox, `Test case row "${cellValue}" checkbox`).to.be.checked
          return
        }

        this.checkTestCaseRow(cellSelector, cellValue, attempt + 1)
      })
  }

  /*
        actionCenter() assumes that you have already applied the correct
        set of checkmarks for your test scenario
    */
  public static actionCenter(action: TestCaseAction) {
    switch (action) {
      case TestCaseAction.clone:
        let originalCount: number

        cy.get('[data-testid="test-case-title-0_caseNumber"]')
          .invoke('text')
          .then((maxCaseNumber) => {
            originalCount = Number(maxCaseNumber)
          })

        cy.get(TestCasesPage.actionCenterClone).should('be.enabled').click()
        Utilities.waitForElementVisible(EditMeasurePage.successMessage, 2500)

        cy.get('[data-testid="test-case-title-0_caseNumber"]')
          .invoke('text')
          .then((newMaxNumber) => {
            expect(originalCount + 1).eq(Number(newMaxNumber))
          })
        break

      case TestCaseAction.copyToMeasure:
        cy.get(TestCasesPage.actionCenterCopyToMeasure).should('be.enabled').click()

        TestData.readMeasureId()
          .then((id) => {
            Utilities.waitForElementVisible(MeasuresPage.measureListTitles, 60000)
            cy.get('[data-testid="measure-name-' + id + '_select"]')
              .find('input')
              .focus()
              .check()
          })
        cy.get(TestCasesPage.copyToSave).scrollIntoView().click()
        break

      case TestCaseAction.delete:
        cy.get(TestCasesPage.actionCenterDelete).should('be.enabled').click()
        cy.get(CQLEditorPage.deleteContinueButton).click()
        Utilities.waitForElementVisible(EditMeasurePage.successMessage, 2500)
        break

      case TestCaseAction.exportCollection:
        cy.get(TestCasesPage.actionCenterExport).should('be.enabled').click()
        cy.get(TestCasesPage.exportCollectionTypeOption).should('be.visible').click()
        Utilities.waitForElementVisible(EditMeasurePage.successMessage, 7500)
        break

      case TestCaseAction.exportTransaction:
        cy.get(TestCasesPage.actionCenterExport).should('be.enabled').click()
        cy.get(TestCasesPage.exportTransactionTypeOption).should('be.visible').click()
        Utilities.waitForElementVisible(EditMeasurePage.successMessage, 7500)
        break

      // ToDo: maybe add exportQrda & exportExcel here, if it seems worthwhile

      case TestCaseAction.shiftDates:
        // still coming, tbd
        break
    }
  }
}
