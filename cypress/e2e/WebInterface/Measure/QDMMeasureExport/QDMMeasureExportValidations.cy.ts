import { CreateMeasurePage, SupportedModels, CreateMeasureOptions } from '../../../../Shared/CreateMeasurePage'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { Utilities } from '../../../../Shared/Utilities'
import { MeasureCQL } from '../../../../Shared/MeasureCQL'
import { MeasureGroupPage } from '../../../../Shared/MeasureGroupPage'
import { MeasuresPage } from '../../../../Shared/MeasuresPage'
import { EditMeasurePage } from '../../../../Shared/EditMeasurePage'
import { Header } from '../../../../Shared/Header'
import { CQLEditorPage } from '../../../../Shared/CQLEditorPage'
import { TestData } from '../../../../Shared/TestData'

let measureName = 'QDMExportValidations' + Date.now()
let CqlLibraryName = 'QDMExportValidationsLib' + Date.now()
let setupSequence = 0
let newMeasureName = ''
let newCqlLibraryName = ''
let qdmMeasureCQL = MeasureCQL.CQLQDMObservationRun
let updatedMeasureCQL =
    "library TestLibrary1685544523170534 version '0.0.000'\n" +
    "using QDM version '5.6'\n" +
    '\n' +
    'valueset "Ethnicity": \'urn:oid:2.16.840.1.114222.4.11.837\'\n' +
    'valueset "ONC Administrative Sex": \'urn:oid:2.16.840.1.113762.1.4.1\'\n' +
    'valueset "Payer": \'urn:oid:2.16.840.1.114222.4.11.3591\'\n' +
    'valueset "Race": \'urn:oid:2.16.840.1.114222.4.11.836\'\n' +
    '\n' +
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

const measureData: CreateMeasureOptions = {
    measureCql: qdmMeasureCQL,
    ecqmTitle: measureName,
    cqlLibraryName: CqlLibraryName,
    measureScoring: 'Cohort',
    patientBasis: 'false'
}

const invalidCqlDefinition = '\ndefine "Invalid CQL":\n'

const nextSetupSuffix = () => `${Date.now()}${++setupSequence}`

const openMeasuresList = (refreshAlias: `@${string}`): void => {
    cy.get(Header.measures).then(($measuresTab) => {
        $measuresTab[0].click()
    })
    MeasuresPage.waitForMeasureListRefresh(refreshAlias)
}

describe('Error Message on Measure Export when the Measure does not have Description, Steward and Developers', { tags: '@ui' }, () => {
    before('Create New Measure and Login', () => {
        const suffix = nextSetupSuffix()
        newMeasureName = `${measureName}${suffix}`
        newCqlLibraryName = `${CqlLibraryName}${suffix}`

        const measureOptions: CreateMeasureOptions = {
            measureCql: qdmMeasureCQL,
            measureScoring: 'Cohort',
            patientBasis: 'false',
            blankMetadata: true
        }
        CreateMeasurePage.CreateMeasureAPI(newMeasureName, newCqlLibraryName, SupportedModels.QDM, measureOptions)
        MeasureGroupPage.CreateCohortMeasureGroupWithoutTypeAPI(false, false, 'Initial Population', 'Encounter')
        TestData.saveMeasureCql(qdmMeasureCQL).then(TestData.expectSavedMeasureCql)
        OktaLogin.SessionLogin()
        return cy.then(() => undefined)
    })

    after('Cleanup', () => {
        return Utilities.deleteMeasure(newMeasureName, newCqlLibraryName)
    })

    it('Verify error message on Measure Export when the Measure does not have Description, Steward, Developers, and Type', () => {
        cy.intercept('PUT', '/api/measures/searches?*').as('measureListRefreshForMetadataExport')
        openMeasuresList('@measureListRefreshForMetadataExport')
        MeasuresPage.actionCenter('export', undefined, { expectExportSuccess: false })

        cy.get('[class="error-message"]').should('contain.text', 'Unable to Export measure.')
        cy.get('[class="error-message"] > ul > :nth-child(1)').should('contain.text', 'Missing Measure Developers')
        cy.get('[class="error-message"] > ul > :nth-child(2)').should('contain.text', 'Missing Steward')
        cy.get('[class="error-message"] > ul > :nth-child(3)').should('contain.text', 'Missing Description')
        cy.get('[class="error-message"] > ul > :nth-child(4)').should('contain.text', 'Measure Type is required')
    })
})

