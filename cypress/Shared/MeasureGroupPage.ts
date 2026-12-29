import { MeasuresPage } from './MeasuresPage'
import { EditMeasurePage } from './EditMeasurePage'
import { CQLEditorPage } from './CQLEditorPage'
import { Utilities } from './Utilities'
import { TestCasesPage } from './TestCasesPage'
import { v4 as uuidv4 } from 'uuid'
import { Stratification } from '@madie/madie-models'
import { OktaLogin } from './OktaLogin'
import { FixtureOwner, MeasureGroupBody, TestData } from './TestData'
import { Toasts } from './Toasts'
import { MonacoEditor } from './MonacoEditor'

export enum MeasureType {
    outcome = 'Outcome',
    patientReportedOutcome = 'Patient Reported Outcome',
    process = 'Process',
    structure = 'Structure'
}
export enum PopulationBasis {
    boolean = 'boolean',
    encounter = 'Encounter',
    episode = 'Episode',
    procedure = 'Procedure',
    observation = 'Observation'
}
export enum MeasureScoring {
    Cohort = 'Cohort',
    ContinousVariable = 'Continuous Variable',
    Proportion = 'Proportion',
    Ratio = 'Ratio'
}
// valid for proportion, cohort, ratio
export type MeasureGroups = {
    initialPopulation: string
    denominator?: string
    numerator?: string
    denomExclusion?: string
    numExclusion?: string
    denomException?: string
    denomObservation?: string
    numObservation?: string
}
export type CVGroups = {
    initialPopulation: string
    measurePopulation: string
    measurePopExclusion?: string
    observation?: MeasureObservations
}
export type MeasureObservations = {
    aggregateMethod: string
    criteriaReference?: string
    definition: string
    id?: string
    description?: string
}

export class MeasureGroupPage {
    private static readonly testCaseExecutionCqlFixture = 'cypress/fixtures/CQLForTestCaseExecution.txt'

    public static readonly popBasisField = '[id="populationBasis"]'
    public static readonly pcErrorAlertToast = '[data-testid="population-criteria-error"]'

    //QDM population criteria
    public static readonly QDMPopulationCriteria1 = '[data-testid="leftPanelMeasureInformation-MeasureGroup1"]'
    public static readonly QDMPopulationCriteria2 = '[data-testid="leftPanelMeasureInformation-MeasureGroup2"]'
    public static readonly QDMPopCriteria1Desc = '[data-testid="group-description-rich-text-editor"]'
    public static readonly QDMPopCriteria2IP = '[id="population-select-initial-population-select"]'
    public static readonly QDMPopCriteria1IPDesc = '[data-testid="populations-0-description-text"]'
    public static readonly QDMAddPopCriteriaBtn = '[data-testid="add-measure-group-button"]'
    public static readonly QDMIPPCHelperText = '[data-testid="population-select-initial-population-select-helper-text"]'

    //QDM Supplemental Data Elements and Risk Adjustment variables
    public static readonly QDMSupplementalDataElementsTab = '[id="sideNavMeasurePopulationsSupplementalData"]'
    public static readonly QDMSupplementalDataDescriptionTextBox =
        '[data-testid="supplemental-data-description-rich-text-editor"]'
    public static readonly readOnlyQDMSDEDescription = 'supplementalDataDescription'
    public static readonly QDMSupplementalDataDefinitionSelect = '[data-testid=ArrowDropDownIcon]'
    public static readonly readOnlyQDMSDEDefinition = '#supplemental-data'
    public static readonly QDMSupplementalDataElementsListBox = '[id="supplemental-data-listbox"]'
    public static readonly QDMSaveSupplementalDataElements = '[data-testid="measure-Supplemental Data-save"]'
    public static readonly QDMSupplementalDataDefinitionTextBox = '[id="supplemental-data"]'
    public static readonly QDMRiskAdjustmentDescriptionTextBox =
        '[data-testid="risk-adjustment-description-rich-text-editor"]'
    public static readonly readOnlyQDMRiskAdjDescription = '#riskAdjustmentDescription'
    public static readonly QDMRiskAdjustmentDefinitionTextBox = '[id="risk-adjustment"]'

    //mismatch CQL error
    public static readonly CQLPCMismatchError = '[class="madie-alert error"]'

    //CQL has errors message
    public static readonly CQLHasErrorMsg = '[data-testid="error-alerts"]'

    //tabs on Measure Group page
    public static readonly populationTab = '[data-testid="populations-tab"]'
    public static readonly stratificationTab = '[data-testid="stratifications-tab"]'
    public static readonly reportingTab = '[data-testid="reporting-tab"]'

    //stratification fields
    public static readonly stratOne = '[id="Stratification-select-1"]'
    public static readonly stratTwo = '[id="Stratification-select-2"]'
    public static readonly stratThree = '[id="Stratification-select-3"]'
    public static readonly stratFour = '[id="Stratification-select-4"]'
    public static readonly stratificationErrorMsg = '[data-testid="association-select-1-helper-text"]'

    public static readonly stratAssociationOne = '[id="association-select-1"]'
    public static readonly stratAssociationTwo = '[id="association-select-2"]'
    public static readonly stratAssociationThree = '[id="association-select-3"]'
    public static readonly stratAssociationFour = '[id="association-select-4"]'

