import { OktaLogin } from "../../../../Shared/OktaLogin"
import { CreateMeasurePage, CreateMeasureOptions } from "../../../../Shared/CreateMeasurePage"
import { MeasuresPage } from "../../../../Shared/MeasuresPage"
import { EditMeasurePage } from "../../../../Shared/EditMeasurePage"
import { MeasureGroupPage } from "../../../../Shared/MeasureGroupPage"
import { Utilities } from "../../../../Shared/Utilities"
import { LandingPage } from "../../../../Shared/LandingPage"
import { MeasureCQL } from "../../../../Shared/MeasureCQL"

let measureName = 'QDMTestMeasure' + Date.now()
let CqlLibraryName = 'QDMTestLibrary' + Date.now()
let altMeasureName = ''
let altCqlLibraryName = ''
let measureCQL = MeasureCQL.SBTEST_CQL
let measureScoring = 'Cohort'

const measureData: CreateMeasureOptions = {}

describe('Measure Ownership Validations for QDM Measures', { tags: '@ui' }, () => {

    beforeEach('Create measure and login', () => {

        let altRandValue = (Math.floor((Math.random() * 1000) + 2))
        altMeasureName = measureName + altRandValue
        altCqlLibraryName = CqlLibraryName + altRandValue

        measureData.ecqmTitle = altMeasureName
        measureData.cqlLibraryName = altCqlLibraryName
        measureData.measureScoring = measureScoring
        measureData.patientBasis = 'true'
        measureData.measureCql = measureCQL
        measureData.altUser = false

        //Create QDM Measure, PC and Test Case with Regular user
        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI(measureData)
        MeasureGroupPage.CreateCohortMeasureGroupAPI(false, false, 'ipp')
        OktaLogin.SessionAltLogin()
    })

    afterEach('Logout and Clean up Measures', () => {

        
        Utilities.deleteMeasure(altMeasureName, altCqlLibraryName, false, false)
    })

    it('Fields on Population criteria page are not editable by Non Measure Owner', () => {

        //navigate to the all measures tab
        Utilities.waitForElementVisible(LandingPage.allMeasuresTab, 70000)
        cy.get(LandingPage.allMeasuresTab).should('be.visible')
        Utilities.waitForElementEnabled(LandingPage.allMeasuresTab, 70000)
        cy.get(LandingPage.allMeasuresTab).should('be.enabled')
        cy.get(LandingPage.allMeasuresTab).click()
        Utilities.waitForElementVisible(MeasuresPage.measureListTitles, 70000)

        //click on Edit button to edit measure
        MeasuresPage.actionCenter('edit')

        //Click on the measure group tab
        Utilities.waitForElementVisible(EditMeasurePage.measureGroupsTab, 20700)
        cy.get(EditMeasurePage.measureGroupsTab).should('be.visible')
        cy.get(EditMeasurePage.measureGroupsTab).click()

        //navigate to the criteria section of the PC
        cy.get(MeasureGroupPage.QDMPopulationCriteria1).click()

        cy.get(MeasureGroupPage.readOnlyScoringUnit).should('have.attr', 'readonly')
        cy.get(MeasureGroupPage.initialPopulationSelect).should('have.attr', 'readonly')

        //Navigate to Supplemental data elements tab
        cy.get(MeasureGroupPage.QDMSupplementalDataElementsTab).click()
        cy.get(MeasureGroupPage.QDMSupplementalDataDefinitionTextBox).should('have.attr', 'readonly')
        cy.get(MeasureGroupPage.readOnlyQDMSDEDefinition).should('have.attr', 'readonly')

        //Navigate to Risk Adjustment Variables tab
        cy.get(MeasureGroupPage.leftPanelRiskAdjustmentTab).click()
        cy.get(MeasureGroupPage.QDMRiskAdjustmentDefinitionTextBox).should('have.attr', 'readonly')
        cy.get('[data-testid="riskAdjustmentDescription-value"]').should('contain.text', '-')

        //Navigate to Reporting tab
        cy.get(MeasureGroupPage.qdmMeasureReportingTab).click()
        cy.get('[data-testid="rateAggregation-value"]').should('contain.text', '-')
        cy.get('[data-testid="improvement-notation-select"]').should('contain.text', '-')
        cy.get('[data-testid="improvementNotationDescription-value"]').should('contain.text', '-')
    })
})
