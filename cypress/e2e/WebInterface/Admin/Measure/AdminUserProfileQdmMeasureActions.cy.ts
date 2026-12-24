import { AdminUserProfilePage } from '../../../../Shared/AdminUserProfilePage'
import { CreateMeasurePage } from '../../../../Shared/CreateMeasurePage'
import { EditMeasurePage } from '../../../../Shared/EditMeasurePage'
import { MeasureCQL } from '../../../../Shared/MeasureCQL'
import { MeasuresPage } from '../../../../Shared/MeasuresPage'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { Utilities } from '../../../../Shared/Utilities'

describe('Admin user profile QDM Measure actions', { tags: ['@ui', '@admin'] }, () => {
    let measureName = ''
    let cqlLibraryName = ''
    let profileOwner = ''

    beforeEach(() => {
        const uniqueSuffix = Date.now()
        measureName = `AdminProfileQdm${uniqueSuffix}`
        cqlLibraryName = `AdminProfileQdmLib${uniqueSuffix}`
        profileOwner = OktaLogin.getUser(false)

        CreateMeasurePage.CreateQDMMeasureAPI(
            measureName,
            cqlLibraryName,
            MeasureCQL.returnBooleanPatientBasedQDM_CQL
        )

        OktaLogin.AdminLogin()
        AdminUserProfilePage.openUserProfile(profileOwner)
        AdminUserProfilePage.openMeasuresTab(MeasuresPage.ownedMeasures)
        AdminUserProfilePage.selectMeasureByName(measureName)
        cy.contains(`${AdminUserProfilePage.measuresTable} tbody tr`, measureName)
            .should('be.visible')
            .and('contain.text', 'QDM')
    })

    afterEach(() => {
        Utilities.deleteMeasure()
    })

    it('enables QDM single-measure actions and opens the QDM export modal', () => {
        AdminUserProfilePage.assertEnabledAction(
            AdminUserProfilePage.exportButton,
            AdminUserProfilePage.exportTooltip,
            'Export measure'
        )
        AdminUserProfilePage.assertEnabledAction(
            AdminUserProfilePage.humanReadableButton,
            AdminUserProfilePage.humanReadableTooltip,
            'View human readable'
        )
        AdminUserProfilePage.assertEnabledAction(
            AdminUserProfilePage.historyButton,
            AdminUserProfilePage.historyTooltip,
            'View measure history'
        )

        cy.get(AdminUserProfilePage.exportButton).click()
        cy.get(MeasuresPage.exportDialog).should('be.visible').and('contain.text', 'Export Measure')
            .and('not.contain.text', 'Export Measure - FHIR')
        cy.get(MeasuresPage.executableExportOption).find('input').should('be.checked')
        cy.get(MeasuresPage.executableExportOption)
            .should('contain.text', 'HQMF XML file')
            .and('contain.text', 'Includes error, warning, and info messages, if applicable')
        MeasuresPage.selectExportOption(true)
        cy.get(MeasuresPage.publishableExportOption)
            .should('contain.text', 'Publishable Export')
            .and('contain.text', 'Only includes error messages, if applicable')
    })

    it('opens Human Readable for a QDM Measure', () => {
        cy.get(AdminUserProfilePage.humanReadableButton).should('be.enabled').click()
        cy.get(EditMeasurePage.humanReadablePopup).should('be.visible').and('contain.text', 'Human Readable')
    })

    it('opens Measure History for a QDM Measure', () => {
        cy.get(AdminUserProfilePage.historyButton).should('be.enabled').click()
        cy.get('[data-testid="measure-history-header"]').should('be.visible')
    })
})
