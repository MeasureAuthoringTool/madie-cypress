import { CreateMeasureOptions, CreateMeasurePage } from '../../../../Shared/CreateMeasurePage'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { MeasuresPage } from '../../../../Shared/MeasuresPage'
import { MeasureGroupPage } from '../../../../Shared/MeasureGroupPage'
import { MeasureCQL } from '../../../../Shared/MeasureCQL'
import { Utilities } from '../../../../Shared/Utilities'
import { EditMeasureActions, EditMeasurePage } from '../../../../Shared/EditMeasurePage'
import { Header } from '../../../../Shared/Header'
import { TestData } from '../../../../Shared/TestData'

const qdmMeasureName = 'QDMExportFiles' + Date.now()
const qdmCqlLibraryName = 'QDMExportFilesLib' + Date.now()
const versionNumber = '1.0.000'

const path = require('path')
const downloadsFolder = Cypress.config('downloadsFolder')
const { deleteDownloadsFolderBeforeAll } = require('cypress-delete-downloads-folder')
const qdmMeasureCQL = MeasureCQL.CQLQDMObservationRun
const description = 'SemanticBits test'

const unzipMeasureArchive = (fileName: string) => {
    cy.task('unzipFile', { zipFile: fileName + '.zip', path: downloadsFolder }).then(() => {
        cy.log('unzipFile Task finished')
    })
}

const measureData: CreateMeasureOptions = {
    measureCql: qdmMeasureCQL,
    ecqmTitle: qdmMeasureName,
    cqlLibraryName: qdmCqlLibraryName,
    measureScoring: 'Cohort',
    description: description,
    patientBasis: 'false'
}

describe('Verify QDM Measure Export file contents', { tags: '@ui' }, () => {
    deleteDownloadsFolderBeforeAll()

    before('Create New Measure and Login', () => {
        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI(measureData)
        MeasureGroupPage.CreateCohortMeasureGroupAPI(false, false, 'Initial Population')
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        OktaLogin.SessionLogin()
        Utilities.waitForElementVisible(MeasuresPage.measureListTitles, 30000)
        MeasuresPage.actionCenter('export', undefined, { targetVersion: '0.0.000' })

        //verify zip file exists
        cy.verifyDownload('eCQMTitle4QDM-v0.0.000-QDM.zip', { timeout: 90000 })
        cy.log('Successfully verified zip file export')

        unzipMeasureArchive('eCQMTitle4QDM-v0.0.000-QDM')
    })

    after('Clean up', () => {
        Utilities.deleteMeasure()
    })

    it('Verify files, their types and the contents of the HR file, for QDM Measure', () => {
        cy.readFile(path.join(downloadsFolder, 'eCQMTitle4QDM-v0.0.000-QDM.html')).should('exist')
        cy.readFile(path.join(downloadsFolder, 'eCQMTitle4QDM-v0.0.000-QDM.xml')).should('exist')
        cy.readFile(path.join(downloadsFolder, 'cql/MATGlobalCommonFunctionsQDM-1.0.000.cql')).should('exist')
        cy.readFile(path.join(downloadsFolder, 'resources/MATGlobalCommonFunctionsQDM-1.0.000.json'), null).should(
            'exist'
        )
        cy.readFile(path.join(downloadsFolder, 'resources/MATGlobalCommonFunctionsQDM-1.0.000.xml')).should('exist')
    })

    it('Verify content of the XML / HQMF file, for a QDM Measure', () => {
        cy.readFile(path.join(downloadsFolder, 'eCQMTitle4QDM-v0.0.000-QDM.xml')).then((xmlData) => {
            cy.task('parseXML', xmlData).then((result: any) => {
                const textValue = result['QualityMeasureDocument']['text'][0]['$']['value']
                expect(textValue).to.equal(description)
            })
        })
    })
})

describe('QDM Measure Export, Not the Owner', { tags: '@ui' }, () => {
    deleteDownloadsFolderBeforeAll()

    before('Create New Measure and Login', () => {
        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI(measureData)
        MeasureGroupPage.CreateCohortMeasureGroupAPI(false, false, 'Initial Population')
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        OktaLogin.SessionLogin()
        Utilities.waitForElementVisible(MeasuresPage.measureListTitles, 60000)
        OktaLogin.UILogout()

        OktaLogin.AltLogin()
        Utilities.waitForElementVisible(MeasuresPage.measureListTitles, 60000)
    })

    after('Clean up', () => {
        Utilities.deleteMeasure()
    })

    it('Non Measure owner able to Export QDM Measure', () => {
        //Navigate to All Measures tab
        cy.get(MeasuresPage.allMeasuresTab).should('be.visible')
        cy.get(MeasuresPage.allMeasuresTab).click()
        Utilities.waitForElementVisible(MeasuresPage.measureListTitles, 60000)

        MeasuresPage.actionCenter('export')

        cy.verifyDownload('eCQMTitle4QDM-v0.0.000-QDM.zip', { timeout: 60000 })
        cy.log('Successfully verified zip file export')
    })
})

describe('Successful QDM Measure Export with versioned measure', { tags: '@ui' }, () => {
    deleteDownloadsFolderBeforeAll()

    before('Create New Measure and Login', () => {
        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI(measureData)
        MeasureGroupPage.CreateCohortMeasureGroupAPI(false, false, 'Initial Population')
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        OktaLogin.SessionLogin()
        Utilities.waitForElementVisible(MeasuresPage.measureListTitles, 60000)
        MeasuresPage.actionCenter('edit')

        EditMeasurePage.actionCenter(EditMeasureActions.version)
        cy.get(Header.mainMadiePageButton).click()
        Utilities.waitForElementVisible(MeasuresPage.measureListTitles, 60000)

        MeasuresPage.validateVersionNumber(versionNumber)
        cy.log('Major Version Created Successfully')

        MeasuresPage.actionCenter('export', undefined, { targetVersion: versionNumber })

        //verify zip file exists
        cy.verifyDownload('eCQMTitle4QDM-v1.0.000-QDM.zip', { timeout: 60000 })
        cy.log('Successfully verified zip file export')

        unzipMeasureArchive('eCQMTitle4QDM-v1.0.000-QDM')
    })

    after('Clean up', () => {
        Utilities.deleteMeasure()
    })

    it('Version measure, unzip the downloaded file, and verify file contents for the HR, for QDM Measure', () => {
        cy.readFile(path.join(downloadsFolder, 'eCQMTitle4QDM-v1.0.000-QDM.html')).should('exist')
        cy.readFile(path.join(downloadsFolder, 'eCQMTitle4QDM-v1.0.000-QDM.xml')).should('exist')
        cy.readFile(path.join(downloadsFolder, 'cql/MATGlobalCommonFunctionsQDM-1.0.000.cql')).should('exist')
        cy.readFile(path.join(downloadsFolder, 'resources/MATGlobalCommonFunctionsQDM-1.0.000.json')).should('exist')
        cy.readFile(path.join(downloadsFolder, 'resources/MATGlobalCommonFunctionsQDM-1.0.000.xml')).should('exist')
    })
})