    public static readonly stratDescOne = '[data-testid="stratifications[0].description-rich-text-editor-content"]'
    public static readonly stratDescTwo = '[data-testid="stratifications[1].description-rich-text-editor-content"]'
    public static readonly stratDescThree = '[data-testid="stratifications[2].description-rich-text-editor-content"]'
    public static readonly stratDescFour = '[data-testid="stratifications[3].description-rich-text-editor-content"]'

    public static readonly addStratButton = '[data-testid="add-strat-button"]'
    public static readonly removeStratButton = '[data-testid="remove-strat-button"]'

    //Ratio specific -- Add and Delete Initial Population(s)
    public static readonly addSecondInitialPopulationLink = '[data-testid="add_populations[0].definition"]'
    public static readonly firstInitialPopulationSelect = '[id="population-select-initial-population-1-select"]'
    public static readonly secondInitialPopulationSelect = '[id="population-select-initial-population-2-select"]'
    public static readonly deleteSecondInitialPopulation = '[data-testid="remove_populations[1].definition"]'
    public static readonly lblSecondInitialPopulation = '[id="population-select-initial-population-2-label"]'
    public static readonly lblFirstIpAssociation = '[data-testid="Initial Population 1"]'
    public static readonly rdioFirstDenom = '[data-testid="Initial Population 1-Denominator"]'
    public static readonly rdioFirstNum = '[data-testid="Initial Population 1-Numerator"]'
    public static readonly lblSecondIpAssociation = '[data-testid="Initial Population 2"]'
    public static readonly rdioSecondNum = '[data-testid="Initial Population 2-Numerator"]'
    public static readonly rdioSecondDenom = '[data-testid="Initial Population 2-Denominator"]'

    //related to delete functionality for groups
    public static readonly deleteGroupbtn = '[data-testid="group-form-delete-btn"]'
    public static readonly deleteMeasureGroupModal = '[data-testid="delete-measure-group-dialog"]'
    public static readonly yesDeleteModalbtn = '[data-testid="delete-measure-group-modal-agree-btn"]'
    public static readonly keepGroupModalbtn = '[data-testid="delete-measure-group-modal-cancel-btn"]'
    public static readonly deleteMeasureGroupConfirmationMsg = '.MuiDialogContent-root > div'
    //Reporting tab fields
    public static readonly rateAggregation = '[data-testid="rateAggregation-rich-text-editor-content"]'
    public static readonly readOnlyRateAggregation = '#rateAggregation'
    public static readonly improvementNotationSelect = '[id="improvement-notation-select"]'
    // The outer `improvement-notation-description-rich-text-editor` is now just a wrapper
    // that includes a non-typeable toolbar; the actual contenteditable lives at the
    // `improvementNotationDescription-rich-text-editor-content` testid.
    public static readonly improvementNotationDescText =
        '[data-testid="improvementNotationDescription-rich-text-editor-content"]'
    public static readonly readOnlyImpNotationDescription = '#improvementNotationDescription'
    // When the flag "EnhancedTextFormatting" is removed, replace the below variable's value with that wheich is commented out
    public static readonly improvementNotationDescQiCore =
        '[data-testid="improvementNotationDescription-rich-text-editor-content"]'
    public static readonly improvementNotationValues = '[class="MuiList-root MuiList-padding MuiMenu-list css-ubifyk"]'
    public static readonly measureReportingSaveBtn = '[data-testid="measure-Reporting-save"]'

    //Measure Group Type
    public static readonly measureGroupTypeSelect = '[data-testid="measure-group-type-dropdown"]'
    public static readonly measureGroupTypeInput = '[data-testid="measure-group-type-input"]'
    public static readonly measureGroupTypeCheckbox = '[id="measure-group-type"]'
    public static readonly measureGroupTypeDropdownBtn = '[class="MuiBackdrop-root MuiBackdrop-invisible css-esi9ax"]'

    //Scoring drop-down box
    public static readonly measureScoringSelect = '[id="scoring-select"]' //'#scoring-select'
    public static readonly measureScoringCohort = '[data-testid="group-scoring-option-COHORT"]'
    public static readonly measureScoringProportion = '[data-testid="group-scoring-option-PROPORTION"]'
    public static readonly measureScoringRatio = '[data-testid="group-scoring-option-RATIO"]'
    public static readonly measureScoringCV = '[data-testid="group-scoring-option-CONTINUOUS_VARIABLE"]'
    public static readonly saveMeasureGroupDetails = '[data-testid="group-form-submit-btn"]'
    public static readonly discardMeasureGroupChanges = '[data-testid="group-form-discard-btn"]'

    //Populations
    public static readonly initialPopulationSelect = '[id="population-select-initial-population-select"]'
    public static readonly denominatorSelect = '[id="population-select-denominator-select"]'
    public static readonly denominatorExclusionSelect = '[id="population-select-denominator-exclusion-select"]'
    public static readonly denominatorExceptionSelect = '[id="population-select-denominator-exception-select"]'
    public static readonly numeratorSelect = '[id="population-select-numerator-select"]'
    public static readonly numeratorExclusionSelect = '[id="population-select-numerator-exclusion-select"]'
    public static readonly measurePopulationSelect = '[id="population-select-measure-population-select"]'
    public static readonly measurePopulationExclusionSelect =
        '[id="population-select-measure-population-exclusion-select"]'
    public static readonly measureObservationPopSelect = '[id="measure-observation-cv-obs"]'
    public static readonly measurePopulationOption = '[data-testid="select-option-measure-group-population"]'
    public static readonly populationMismatchErrorMsg = '[data-testid="Stratification-select-1-helper-text"]'
    public static readonly initialPopulationMismatchErrorMsg =
        '[data-testid="population-select-initial-population-select-helper-text"]'
    public static readonly measurePopulationMismatchErrorMsg =
        '[data-testid="population-select-measure-population-select-helper-text"]'
    public static readonly measurePopulationExclusionMismatchErrorMsg =
        '[data-testid="population-select-measure-population-exclusion-select-helper-text"]'

