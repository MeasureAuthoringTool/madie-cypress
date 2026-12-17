import { CreateMeasurePage, SupportedModels } from '../../../Shared/CreateMeasurePage'
import { OktaLogin } from '../../../Shared/OktaLogin'
import { Utilities } from '../../../Shared/Utilities'
import { EditMeasurePage } from '../../../Shared/EditMeasurePage'
import { MeasuresPage } from '../../../Shared/MeasuresPage'
import { CQLEditorPage } from '../../../Shared/CQLEditorPage'
import { MeasureGroupPage } from '../../../Shared/MeasureGroupPage'
import { QiCore6Cql } from '../../../Shared/FHIRMeasuresCQL'
import { TestData } from '../../../Shared/TestData'

const now = Date.now()
const measureName = 'MinimizeAlerts' + now
const CqlLibraryName = 'MinimizeAlertsLib' + now
const errorCql = QiCore6Cql.intentionalErrorCql

describe('Minimize Alerts - Measure with a CQL error', { tags: '@ui' }, () => {
    beforeEach('Create Measure and Login', () => {
        CreateMeasurePage.CreateMeasureAPI(measureName, CqlLibraryName, SupportedModels.qiCore6, {
            measureCql: errorCql
        })
        return TestData.readMeasure()
            .then((response) => {
                expect(response.status).to.eq(200)
                return TestData.updateMeasure({ ...response.body, cqlErrors: true })
            })
            .then((response) => {
                expect(response.status).to.eq(200)
                expect(response.body.cqlErrors).to.eq(true)
                OktaLogin.SessionLogin()
                MeasuresPage.searchForMeasureByName(measureName)
                MeasuresPage.assertMeasureSearchRowContains(0, measureName)
                MeasuresPage.actionCenter('edit', undefined, { preventScroll: true })
                return cy.get(EditMeasurePage.cqlEditorTab).should('be.visible').click()
            })
    })

    afterEach('Clean up and Logout', () => {
        return Utilities.deleteMeasure()
    })

    it('On CQL Editor, user can minimize and then maximize the error list', () => {
        // CQL save successful, orange box shows with 1 issue
        cy.get(CQLEditorPage.orangeWarningBox).should('have.length', 0)

        CQLEditorPage.minimizeAlerts(CQLEditorPage.orangeWarningBox)

        // Alerts tab is gone, orange box no longer shows as warnings are only in-line in the CQL Editor
        CQLEditorPage.reopenMinimizedAlerts({ hiddenAlertSelector: CQLEditorPage.orangeWarningBox })
    })

    it('On CQL Editor, after minimzing errors and navigating away; when user returns, the original error list shows', () => {
        // CQL save successful, orange box shows with 1 issue
        cy.get(CQLEditorPage.orangeWarningBox).should('have.length', 0)

        CQLEditorPage.minimizeAlerts(CQLEditorPage.orangeWarningBox)

        // nav away - go to details tab
        cy.get(EditMeasurePage.measureDetailsTab).click()
        cy.get(EditMeasurePage.measurementInformationSaveButton).should('be.visible')

        // come back to cql editor
        CQLEditorPage.openMonacoCqlEditor()

        // Alerts tab is gone, main box now shows as red
        cy.get(CQLEditorPage.errorMsg).should('be.visible')
        cy.get(CQLEditorPage.minimizedAlertsTab).should('not.exist')
    })

    it('On Populations page, user can minimize and then maximize the error list', () => {
        // verify error box
        cy.get(CQLEditorPage.errorMsg).should('have.length', 1)

        cy.get(EditMeasurePage.measureGroupsTab).click()
        cy.get(MeasureGroupPage.measureGroupDescriptionBox).should('be.visible')

        CQLEditorPage.minimizeAlerts(MeasureGroupPage.CQLHasErrorMsg)

        // verify label gone & page-level alert re-appears
        CQLEditorPage.reopenMinimizedAlerts({ visibleAlertSelector: MeasureGroupPage.CQLHasErrorMsg })
        cy.get(MeasureGroupPage.CQLHasErrorMsg)
            .should('be.visible')
            .and('contain.text', 'Please complete the CQL Editor process before continuing')
    })
})

describe('Minimize Alerts - Non-owner can also minimize to review the measure', { tags: '@ui' }, () => {
    beforeEach('Create Measure and Login', () => {
        CreateMeasurePage.CreateMeasureAPI(measureName, CqlLibraryName, SupportedModels.qiCore6, {
            measureCql: errorCql
        })
        return TestData.readMeasure()
            .then((response) => {
                expect(response.status).to.eq(200)
                return TestData.updateMeasure({ ...response.body, cqlErrors: true })
            })
            .then((response) => {
                expect(response.status).to.eq(200)
                expect(response.body.cqlErrors).to.eq(true)
                OktaLogin.SessionLogin()
                MeasuresPage.searchForMeasureByName(measureName)
                MeasuresPage.assertMeasureSearchRowContains(0, measureName)
                MeasuresPage.actionCenter('edit', undefined, { preventScroll: true })
                OktaLogin.AltLogin()
                cy.get(MeasuresPage.allMeasuresTab).click()
                MeasuresPage.searchForMeasureByName(measureName)
                MeasuresPage.assertMeasureSearchRowContains(0, measureName)
                MeasuresPage.actionCenter('edit', undefined, { preventScroll: true })
                CQLEditorPage.openMonacoCqlEditor()
                return cy.get(CQLEditorPage.errorMsg).should('be.visible')
            })
    })

    afterEach('Clean up and Logout', () => {
        return Utilities.deleteMeasure()
    })

    it('Verify Non Measure owner can perform minimize action', () => {
        // CQL save successful, red box shows with 1 issue
        cy.get(CQLEditorPage.errorMsg).should('have.length', 1)

        CQLEditorPage.minimizeAlerts(CQLEditorPage.errorMsg)

        // Alerts tab is gone, red box shows again
        CQLEditorPage.reopenMinimizedAlerts({ visibleAlertSelector: CQLEditorPage.errorMsg })
    })
})
