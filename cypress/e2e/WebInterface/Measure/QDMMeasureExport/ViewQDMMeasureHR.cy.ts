import { CreateMeasurePage, CreateMeasureOptions } from '../../../../Shared/CreateMeasurePage'
import { MeasureGroupPage } from '../../../../Shared/MeasureGroupPage'
import { Utilities } from '../../../../Shared/Utilities'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { MeasuresPage } from '../../../../Shared/MeasuresPage'
import { EditMeasurePage } from '../../../../Shared/EditMeasurePage'
import { MeasureCQL } from '../../../../Shared/MeasureCQL'
import { Header } from '../../../../Shared/Header'
import { TestData } from '../../../../Shared/TestData'

let randValue = Math.floor(Math.random() * 1000 + 1)
let qdmManifestTestCQL = MeasureCQL.qdmCQLManifestTest
let measureQDM = ''
let qdmCQLLibrary = ''

const measureData: CreateMeasureOptions = {}

describe('View Human Readable for QDM Measure', { tags: '@ui' }, () => {
    beforeEach(() => {
        const date = Date.now()
        measureQDM = 'QDMExportMeasure' + date
        qdmCQLLibrary = 'QDMTestLibrary' + Date.now() + randValue + 3 + randValue

        measureData.ecqmTitle = measureQDM
        measureData.cqlLibraryName = qdmCQLLibrary
        measureData.measureScoring = 'Proportion'
        measureData.patientBasis = 'false'
        measureData.measureCql = qdmManifestTestCQL
        measureData.mpStartDate = '2025-01-01'
        measureData.mpEndDate = '2025-12-31'

        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI(measureData)
        MeasureGroupPage.CreateProportionMeasureGroupAPI(
            0,
            false,
            'Initial Population',
            '',
            'Denominator Exceptions',
            'Numerator',
            '',
            'Denominator'
        )
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)

        OktaLogin.SessionLogin()

        cy.get(Header.mainMadiePageButton).click()
    })

    afterEach(() => {
        Utilities.deleteMeasure(measureQDM, qdmCQLLibrary)
    })

    it('View Human Readable for QDM 5.6 Measure on My Measures page', () => {
        MeasuresPage.actionCenter('viewhr')

        Utilities.waitForElementVisible(EditMeasurePage.humanReadablePopup, 60000)
        cy.get(EditMeasurePage.humanReadablePopup).should('contain.text', 'Human Readable')
        cy.get(EditMeasurePage.humanReadableEcqmTitle).should('contain.text', measureQDM)
        EditMeasurePage.assertHumanReadableExportOptions()
    })

    it('View Human Readable for QDM 5.6 Measure on All Measures page', () => {
        cy.get(MeasuresPage.allMeasuresTab).click()

        MeasuresPage.actionCenter('viewhr')

        Utilities.waitForElementVisible(EditMeasurePage.humanReadablePopup, 60000)
        cy.get(EditMeasurePage.humanReadablePopup).should('contain.text', 'Human Readable')
        cy.get(EditMeasurePage.humanReadableEcqmTitle).should('contain.text', measureQDM)
    })

    it('selects one Human Readable export option at a time', () => {
        MeasuresPage.actionCenter('viewhr')

        Utilities.waitForElementVisible(EditMeasurePage.humanReadablePopup, 60000)
        EditMeasurePage.assertHumanReadableExportOptions()
        EditMeasurePage.selectHumanReadableExportOption()
        EditMeasurePage.selectHumanReadableExportOption(true)
    })

    it('exports a publishable Human Readable export', () => {
        MeasuresPage.actionCenter('viewhr')

        Utilities.waitForElementVisible(EditMeasurePage.humanReadablePopup, 60000)
        cy.get(EditMeasurePage.humanReadablePopup).should('contain.text', 'Human Readable')

        EditMeasurePage.selectHumanReadableExportOption(true)
        cy.get(EditMeasurePage.humanReadableExportButton).scrollIntoView().click().should('be.disabled')

        cy.contains('Success').should('be.visible')
        cy.get(MeasuresPage.exportFinishedCheck).should('be.visible')
    })

    it('exports an executable Human Readable export', () => {
        MeasuresPage.actionCenter('viewhr')

        Utilities.waitForElementVisible(EditMeasurePage.humanReadablePopup, 60000)
        EditMeasurePage.selectHumanReadableExportOption()
        cy.get(EditMeasurePage.humanReadableExportButton).scrollIntoView().click().should('be.disabled')

        cy.contains('Success').should('be.visible')
        cy.get(MeasuresPage.exportFinishedCheck).should('be.visible')
    })
})
