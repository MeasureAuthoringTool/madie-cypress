import { OktaLogin } from "../../../../Shared/OktaLogin"
import { CQLLibraryPage, EditLibraryActions } from "../../../../Shared/CQLLibraryPage"
import { CQLLibrariesPage } from "../../../../Shared/CQLLibrariesPage"
import { Header } from "../../../../Shared/Header"
import { Utilities } from "../../../../Shared/Utilities"
import { MeasuresPage } from "../../../../Shared/MeasuresPage"
import { SupportedModels } from "../../../../Shared/CreateMeasurePage"
import { QiCore6Cql } from "../../../../Shared/FHIRMeasuresCQL"

let CqlLibraryOne: string
const versionNumber = '1.0.000'
const validCql = QiCore6Cql.CQL_For_Cohort_Six

describe('Action Center Buttons - Add Version to CQL Library', { tags: '@ui' }, () => {

    beforeEach('Create CQL Library and Login', () => {

        CqlLibraryOne = 'AddLibraryVersion' + Date.now()
        CQLLibraryPage.createLibraryAPI(CqlLibraryOne, SupportedModels.qiCore6, { cql: validCql })
        OktaLogin.Login()
    })

    it('Add Version to the CQL Library from My Libraries', () => {

        cy.get(Header.cqlLibraryTab).click()
        CQLLibrariesPage.cqlLibraryActionCenter('version')

        cy.get(CQLLibrariesPage.versionLibraryRadioButton).should('exist')
        cy.get(CQLLibrariesPage.versionLibraryRadioButton).should('be.enabled')
        cy.get(CQLLibrariesPage.versionLibraryRadioButton).eq(0).click()

        cy.get(CQLLibrariesPage.createVersionContinueButton).should('exist')
        cy.get(CQLLibrariesPage.createVersionContinueButton).should('be.visible')
        cy.get(CQLLibrariesPage.createVersionContinueButton).click()
        cy.get(CQLLibrariesPage.VersionDraftMsgs).should('contain.text', 'New version of CQL Library is Successfully created')
        CQLLibrariesPage.validateVersionNumber(CqlLibraryOne, versionNumber)
        cy.log('Version Created Successfully')
    })

    it('Add Version to the CQL Library from the Edit Library screen', () => {

        cy.get(Header.cqlLibraryTab).click()
        CQLLibrariesPage.clickEditforCreatedLibrary()

        cy.get(CQLLibraryPage.libraryInfoPanel).contains('0.0.000').should('be.visible')

        CQLLibraryPage.actionCenter(EditLibraryActions.version)

        cy.get(CQLLibraryPage.genericSuccessMessage).should('contain.text', 'New version of CQL Library is Successfully created.')

        cy.get(CQLLibraryPage.libraryInfoPanel).contains(versionNumber).should('be.visible')
    })

    it('Non Measure owner unable to Version CQL Library using Action Center buttons', () => {

        OktaLogin.UILogout()
        cy.clearAllCookies()
        cy.clearLocalStorage()
        cy.clearAllSessionStorage({ log: true })

        cy.setAccessTokenCookieALT()
        OktaLogin.AltLogin()
        Utilities.waitForElementVisible(MeasuresPage.measureListTitles, 60000)

        cy.get(Header.cqlLibraryTab).click()
        cy.get(CQLLibraryPage.sharedLibrariesTab).click().wait(1500)
        cy.get(CQLLibraryPage.allLibrariesTab).click()

        Utilities.waitForElementVisible('[data-testid="measure-name-0_select"]', 600000)
        cy.get('[data-testid="measure-name-0_select"]').find('[class="px-1"]').find('[class=" cursor-pointer"]').scrollIntoView().click()

        //Verify that the Version button is disabled for Non Measure owner
        cy.get(CQLLibrariesPage.actionCenterVersionBtn).should('be.visible')
        cy.get(CQLLibrariesPage.actionCenterVersionBtn).should('be.disabled')

        cy.contains('View').click()

        //Version button should not exist
        cy.get(CQLLibraryPage.actionCenterButton).click()
        cy.get(CQLLibrariesPage.actionCenterVersionBtn).should('not.exist')
    })
})