describe('Error Message on Measure Export when the Measure has missing/invalid CQL', { tags: '@ui' }, () => {
    beforeEach('Create New Measure and Login', () => {
        const suffix = nextSetupSuffix()
        measureData.ecqmTitle = `${measureName}${suffix}`
        measureData.cqlLibraryName = `${CqlLibraryName}${suffix}`

        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI(measureData)
        TestData.saveMeasureCql(qdmMeasureCQL).then(TestData.expectSavedMeasureCql)
        MeasureGroupPage.CreateCohortMeasureGroupAPI(false, false, 'Initial Population')

        OktaLogin.SessionLogin()
        return cy.then(() => undefined)
    })

    afterEach('Cleanup', () => {
        return Utilities.deleteMeasure(measureData.ecqmTitle, measureData.cqlLibraryName)
    })

    it('Verify error message on Measure Export when the Measure does not have CQL', () => {
        MeasuresPage.actionCenter('edit')
        cy.get(EditMeasurePage.cqlEditorTab).click()
        CQLEditorPage.clearMonacoCqlDocument()
        cy.get(EditMeasurePage.cqlEditorSaveButton).should('be.enabled').click()
        CQLEditorPage.validateSuccessfulCQLUpdate()

        cy.intercept('PUT', '/api/measures/searches?*').as('measureListRefreshForExport')
        cy.get(Header.measures).click()
        MeasuresPage.waitForMeasureListRefresh('@measureListRefreshForExport')
        MeasuresPage.actionCenter('export', undefined, { expectExportSuccess: false })
        cy.get('[class="error-message"]').should('contain.text', 'Unable to Export measure.')
    })

    it('Verify error message on Measure Export when the Measure CQL has errors', () => {
        TestData.readMeasure().then((response) => {
            expect(response.status).to.eq(200)
            TestData.updateMeasure({
                ...response.body,
                cql: `${response.body.cql}${invalidCqlDefinition}`,
                cqlErrors: true
            }).then((updateResponse) => {
                expect(updateResponse.status).to.eq(200)
                expect(updateResponse.body.cqlErrors).to.eq(true)
            })
        })

        cy.intercept('PUT', '/api/measures/searches?*').as('measureListRefreshForInvalidCqlExport')
        openMeasuresList('@measureListRefreshForInvalidCqlExport')
        MeasuresPage.searchForMeasureByName(measureData.ecqmTitle)
        MeasuresPage.assertMeasureSearchRowContains(0, measureData.ecqmTitle)
        MeasuresPage.actionCenter('export', undefined, { expectExportSuccess: false })
        cy.get('[class="error-message"]').should('contain.text', 'Unable to Export measure')
        cy.get('[class="error-message"] > ul > :nth-child(1)').should('contain.text', 'CQL Contains Errors')
    })
})

describe('Error Message on Measure Export when the Measure does not have Population Criteria', { tags: '@ui' }, () => {
    before('Create New Measure and Login', () => {
        const suffix = nextSetupSuffix()
        measureData.ecqmTitle = `${measureName}${suffix}`
        measureData.cqlLibraryName = `${CqlLibraryName}${suffix}`

        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI(measureData)
        TestData.saveMeasureCql(qdmMeasureCQL).then(TestData.expectSavedMeasureCql)

        OktaLogin.SessionLogin()
        return cy.then(() => undefined)
    })

    after('Cleanup', () => {
        return Utilities.deleteMeasure(measureData.ecqmTitle, measureData.cqlLibraryName)
    })

    it('Verify error message on Measure Export when the Measure does not have Population Criteria', () => {
        cy.intercept('PUT', '/api/measures/searches?*').as('measureListRefreshForMissingPopulationCriteriaExport')
        openMeasuresList('@measureListRefreshForMissingPopulationCriteriaExport')
        MeasuresPage.actionCenter('export', undefined, { expectExportSuccess: false })

        cy.get('[class="error-message"]').should('contain.text', 'Unable to Export measure.')
        cy.get('[class="error-message"] > ul > :nth-child(1)').should('contain.text', 'Missing Population Criteria')
    })
})

