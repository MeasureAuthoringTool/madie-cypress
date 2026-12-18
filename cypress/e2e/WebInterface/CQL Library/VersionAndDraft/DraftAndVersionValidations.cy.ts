import { OktaLogin } from "../../../../Shared/OktaLogin"
import { CQLLibraryPage } from "../../../../Shared/CQLLibraryPage"
import { CQLLibrariesPage } from "../../../../Shared/CQLLibrariesPage"
import { Header } from "../../../../Shared/Header"
import { Utilities } from "../../../../Shared/Utilities"
import { SupportedModels } from "../../../../Shared/CreateMeasurePage"
import { QiCore6Cql } from "../../../../Shared/FHIRMeasuresCQL"
import { MonacoEditor } from '../../../../Shared/MonacoEditor'

let CqlLibraryOne = ''
let CqlLibraryOther = ''
let updatedCqlLibraryName = ''
const versionNumber = '1.0.000'
const validCql = QiCore6Cql.CQL_For_Cohort_Six

describe('Action Center Buttons - Draft and Version Validations', { tags: '@ui' }, () => {

    before('Create CQL Library for duplicate name test', () => {
        //create a single use CQL Library used for duplicate-name draft test
        CqlLibraryOther = 'Another' + Date.now()
        CQLLibraryPage.createLibraryAPI(CqlLibraryOther, SupportedModels.qiCore6, { cql: validCql })
    })

    beforeEach('Create CQL Library and Login', () => {
        //create a fresh CQL Library with valid CQL for versioning
        CqlLibraryOne = 'VersionLib' + Date.now()
        CQLLibraryPage.createLibraryAPI(CqlLibraryOne, SupportedModels.qiCore6, { cql: validCql })
        OktaLogin.SessionLogin()
    })

    it('User cannot create a draft of a draft that already exists, while the version is still open', () => {

        updatedCqlLibraryName = 'UpdatedCQLLibraryOne' + Date.now()

        cy.get(Header.cqlLibraryTab).click()
        CQLLibrariesPage.cqlLibraryActionCenter('version')

        cy.get(CQLLibrariesPage.versionLibraryRadioButton).eq(0).click()
        cy.get(CQLLibrariesPage.createVersionContinueButton).click()
        cy.get(CQLLibrariesPage.VersionDraftMsgs).should('contain.text', 'New version of CQL Library is Successfully created')
        CQLLibrariesPage.validateVersionNumber(CqlLibraryOne, versionNumber)
        cy.log('Version Created Successfully')

        CQLLibrariesPage.cqlLibraryActionCenter('draft')
        cy.get(CQLLibrariesPage.updateDraftedLibraryTextBox).clear().type(updatedCqlLibraryName)
        cy.get(CQLLibrariesPage.createDraftContinueBtn).click()
        cy.get(CQLLibrariesPage.VersionDraftMsgs).should('contain.text', 'New Draft of CQL Library is Successfully created')
        cy.get(CQLLibrariesPage.cqlLibraryVersionList).should('contain', '1.0.000')
        cy.log('Draft Created Successfully')

        Utilities.waitForElementVisible('[data-testid="measure-name-0_select"]', 30000)
        cy.get('[data-testid="measure-name-0_select"]').find('[class="px-1"]').find('[class=" cursor-pointer"]').scrollIntoView().click()
        cy.get(CQLLibrariesPage.actionCenterDraftBtn).should('be.disabled')
    })

    it('Verify the CQL Library updates are restricted after Version is created', () => {

        updatedCqlLibraryName = 'UpdatedCQLLibraryOne' + Date.now()

        cy.get(Header.cqlLibraryTab).click()
        CQLLibrariesPage.cqlLibraryActionCenter('version')
        cy.get(CQLLibrariesPage.versionLibraryRadioButton).eq(0).click()
        cy.get(CQLLibrariesPage.createVersionContinueButton).click()
        cy.get(CQLLibrariesPage.VersionDraftMsgs).should('contain.text', 'New version of CQL Library is Successfully created')
        CQLLibrariesPage.validateVersionNumber(CqlLibraryOne, versionNumber)
        cy.log('Version Created Successfully')

        CQLLibrariesPage.clickViewforCreatedLibrary()
        cy.get(CQLLibrariesPage.editCQLLibraryAlertMessage).should('contain.text', 'CQL Library is not a draft. Only drafts can be edited.')
    })

    it('Draft cannot be saved with a name that exists for a different library', () => {

        cy.get(Header.cqlLibraryTab).click()
        CQLLibrariesPage.cqlLibraryActionCenter('version')
        cy.get(CQLLibrariesPage.versionLibraryRadioButton).eq(0).click()
        cy.get(CQLLibrariesPage.createVersionContinueButton).click()
        cy.get(CQLLibrariesPage.VersionDraftMsgs).should('contain.text', 'New version of CQL Library is Successfully created')
        CQLLibrariesPage.validateVersionNumber(CqlLibraryOne, versionNumber)
        cy.log('Version Created Successfully')

        CQLLibrariesPage.cqlLibraryActionCenter('draft')
        cy.get(CQLLibrariesPage.updateDraftedLibraryTextBox).clear().type(CqlLibraryOther)
        cy.get(CQLLibrariesPage.createDraftContinueBtn).click()
        cy.get(CQLLibrariesPage.VersionDraftMsgs).should('contain.text', 'Requested Cql Library cannot be drafted. Library name must be unique.')
        cy.log('Draft was not created due to the attempt to use the name of an already existing Library')
    })

    it('User can not version CQL Library if there is no CQL', () => {

        CQLLibrariesPage.clickEditforCreatedLibrary()

        // Clear the complete Monaco document so version validation exercises an empty library.
        MonacoEditor.clearDocument(CQLLibraryPage.cqlLibraryEditorTextBox, 'center')
        cy.get(CQLLibraryPage.cqlLibraryEditorTextBox).should(($editor) => {
            expect($editor.text().trim(), 'rendered CQL after clearing').to.be.empty
        })

        cy.get(CQLLibraryPage.updateCQLLibraryBtn).should('exist')
        cy.get(CQLLibraryPage.updateCQLLibraryBtn).should('be.visible')
        cy.get(CQLLibraryPage.updateCQLLibraryBtn).should('be.enabled')
        cy.get(CQLLibraryPage.updateCQLLibraryBtn).click()
        Utilities.waitForElementDisabled(CQLLibraryPage.updateCQLLibraryBtn, 15000)

        cy.get(Header.cqlLibraryTab).click()
        CQLLibrariesPage.cqlLibraryActionCenter('version')
        cy.get(CQLLibrariesPage.versionLibraryRadioButton).eq(0).click()
        cy.get('#create-version-helper').should('contain.text', 'Versioning cannot be done as there is no associated Cql with this library')

        //Click on cancel version button
        cy.get(CQLLibrariesPage.versionCancelBtn).click()
    })
})
