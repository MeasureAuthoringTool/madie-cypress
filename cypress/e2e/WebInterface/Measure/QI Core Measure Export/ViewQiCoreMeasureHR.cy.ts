import { MeasureCQL } from "../../../../Shared/MeasureCQL"
import { CreateMeasurePage } from "../../../../Shared/CreateMeasurePage"
import { MeasureGroupPage } from "../../../../Shared/MeasureGroupPage"
import { Utilities } from "../../../../Shared/Utilities"
import { OktaLogin } from "../../../../Shared/OktaLogin"
import { MeasuresPage } from "../../../../Shared/MeasuresPage"
import { EditMeasurePage } from "../../../../Shared/EditMeasurePage"
import { Header } from "../../../../Shared/Header"
import { TestData } from "../../../../Shared/TestData"

const date = Date.now()
const measureCQLPFTests = MeasureCQL.CQL_Populations
const measureQICore = 'QICoreExportMeasure' + date
const qiCoreCQLLibrary = 'QiCoreTestLibrary' + date

describe('View Human Readable for Qi Core Measure', { tags: '@ui' }, () => {

    before(() => {

        CreateMeasurePage.CreateQICoreMeasureAPI(measureQICore, qiCoreCQLLibrary, measureCQLPFTests)
        MeasureGroupPage.CreateProportionMeasureGroupAPI(0, false, 'Initial Population', '', '',
            'Initial Population', '', 'Initial Population', 'boolean')
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        OktaLogin.SessionLogin()
    })

    after(() => {

        Utilities.deleteMeasure()
    })

    it('View Human Readable for QiCore 4.1.1 Measure on My Measures page', () => {

        cy.get(Header.mainMadiePageButton).click()

        MeasuresPage.actionCenter('viewhr')

        Utilities.waitForElementVisible(EditMeasurePage.humanReadablePopup, 60000)
        cy.get(EditMeasurePage.humanReadablePopup).should('contain.text', 'Human Readable')
        cy.get(':nth-child(2) > .content-container').should('contain.text', measureQICore)
        cy.get(':nth-child(4) > .content-container').should('contain.text', 'eCQMTitle4QICore')
        EditMeasurePage.assertHumanReadableExportOptions()
    })

    it('View Human Readable for QiCore 4.1.1 Measure on All Measures page', () => {

        OktaLogin.AltLogin()
        cy.get(MeasuresPage.allMeasuresTab).click()

        MeasuresPage.actionCenter('viewhr')

        Utilities.waitForElementVisible(EditMeasurePage.humanReadablePopup, 60000)
        cy.get(EditMeasurePage.humanReadablePopup).should('contain.text', 'Human Readable')
        cy.get(':nth-child(2) > .content-container').should('contain.text', measureQICore)
        cy.get(':nth-child(4) > .content-container').should('contain.text', 'eCQMTitle4QICore')
    })

    it('Export measure from View HR modal', () => {

        OktaLogin.SessionLogin()

        MeasuresPage.actionCenter('viewhr')

        Utilities.waitForElementVisible(EditMeasurePage.humanReadablePopup, 60000)
        cy.get(EditMeasurePage.humanReadablePopup).should('contain.text', 'Human Readable')

        EditMeasurePage.selectHumanReadableExportOption(true)
        cy.get(EditMeasurePage.humanReadableExportButton).scrollIntoView().click().should('be.disabled')

        cy.contains('Success').should('be.visible')
        cy.get(MeasuresPage.exportFinishedCheck).should('be.visible')
    })
})
