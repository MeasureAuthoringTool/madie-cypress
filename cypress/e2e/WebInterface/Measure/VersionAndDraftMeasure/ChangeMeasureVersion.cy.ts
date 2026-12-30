import { AdminUserProfilePage } from '../../../../Shared/AdminUserProfilePage'
import { CreateMeasurePage, SupportedModels } from '../../../../Shared/CreateMeasurePage'
import { Header } from '../../../../Shared/Header'
import { MeasureActionCenter } from '../../../../Shared/MeasureActionCenter'
import { MeasureCQL } from '../../../../Shared/MeasureCQL'
import { MeasureGroupPage } from '../../../../Shared/MeasureGroupPage'
import { MeasuresPage } from '../../../../Shared/MeasuresPage'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { TestData } from '../../../../Shared/TestData'
import { Utilities } from '../../../../Shared/Utilities'

describe('Change Measure Version from the measure list', { tags: '@ui' }, () => {
    let measureName = ''
    let cqlLibraryName = ''

    beforeEach(() => {
        const suffix = Date.now()
        measureName = `ChangeMeasureVersion${suffix}`
        cqlLibraryName = `${measureName}Library`

        CreateMeasurePage.CreateMeasureAPI(measureName, cqlLibraryName, SupportedModels.qiCore6, {
            measureCql: MeasureCQL.CQL_For_Cohort_Six,
            measureScoring: 'Cohort',
            patientBasis: 'boolean'
        })
        MeasureGroupPage.CreateCohortMeasureGroupAPI(false, false, 'Initial PopulationOne', 'boolean')
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        TestData.versionMeasure().its('status').should('eq', 200)

        OktaLogin.SessionLogin()
        cy.get(Header.mainMadiePageButton).click()
    })

    afterEach(() => Utilities.deleteMeasure(measureName, cqlLibraryName))

    it('reverts to the selected draft version and records the version change for the measure owner', () => {
        MeasuresPage.searchForMeasureByName(measureName)
        MeasuresPage.assertMeasureSearchRowContains(0, measureName)
        MeasuresPage.selectMeasure()
        cy.get('[data-testid="change-version-action-btn"]').should('be.enabled').click()

        AdminUserProfilePage.assertChangeVersionMeasureDetails(measureName, '1.0.000')
        AdminUserProfilePage.enterNewVersionNumberAndBlur('0.5.000')
        AdminUserProfilePage.blurIntendedFinalVersionNumber()
        AdminUserProfilePage.assertIntendedFinalVersionValidationError('Intended Final Version # is required.')
        AdminUserProfilePage.enterIntendedFinalVersionNumberAndBlur('1.5.000')
        AdminUserProfilePage.assertChangeVersionSummary('measure', '0.5.000', '1.5.000')
        AdminUserProfilePage.assertChangeVersionSaveEnabled()

        cy.intercept('PUT', '**/api/measures/*/correct-version*').as('correctMeasureVersion')
        AdminUserProfilePage.submitChangeVersion()

        cy.wait('@correctMeasureVersion').then((interception) => {
            expect(interception.response?.statusCode).to.eq(200)
            expect(interception.request.query).to.include({
                inCorrectVersion: '1.0.000',
                draftVersion: '0.5.000'
            })
        })
        cy.get(MeasuresPage.versionToastSuccessMsg)
            .should('be.visible')
            .and('contain.text', 'Version # changed successfully')
        cy.get(AdminUserProfilePage.changeVersionDialog).should('not.exist')
        cy.contains(`${MeasuresPage.measureListTitles} tbody tr`, measureName)
            .should('contain.text', '0.5.000')
            .and('contain.text', 'Draft')
        TestData.readMeasure().then((response) => {
            expect(response.body.version).to.eq('0.5.000')
            expect(response.body.measureMetaData.draft).to.eq(true)
        })

        MeasuresPage.selectMeasure()
        cy.get(MeasureActionCenter.actions.history.button).should('be.enabled').click()
        cy.get(MeasuresPage.userActionRow).should('contain.text', 'VERSION_REVERT')
        cy.get(MeasuresPage.harpIdRow).should('contain.text', OktaLogin.getUser(false))
        cy.get(MeasuresPage.additionalActionRow).should('contain.text', 'Reverted from version 1.0.000 to 0.5.000')
    })
})