    //UCUM scoring unit
    public static readonly ucumScoringUnitSelect = '[data-testid="scoring-unit-text-input"]'
    public static readonly readOnlyScoringUnit = '#scoring-unit-text-input'

    //Measure Observations
    public static readonly addDenominatorObservationLink = '[data-testid="add-measure-observation-denominator"]'
    public static readonly denominatorObservation = '[id="measure-observation-denominator"]'
    public static readonly denominatorAggregateFunction = '[id="measure-observation-aggregate-denominator"]'
    public static readonly removeDenominatorObservation = '[data-testid="measure-observation-denominator-remove"]'
    public static readonly measureObservationSelect = '.MuiList-root'
    public static readonly aggregateFunctionCount = '[data-value="Count"]'
    public static readonly aggregateFunctionMaximum = '[data-value="Maximum"]'
    public static readonly aggregateFunctionDropdownList =
        '[class="MuiList-root MuiList-padding MuiMenu-list css-ubifyk"]'
    public static readonly addNumeratorObservationLink = '[data-testid="add-measure-observation-numerator"]'
    public static readonly numeratorObservation = '[id="measure-observation-numerator"]'
    public static readonly numeratorAggregateFunction = '[id="measure-observation-aggregate-numerator"]'
    public static readonly removeNumeratorObservation = '[data-testid="measure-observation-numerator-remove"]'

    //Continuous Variable Measure Observation
    public static readonly MOToCodeValue = '[data-value="ToCode"]'
    public static readonly MOBooleanFunctionValue = '[data-value="booleanFunction"]'

    public static readonly cvMeasureObservation = '[id="measure-observation-cv-obs"]'
    public static readonly cvAggregateFunction = '[id="measure-observation-aggregate-cv-obs"]'

    //add measure group
    public static readonly addMeasureGroupButton = '[data-testid="add-measure-group-button"]'

    public static openNewMeasureGroupForm(): void {
        cy.get('body').then(($body) => {
            if ($body.find(this.addMeasureGroupButton).is(':visible')) {
                cy.get(this.addMeasureGroupButton).click()
            }
        })
    }

    //update measure group
    public static readonly updateMeasureGroupConfirmationMsg = '.MuiDialogContent-root > div'
    public static readonly popUpConfirmationModal =
        '[class="MuiPaper-root MuiPaper-elevation MuiPaper-rounded MuiPaper-elevation24 MuiDialog-paper MuiDialog-paperScrollPaper MuiDialog-paperWidthSm MuiDialog-paperFullWidth css-mbdu2s"]'
    public static readonly scoreUpdateConfirmModal = '[data-testid="update-measure-group-scoring-dialog"]'
    public static readonly scoreUpdateMGConfirmMsg = '.MuiDialogContent-root'
    public static readonly updateMeasureGroupConfirmationBtn =
        '[data-testid="update-measure-group-scoring-modal-agree-btn"]'
    public static readonly updatePopulationBasisConfirmationBtn =
        '[data-testid="update-measure-group-pop-basis-modal-agree-btn"]'

    //additional measure groups (assuming they exist)
    public static readonly measureGroupOne = '[data-testid="leftPanelMeasureInformation-MeasureGroup1"]'
    public static readonly measureGroupTwo = '[data-testid="leftPanelMeasureInformation-MeasureGroup2"]'
    public static readonly measureGroupThree = '[data-testid="leftPanelMeasureInformation-MeasureGroup3"]'
    public static readonly measureGroupFour = '[data-testid="leftPanelMeasureInformation-MeasureGroup4"]'
    public static readonly measureGroupFive = '[data-testid="leftPanelMeasureInformation-MeasureGroup5"]'

    //population basis
    public static readonly popBasis = '[data-testid="populationBasis"]'
    public static readonly readonlyPopBasis = '#populationBasis'
    public static readonly popBasisOption = '#populationBasis-option-0'

    //Measure group description
    public static readonly measureGroupDescriptionBox = '[data-testid="groupDescription-rich-text-editor-content"]'

    //saved message
    public static readonly successfulSaveMeasureGroupMsg = '[data-testid="population-criteria-success"]'

    //left panel
    public static readonly leftPanelRiskAdjustmentTab = '#sideNavMeasurePopulationsRiskAdjustment'
    public static readonly leftPanelSupplementalDataTab = '#sideNavMeasurePopulationsSupplementalData'
    public static readonly leftPanelBaseConfigTab = '[data-testid="leftPanelMeasureBaseConfigurationTab"]'
    public static readonly qdmMeasureReportingTab = '[datatestid=leftPanelMeasureReportingTab]'

    //Composite Base Configuration fields
    public static readonly compositeScoring = '[data-testid="scoring-select"]'
    public static readonly compositeOpportunityOption = '[data-testid="opportunity-option"]'

