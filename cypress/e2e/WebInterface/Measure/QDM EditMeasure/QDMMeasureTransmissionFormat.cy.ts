import { CreateMeasurePage, CreateMeasureOptions } from "../../../../Shared/CreateMeasurePage"
import { OktaLogin } from "../../../../Shared/OktaLogin"
import { MeasuresPage } from "../../../../Shared/MeasuresPage"
import { MeasureCQL } from "../../../../Shared/MeasureCQL"
import { Utilities } from "../../../../Shared/Utilities"
import { EditMeasurePage } from "../../../../Shared/EditMeasurePage"

let randValue = (Math.floor((Math.random() * 1000) + 1))
let newMeasureName = ''
let newCqlLibraryName = ''
let measureCQL = MeasureCQL.returnBooleanPatientBasedQDM_CQL

const measureData: CreateMeasureOptions = {}

describe('QDM Measure: Transmission Format', { tags: '@ui' }, () => {

    beforeEach('Create Measure, add Cohort group and Login', () => {

        newMeasureName = 'TestMeasure' + Date.now() + randValue
        newCqlLibraryName = 'MeasureTypeTestLibrary' + Date.now() + randValue

        measureData.ecqmTitle = newMeasureName
        measureData.cqlLibraryName = newCqlLibraryName
        measureData.measureScoring = 'Cohort'
        measureData.patientBasis = 'true'
        measureData.measureCql = measureCQL

        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI(measureData)
        OktaLogin.Login()
    })

    afterEach('Logout and cleanup', () => {

        
        Utilities.deleteMeasure(newMeasureName, newCqlLibraryName)
    })

    it('Add Transmission Format to the QDM Measure', () => {

        MeasuresPage.actionCenter('edit')

        //Add Definition
        cy.get(EditMeasurePage.leftPanelTransmissionFormat).click()
        cy.get(EditMeasurePage.transmissionFormatDescription).find(EditMeasurePage.transmissionFormatContentField).type('Test Transmission format')
        cy.get(EditMeasurePage.saveButton).click()
        cy.get(EditMeasurePage.successMessage).should('contain.text', 'Measure Transmission Format Saved Successfully')
    })

    it('Discard changes button', () => {

        MeasuresPage.actionCenter('edit')

        //Navigate to References page
        cy.get(EditMeasurePage.leftPanelTransmissionFormat).click()
        cy.get(EditMeasurePage.transmissionFormatDescription).find(EditMeasurePage.transmissionFormatContentField).type('Test Transmission format')
        cy.get(Utilities.DiscardCancelBtn).click()
        Utilities.clickOnDiscardChanges()
        cy.get(EditMeasurePage.transmissionFormatDescription).should('not.contain.text')
    })
})

describe('QDM Measure: Transmission format ownership validation', { tags: '@ui' }, () => {

    beforeEach('Create Measure, add Cohort group and Login', () => {

        newMeasureName = 'TestMeasure' + Date.now() + randValue
        newCqlLibraryName = 'MeasureTypeTestLibrary' + Date.now() + randValue

        measureData.ecqmTitle = newMeasureName
        measureData.cqlLibraryName = newCqlLibraryName
        measureData.measureScoring = 'Cohort'
        measureData.patientBasis = 'true'
        measureData.measureCql = measureCQL

        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI(measureData)
        OktaLogin.AltLogin()
    })

    afterEach('Logout and cleanup', () => {

        OktaLogin.UILogout()
        Utilities.deleteMeasure(newMeasureName, newCqlLibraryName)
    })

    it('Non Measure owner unable to add Transmission format field', () => {

        cy.get(MeasuresPage.allMeasuresTab).click()
        cy.reload()
        MeasuresPage.actionCenter('edit')

        //Navigate to References page
        cy.get(EditMeasurePage.leftPanelTransmissionFormat).click()
        cy.get(EditMeasurePage.transmissionFormatDescription).find('p').should('have.class', 'rich-text-editor_read_only')
    })
})