describe('Error Message on Measure Export when the Population Criteria does not match', { tags: '@ui' }, () => {
    before('Create New Measure and Login', () => {
        const suffix = nextSetupSuffix()
        measureData.ecqmTitle = `${measureName}${suffix}`
        measureData.cqlLibraryName = `${CqlLibraryName}${suffix}`

        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI(measureData)
        TestData.saveMeasureCql(qdmMeasureCQL).then(TestData.expectSavedMeasureCql)
        MeasureGroupPage.CreateCohortMeasureGroupAPI(false, false, 'Numerator')

        OktaLogin.SessionLogin()
        return cy.then(() => undefined)
    })

    after('Cleanup', () => {
        return Utilities.deleteMeasure(measureData.ecqmTitle, measureData.cqlLibraryName)
    })

    it('Verify error message on Measure Export when the Population Criteria does not match with CQL', () => {
        cy.intercept('PUT', '/api/measures/searches?*').as('measureListRefreshForMismatchedCqlEdit')
        openMeasuresList('@measureListRefreshForMismatchedCqlEdit')

        MeasuresPage.actionCenter('edit')
        CQLEditorPage.openMonacoCqlEditor()
        CQLEditorPage.replaceMonacoCqlDocument(updatedMeasureCQL)
        CQLEditorPage.saveMonacoCql({ appendNewLine: true, waitForDisabled: true })

        cy.get(EditMeasurePage.libWarningTopMsg).should(
            'contain.text',
            'Library statement was incorrect. MADiE has overwritten it.'
        )

        cy.intercept('PUT', '/api/measures/searches?*').as('measureListRefreshForMismatchedCqlExport')
        openMeasuresList('@measureListRefreshForMismatchedCqlExport')
        MeasuresPage.actionCenter('export', undefined, { expectExportSuccess: false })
        cy.get('[class="error-message"]').should('contain.text', 'Unable to Export measure.')
        cy.get('[class="error-message"] > ul > :nth-child(1)').should(
            'contain.text',
            'CQL Populations Return Types are invalid'
        )
    })
})

describe('Error Message on Measure Export for Publish when measure was versioned before Madie 2.2.0', { tags: '@ui' }, () => {
    /* 
        this test will rely on PROD data being available in the lower environments
        this measure must have been versioned prior to Madie 2.2.0 (4/9/2025)
        used below:
        'Antithrombotic Therapy By End of Hospital Day 2FHIR'
        QiCore 4.1.1 v0.7.001
    */

    it('Verify error message when not able to perform Export for Publish', () => {
        OktaLogin.SessionLogin()

        cy.visit('/measures/64f0d9e456d636294b157ea0/edit/details/')

        // perform export for publish
        cy.get(EditMeasurePage.editMeasureButtonActionBtn).click()
        cy.get(EditMeasurePage.editMeasureExportActionBtn).should('be.visible')
        cy.get(EditMeasurePage.editMeasureExportActionBtn).should('be.enabled')
        cy.get(EditMeasurePage.editMeasureExportActionBtn).click()

        cy.get(MeasuresPage.exportDialog).should('be.visible')
        MeasuresPage.selectExportOption(true)
        MeasuresPage.submitExport()

        // verify error
        cy.get('.loading-title').should('contain.text', 'Your download could not be completed')
        cy.get('.error-message').should(
            'contain.text',
            'Measure cannot be exported for publishing because it was versioned prior to MADiE version 2.2.0. Please use a newer version or select "Executable Export" for this measure.'
        )
    })
})