    //QDM Base Configuration fields
    public static readonly qdmScoring = '[data-testid="scoring-select"]'
    public static readonly qdmScoringCohort = '[data-testid="scoring-option-COHORT"]'
    public static readonly qdmScoringRatio = '[data-testid="scoring-option-RATIO"]'
    public static readonly qdmScoringCV = '[data-testid="scoring-option-CONTINUOUS_VARIABLE"]'
    public static readonly qdmScoringProportion = '[data-testid="scoring-option-PROPORTION"]'
    public static readonly qdmType = '[id="base-configuration-types"]'
    public static readonly qdmPatientBasis = 'input[type="radio"]'
    public static readonly readOnlyPatientBasis = '#patient-basis'
    public static readonly qdmSDERadioButtons = '[data-testid="sde-option-radio-buttons-group"]'
    public static readonly qdmTypeOptionZero = '[id="base-configuration-types-option-0"]'
    public static readonly qdmTypeValuePill = '[class="MuiChip-label MuiChip-labelSmall css-b9zgoq"]'
    public static readonly qdmDirtyCheckDiscardModal = '[data-testid="discard-dialog"]'
    public static readonly qdmBCSaveButton = '[data-testid="measure-Base Configuration-save"]'
    public static readonly qdmBCSaveButtonSuccessMsg = '[data-testid="edit-base-configuration-success-text"]'
    public static readonly qdmTypeHelperText = '[data-testid="base-configuration-types-helper-text"]'
    public static readonly qdmScoringHelperText = '[data-testid="scoring-select-helper-text"]'
    public static readonly updatePatientBasisCancelBtn =
        '[data-testid=update-measure-group-patient-basis-modal-cancel-btn]'
    public static readonly updatePatientBasisContinueBtn =
        '[data-testid=update-measure-group-patient-basis-modal-agree-btn]'

    //QDM BC Scoring Change propmt
    public static readonly qdmChangeScoringCancel = '[data-testid="update-measure-group-scoring-modal-cancel-btn"]'
    public static readonly qdmChangeScoringSaveChanges = '[data-testid="update-measure-group-scoring-modal-agree-btn"]'

    //QDM Base Configuration alert
    public static readonly qdmBCCriteriaReqAlertMsg = '[data-testid="error-alerts"]'

    //Risk Adjustment variables
    public static readonly riskAdjustmentDefinitionSelect = '[data-testid="ArrowDropDownIcon"]'
    public static readonly riskAdjustmentDefinitionDropdown = '[id="risk-adjustment-listbox"]'
    public static readonly riskAdjustmentTextBox = '[class="risk-description"]'
    public static readonly cancelIcon = '[data-testid=CancelIcon]'
    public static readonly riskAdjustmentDescriptionTextBox =
        '[data-testid="riskAdjustmentDescription-rich-text-editor-content"]'
    public static readonly saveRiskAdjustments = '[data-testid="measure-Risk Adjustment-save"]'
    public static readonly riskAdjDropDown = '[data-testid="risk-adjustment-dropdown"]'

    //Supplemental data elements
    public static readonly supplementalDataDefinitionSelect = '#supplemental-data'
    public static readonly supplementalDataDefinitionDropdown = '#supplemental-data-listbox'
    public static readonly supplementalDataDefinitionDescriptionTextBox =
        '[data-testid="supplementalDataDescription-rich-text-editor-content"]'
    public static readonly saveSupplementalDataElements = '[data-testid="measure-Supplemental Data-save"]'
    public static readonly removeCloseDefinitionSelection = '[data-testid="CancelIcon"]'
    public static readonly discardChangesBtn = '[data-testid=cancel-button]'
    public static readonly discardChangesConfirmationMsg = '.MuiDialogContent-root'
    public static readonly supplementalDataDefinitionTextBox = '#supplementalDataElements'
    public static readonly ippIncludeInReportTypeField = '[data-testid="includeInReportType-container"] > :nth-child(1)'
    public static readonly ippIncludeInReportTypeDropdownList = '[class="MuiAutocomplete-listbox css-tkoe5p"]'
    public static readonly denomIncludeInReportTypeField =
        '[data-testid="includeInReportType-container"] > :nth-child(2)'

    private static fixtureOwner(altUser = false): FixtureOwner {
        return altUser ? 'selectedAltUser' : 'selectedUser'
    }

    private static createMeasureGroupApi(
        body: MeasureGroupBody,
        owner: FixtureOwner = 'selectedUser',
        groupNumber = 0,
        measureNumber = 0,
        fixtureName?: string
    ): string {
        const user = TestData.setupUserScope(owner)

        TestData.requestMeasureGroup('POST', body, measureNumber, {}, owner).then((response) => {
            expect(response.status).to.eql(201)
            const measureGroupId = response.body.id
            expect(measureGroupId).to.be.a('string').and.not.be.empty
            if (typeof measureGroupId !== 'string' || !measureGroupId) {
                throw new Error('Created measure group response did not include an id.')
            }
            if (fixtureName) {
                TestData.writeFixture(fixtureName, measureGroupId, owner)
                return
            }

            TestData.writeMeasureGroupId(measureGroupId, groupNumber, owner)
        })

        return user
    }

    public static createMeasureGroupforProportionMeasure(): void {
        //Click on Edit Measure
        MeasuresPage.actionCenter('edit')

        MeasureGroupPage.loadTestCaseExecutionCql()
        MeasureGroupPage.setMeasureGroupType()
        // this clears the previous step's dropdown
        cy.get(this.QDMPopCriteria1Desc).click()

        Utilities.dropdownSelect(MeasureGroupPage.measureScoringSelect, MeasureGroupPage.measureScoringProportion)
        Utilities.dropdownSelect(MeasureGroupPage.initialPopulationSelect, 'ipp')
        Utilities.dropdownSelect(MeasureGroupPage.denominatorSelect, 'denom')
        Utilities.dropdownSelect(MeasureGroupPage.denominatorExclusionSelect, 'denom')
        Utilities.dropdownSelect(MeasureGroupPage.denominatorExceptionSelect, 'ipp')
        Utilities.dropdownSelect(MeasureGroupPage.numeratorSelect, 'num')
        Utilities.dropdownSelect(MeasureGroupPage.numeratorExclusionSelect, 'num')

        cy.get(MeasureGroupPage.reportingTab).click()
        cy.get(MeasureGroupPage.improvementNotationSelect).click()
        cy.contains('Increased score indicates improvement').click()

        cy.get(this.saveMeasureGroupDetails).click()

        //validation successful save message
        cy.get(this.successfulSaveMeasureGroupMsg).should('exist')
        cy.get(this.successfulSaveMeasureGroupMsg).should(
            'contain.text',
            'Population details for this group saved successfully.'
        )
    }

    public static createMeasureGroupforRatioMeasure(): void {
        //Click on Edit Measure
        MeasuresPage.actionCenter('edit')

        MeasureGroupPage.loadTestCaseExecutionCql()
        MeasureGroupPage.setMeasureGroupType()

        cy.get(MeasureGroupPage.popBasisField).focus()

        Utilities.dropdownSelect(MeasureGroupPage.measureScoringSelect, MeasureGroupPage.measureScoringRatio)

        Utilities.dropdownSelect(MeasureGroupPage.initialPopulationSelect, 'ipp')
        Utilities.dropdownSelect(MeasureGroupPage.denominatorSelect, 'denom')
        Utilities.dropdownSelect(MeasureGroupPage.denominatorExclusionSelect, 'denom')
        Utilities.dropdownSelect(MeasureGroupPage.numeratorSelect, 'num')
        Utilities.dropdownSelect(MeasureGroupPage.numeratorExclusionSelect, 'num')

        cy.get(MeasureGroupPage.reportingTab).click()
        cy.get(MeasureGroupPage.improvementNotationSelect).click()
        cy.contains('Increased score indicates improvement').click()

        cy.get(this.saveMeasureGroupDetails).click()

        //validation successful save message
        cy.get(MeasureGroupPage.successfulSaveMeasureGroupMsg).should('exist')
        cy.get(MeasureGroupPage.successfulSaveMeasureGroupMsg).should(
            'contain.text',
            'Population details for this group saved successfully.'
        )
    }

    public static createMeasureGroupforContinuousVariableMeasure(): void {
        //Click on Edit Measure
        MeasuresPage.actionCenter('edit')

        MeasureGroupPage.loadTestCaseExecutionCql()
        MeasureGroupPage.setMeasureGroupType()
        Utilities.dropdownSelect(MeasureGroupPage.measureScoringSelect, MeasureGroupPage.measureScoringCV)

        Utilities.dropdownSelect(MeasureGroupPage.initialPopulationSelect, 'ipp')
        Utilities.dropdownSelect(MeasureGroupPage.measurePopulationSelect, 'denom')
        cy.get(MeasureGroupPage.cvMeasureObservation).click()
        cy.get(TestCasesPage.SelectionOptionChoice).should('exist')
        cy.get(TestCasesPage.SelectionOptionChoice).should('be.visible')
        Utilities.waitForElementVisible(MeasureGroupPage.MOBooleanFunctionValue, 20700)
        cy.get(MeasureGroupPage.MOBooleanFunctionValue).should('exist')
        cy.get(MeasureGroupPage.MOBooleanFunctionValue).should('be.visible')
        cy.get(MeasureGroupPage.MOBooleanFunctionValue).click()
        cy.get(MeasureGroupPage.cvAggregateFunction).click()
        cy.get(MeasureGroupPage.aggregateFunctionCount).click()

        cy.get(MeasureGroupPage.reportingTab).click()
        cy.get(MeasureGroupPage.improvementNotationSelect).click()
        cy.contains('Increased score indicates improvement').click()

        cy.get(this.saveMeasureGroupDetails).click()

        //validation successful save message
        cy.get(MeasureGroupPage.successfulSaveMeasureGroupMsg).should('exist')
        cy.get(MeasureGroupPage.successfulSaveMeasureGroupMsg).should(
            'contain.text',
            'Population details for this group saved successfully.'
        )
    }

    public static CreateProportionMeasureGroupAPI(
        measureNumber?: number,
        altUser?: boolean,
        PopIniPopP?: string,
        DenomExcl?: string,
        DenomExcep?: string,
        PopNumP?: string,
        NumerExcl?: string,
        PopDenomP?: string,
        popBasis?: string,
        groupNumber = 0,
        improvementNotation: string | null = 'Increased score indicates improvement'
    ): string {
        if (altUser === undefined || altUser === null) {
            altUser = false
        }
        const owner = this.fixtureOwner(altUser)
        let measureScoring = 'Proportion'

        if (popBasis == undefined || popBasis === null || popBasis == 'Boolean') {
            popBasis = 'boolean'
        }
        if (PopIniPopP == undefined || PopIniPopP === null) {
            PopIniPopP = 'Surgical Absence of Cervix'
        }
        if (PopNumP == undefined || PopNumP === null) {
            PopNumP = 'Surgical Absence of Cervix'
        }
        if (PopDenomP == undefined || PopDenomP === null) {
            PopDenomP = 'Surgical Absence of Cervix'
        }
        if (DenomExcl === undefined || DenomExcl === null) {
            DenomExcl = ''
        }
        if (DenomExcep === undefined || DenomExcep === null) {
            DenomExcep = ''
        }
        if (NumerExcl === undefined || NumerExcl === null) {
            NumerExcl = ''
        }

        if (measureNumber === undefined || measureNumber === null || measureNumber === 0) {
            measureNumber = 0
        }

        return this.createMeasureGroupApi(
            {
                scoring: measureScoring,
                populationBasis: popBasis,
                rateAggregation: '<p>test rA</p>',
                groupDescription: '<p>test gD</p>',
                populations: [
                    {
                        description: '<p>test IP P</p>',
                        id: uuidv4(),
                        name: 'initialPopulation',
                        definition: PopIniPopP
                    },
                    {
                        description: '<p>test d P</p>',
                        id: uuidv4(),
                        name: 'denominator',
                        definition: PopDenomP
                    },
                    {
                        description: '<p>test dE P</p>',
                        id: uuidv4(),
                        name: 'denominatorExclusion',
                        definition: DenomExcl
                    },
                    {
                        description: '<p>test dEx P</p>',
                        id: uuidv4(),
                        name: 'denominatorException',
                        definition: DenomExcep
                    },
                    {
                        description: '<p>test n P</p>',
                        id: uuidv4(),
                        name: 'numerator',
                        definition: PopNumP
                    },
                    {
                        description: '<p>test nE P</p>',
                        id: uuidv4(),
                        name: 'numeratorExclusion',
                        definition: NumerExcl
                    }
                ],
                scoringUnit: {
                    label: 'ml milliLiters',
                    value: {
                        code: 'ml',
                        name: 'milliLiters',
                        guidance: '',
                        system: 'https://clinicaltables.nlm.nih.gov/'
                    }
                },
                measureGroupTypes: ['Outcome'],
                stratifications: [],
                ...(improvementNotation === null ? {} : { improvementNotation })
            },
            owner,
            groupNumber,
            measureNumber,
            `measureGroupId${groupNumber > 0 ? groupNumber : ''}`
        )
    }

    public static CreateProportionMeasureGroupWithoutImprovementNotationAPI(
        measureNumber = 0,
        altUser = false,
        initialPopulation = 'ipp',
        numerator = 'num',
        denominator = 'denom'
    ): string {
        return this.CreateProportionMeasureGroupAPI(
            measureNumber,
            altUser,
            initialPopulation,
            '',
            '',
            numerator,
            '',
            denominator,
            undefined,
            0,
            null
        )
    }

    public static CreateRatioMeasureGroupAPI(
        twoMeasureGroups?: boolean,
        altUser?: boolean,
        PopIniPopP?: string,
        PopNumP?: string,
        PopDenomP?: string,
        popBasis?: string,
        PopDenomExclusionP?: string,
        PopNumExclusionP?: string
    ): string {
        const owner = this.fixtureOwner(altUser ?? false)
        let measureScoring = 'Ratio'
        if (popBasis == undefined || popBasis === null || popBasis == 'Boolean') {
            popBasis = 'boolean'
        }
        if (PopIniPopP == undefined || PopIniPopP === null) {
            PopIniPopP = 'Surgical Absence of Cervix'
        }
        if (PopNumP == undefined || PopNumP === null) {
            PopNumP = 'Surgical Absence of Cervix'
        }
        if (PopDenomP == undefined || PopDenomP === null) {
            PopDenomP = 'Surgical Absence of Cervix'
        }

        if (altUser === undefined || altUser === null) {
            altUser = false
        }

        return this.createMeasureGroupApi(
            {
                scoring: measureScoring,
                populationBasis: popBasis,
                populations: [
                    {
                        id: uuidv4(),
                        name: 'initialPopulation',
                        definition: PopIniPopP
                    },
                    {
                        id: uuidv4(),
                        name: 'denominator',
                        definition: PopDenomP
                    },
                    {
                        id: uuidv4(),
                        name: 'denominatorExclusion',
                        definition: PopDenomExclusionP ?? PopDenomP
                    },
                    {
                        id: uuidv4(),
                        name: 'numerator',
                        definition: PopNumP
                    },
                    {
                        id: uuidv4(),
                        name: 'numeratorExclusion',
                        definition: PopNumExclusionP ?? PopNumP
                    }
                ],
                measureGroupTypes: ['Outcome'],
                stratifications: [],
                improvementNotation: 'Increased score indicates improvement'
            },
            owner,
            twoMeasureGroups === true ? 2 : 0,
            twoMeasureGroups === true ? 2 : 0
        )
    }

    public static CreateTwoInitialPopulationRatioMeasureGroupAPI(
        initialPopulation: string,
        secondInitialPopulation: string,
        denominator: string,
        numerator: string,
        denominatorObservation: MeasureObservations,
        numeratorObservation: MeasureObservations
    ): string {
        const denominatorId = uuidv4()
        const numeratorId = uuidv4()

        return this.createMeasureGroupApi({
            scoring: MeasureScoring.Ratio,
            populationBasis: PopulationBasis.boolean,
            populations: [
                { id: uuidv4(), name: 'initialPopulation', definition: initialPopulation },
                { id: uuidv4(), name: 'initialPopulation', definition: secondInitialPopulation },
                { id: denominatorId, name: 'denominator', definition: denominator },
                { id: numeratorId, name: 'numerator', definition: numerator },
            ],
            measureObservations: [
                { id: uuidv4(), criteriaReference: denominatorId, ...denominatorObservation },
                { id: uuidv4(), criteriaReference: numeratorId, ...numeratorObservation },
            ],
            measureGroupTypes: ['Outcome'],
            stratifications: [],
            improvementNotation: 'Increased score indicates improvement',
        })
    }

    public static CreateCohortMeasureGroupAPI(
        twoMeasureGroups?: boolean,
        altUser?: boolean,
        PopIniPopP?: string,
        popBasis?: string,
        measureNumber?: number
    ): string {
        if (altUser === undefined || altUser === null) {
            altUser = false
        }
        const owner = this.fixtureOwner(altUser)
        let measureScoring = 'Cohort'
        if (measureNumber === undefined || measureNumber === null) {
            measureNumber = 0
        }

        if (popBasis == undefined || popBasis === null || popBasis == 'Boolean') {
            popBasis = 'boolean'
        }
        if (PopIniPopP == undefined || PopIniPopP === null) {
            PopIniPopP = 'Initial PopulationOne'
        }

        return this.createMeasureGroupApi(
            {
                scoring: measureScoring,
                populationBasis: popBasis,
                rateAggregation: '<p>test ra</p>',
                groupDescription: '<p>test gd</p>',
                populations: [
                    {
                        description: '<p>test pd</p>',
                        id: uuidv4(),
                        name: 'initialPopulation',
                        definition: PopIniPopP
                    }
                ],
                measureGroupTypes: ['Outcome'],
                stratifications: [
                    {
                        id: uuidv4(),
                        description: '<p>test strat 1</p>',
                        cqlDefinition: PopIniPopP,
                        associations: ['initialPopulation']
                    },
                    {
                        id: uuidv4(),
                        description: '<p>test strat 2</p>',
                        cqlDefinition: PopIniPopP,
                        associations: ['denominator']
                    }
                ],
                improvementNotation: 'Increased score indicates improvement',
                improvementNotationDescription: '<p>test iND</p>'
            },
            owner,
            twoMeasureGroups === true ? 2 : 0,
            measureNumber
        )
    }

    public static CreateCohortMeasureGroupWithoutTypeAPI(
        twoMeasureGroups?: boolean,
        altUser?: boolean,
        PopIniPopP?: string,
        popBasis?: string
    ): string {
        if (altUser === undefined || altUser === null) {
            altUser = false
        }
        const owner = this.fixtureOwner(altUser)
        let measureScoring = 'Cohort'
        if (popBasis == undefined || popBasis === null || popBasis == 'Boolean') {
            popBasis = 'boolean'
        }
        if (PopIniPopP == undefined || PopIniPopP === null) {
            PopIniPopP = 'Initial PopulationOne'
        }

        return this.createMeasureGroupApi(
            {
                scoring: measureScoring,
                populationBasis: popBasis,
                populations: [
                    {
                        id: uuidv4(),
                        name: 'initialPopulation',
                        definition: PopIniPopP
                    }
                ],
                measureGroupTypes: [],
                stratifications: [],
                improvementNotation: 'Increased score indicates improvement'
            },
            owner,
            twoMeasureGroups === true ? 2 : 0,
            twoMeasureGroups === true ? 2 : 0
        )
    }

    public static CreateMeasureGroupAPI(
        measureType: MeasureType,
        populationBasis: PopulationBasis,
        scoring: MeasureScoring,
        populations: MeasureGroups,
        altUser?: boolean,
        denominatorObservation?: MeasureObservations,
        numeratorObservation?: MeasureObservations,
        cvPopulations?: CVGroups,
        scoringUnit?: MeasureGroupBody['scoringUnit']
    ): string {
        if (altUser === undefined || altUser === null) {
            altUser = false
        }
        const owner = this.fixtureOwner(altUser)
        let observations: MeasureObservations[] = []
        const numUuid = uuidv4()
        const denomUuid = uuidv4()
        if (denominatorObservation) {
            denominatorObservation.id = uuidv4()
            denominatorObservation.criteriaReference = denomUuid
            observations.push(denominatorObservation)
        }
        if (numeratorObservation) {
            numeratorObservation.id = uuidv4()
            numeratorObservation.criteriaReference = numUuid
            observations.push(numeratorObservation)
        }
        let popsArray = [
            {
                id: uuidv4(),
                name: 'initialPopulation',
                definition: populations.initialPopulation,
                description: '<p>initial pop</p>'
            }
        ]
        if (populations.denominator) {
            popsArray.push({
                id: denomUuid,
                name: 'denominator',
                definition: populations.denominator,
                description: '<p>denom</p>'
            })
        }
        if (populations.numerator) {
            popsArray.push({
                id: numUuid,
                name: 'numerator',
                definition: populations.numerator,
                description: '<p>num</p>'
            })
        }
        if (populations.denomExclusion) {
            popsArray.push({
                id: uuidv4(),
                name: 'denominatorExclusion',
                definition: populations.denomExclusion,
                description: '<p>denom exc</p>'
            })
        }
        if (populations.numExclusion) {
            popsArray.push({
                id: uuidv4(),
                name: 'numeratorExclusion',
                definition: populations.numExclusion,
                description: '<p>num exc</p>'
            })
        }
        if (populations.denomException) {
            popsArray.push({
                id: uuidv4(),
                name: 'denominatorException',
                definition: populations.denomException,
                description: '<p>denom exception</p>'
            })
        }
        // need this bc CV populations structure is different
        if (cvPopulations) {
            const measureUuid = uuidv4()
            popsArray = [
                {
                    id: uuidv4(),
                    name: 'initialPopulation',
                    definition: cvPopulations.initialPopulation,
                    description: '<p>initial pop</p>'
                },
                {
                    id: measureUuid,
                    name: 'measurePopulation',
                    definition: cvPopulations.measurePopulation,
                    description: '<p>measure pop</p>'
                },
                {
                    id: uuidv4(),
                    name: 'measurePopulationExclusion',
                    definition: cvPopulations.measurePopExclusion ? cvPopulations.measurePopExclusion : '',
                    description: '<p>measure exclusion</p>'
                }
            ]
            if (cvPopulations.observation) {
                cvPopulations.observation.id = uuidv4()
                cvPopulations.observation.criteriaReference = measureUuid
                observations.push(cvPopulations.observation)
            }
        }

        return this.createMeasureGroupApi(
            {
                scoring: scoring,
                populationBasis: populationBasis,
                populations: popsArray,
                measureGroupTypes: [measureType],
                stratifications: [],
                improvementNotation: 'Increased score indicates improvement',
                ...(scoringUnit ? { scoringUnit } : {}),
                measureObservations: observations.map((observation) => ({
                    ...observation,
                    criteriaReference: observation.criteriaReference ?? null
                }))
            },
            owner
        )
    }

    public static setMeasureGroupType(type?: MeasureType): void {
        if (!type) {
            type = MeasureType.process
        }

        cy.get(MeasureGroupPage.measureGroupTypeSelect).should('exist')
        cy.get(MeasureGroupPage.measureGroupTypeSelect).should('be.visible')
        cy.get(MeasureGroupPage.measureGroupTypeSelect).click()
        cy.get(MeasureGroupPage.measureGroupTypeCheckbox).should('exist')
        cy.get(MeasureGroupPage.measureGroupTypeCheckbox).should('be.visible')
        cy.get(MeasureGroupPage.measureGroupTypeCheckbox).each(($ele) => {
            if ($ele.text() == 'Text') {
                cy.wrap($ele).should('exist')
                cy.wrap($ele).focus()
                cy.wrap($ele).click()
            }
        })
        cy.get(MeasureGroupPage.measureGroupTypeSelect).should('exist')
        cy.get(MeasureGroupPage.measureGroupTypeSelect).should('be.visible')
        cy.get(MeasureGroupPage.measureGroupTypeSelect)
            .find('input')
            .should('be.visible')
            .type(type)
            .type('{downArrow}')
            .type('{enter}')
        cy.get(MeasureGroupPage.popBasisField).should('be.visible').click()
    }

    private static loadTestCaseExecutionCql(): void {
        CQLEditorPage.openMonacoCqlEditor(30000, false)
        cy.readFile(MeasureGroupPage.testCaseExecutionCqlFixture).then((fileContents) => {
            MonacoEditor.clearDocument(EditMeasurePage.monacoCqlEditor)
            MonacoEditor.insertText(EditMeasurePage.monacoCqlEditor, fileContents.replace(/\{home\}/gi, ''))
        })
        cy.get(EditMeasurePage.cqlEditorSaveButton).should('be.enabled').click()
        cy.get(CQLEditorPage.successfulCQLSaveNoErrors).should('be.visible')
        cy.get('body').then(($body) => {
            if ($body.find(EditMeasurePage.cqlEditorExpandCollapseBtn).length > 0) {
                CQLEditorPage.collapseEditor()
            }
        })
        cy.get(EditMeasurePage.measureGroupsTab).click()
        cy.get(EditMeasurePage.measureGroupsTab).should('be.visible')
        cy.get(EditMeasurePage.measureGroupsTab).click()
    }

    public static includeSdeData(
        definitions = ['SDE Ethnicity', 'SDE Payer', 'SDE Race', 'SDE Sex'],
    ): void {
        //Add Supplemental Data Elements
        cy.get(this.leftPanelSupplementalDataTab).click()
        const selectSde = (definition: string): void => {
            cy.get('body').then(($body) => {
                if (!$body.find(this.supplementalDataDefinitionDropdown).length) {
                    cy.get(this.supplementalDataDefinitionSelect).should('be.visible').click()
                }
            })

            cy.contains(`${this.supplementalDataDefinitionDropdown} li[role="option"]`, definition, { timeout: 50000 })
                .scrollIntoView()
                .should('be.visible')
                .click()
        }

        definitions.forEach(selectSde)

        //Save Supplemental data
        cy.get(this.saveSupplementalDataElements).should('be.visible').and('be.enabled').click()
        Toasts.clearToast(EditMeasurePage.successMessage, 'Measure Supplemental Data have been Saved Successfully')
        Utilities.waitForElementDisabled(this.saveSupplementalDataElements, 60000)
    }

    public static addStratificationDataAPI(stratificationData: Array<Stratification>) {
        TestData.requestMeasureGroup<Array<MeasureGroupBody>>('GET').then((response) => {
            expect(response.status).to.eql(200)

            const groupWithAddedStrats = response.body[0]
            groupWithAddedStrats.stratifications = stratificationData as typeof groupWithAddedStrats.stratifications

            TestData.requestMeasureGroup('POST', groupWithAddedStrats).then((updateResponse) => {
                cy.log('success start add')
                expect(updateResponse.status).to.eql(201)
            })
        })
    }
}
