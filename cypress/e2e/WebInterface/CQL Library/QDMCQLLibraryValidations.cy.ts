import { Header } from "../../../Shared/Header"
import { Utilities } from "../../../Shared/Utilities"
import { CQLLibraryPage } from "../../../Shared/CQLLibraryPage"
import { OktaLogin } from "../../../Shared/OktaLogin"
import { CQLLibrariesPage } from "../../../Shared/CQLLibrariesPage"
import { EditMeasurePage } from "../../../Shared/EditMeasurePage"
import { CQLEditorPage } from "../../../Shared/CQLEditorPage";
import { SupportedModels } from "../../../Shared/CreateMeasurePage"

let CQLLibraryName = 'TestLibrary' + Date.now()
let CQLLibraryPublisher = 'ICF'
let CQLLibraryNameWithUnderscore = 'Test_Library' + Date.now()
let updatedCQLLibraryName = 'Updated_TestLibrary' + Date.now()

describe('QDM CQL Library Validations', { tags: '@ui' }, () => {

    before('Create QDM Library', () => {

        CQLLibraryPage.createLibraryAPI(CQLLibraryName, SupportedModels.QDM, { publisher: CQLLibraryPublisher })           
    })

    beforeEach('Login', () => {

        OktaLogin.SessionLogin()
    })

    afterEach('Logout', () => {

        
    })

    it('Verify _ is allowed while creating QDM CQL Library', () => {

        cy.get(Header.cqlLibraryTab).should('exist')
        cy.get(Header.cqlLibraryTab).should('be.visible')
        cy.get(Header.cqlLibraryTab).click()

        Utilities.waitForElementVisible(CQLLibraryPage.LibFilterTextField, 60000)

        cy.get(CQLLibraryPage.createCQLLibraryBtn).should('be.visible')
        cy.get(CQLLibraryPage.createCQLLibraryBtn).should('be.enabled')
        cy.get(CQLLibraryPage.createCQLLibraryBtn).click()

        //Add CQL Library name with _
        cy.get(CQLLibraryPage.cqlLibraryNameTextbox).type(CQLLibraryNameWithUnderscore)
        CQLLibraryPage.selectCQLLibraryModel(SupportedModels.QDM)

        //enter description detail
        cy.get(CQLLibraryPage.cqlLibraryDesc).should('exist')
        cy.get(CQLLibraryPage.cqlLibraryDesc).should('be.visible')
        cy.get(CQLLibraryPage.cqlLibraryDesc).type('Some random data')

        //enter / select a publisher value
        cy.get(CQLLibraryPage.cqlLibraryCreatePublisher).should('exist')
        cy.get(CQLLibraryPage.cqlLibraryCreatePublisher).should('be.visible')
        cy.get(CQLLibraryPage.cqlLibraryCreatePublisher).type('SemanticBits{downArrow}{enter}')

        CQLLibraryPage.clickCreateLibraryButton()
        cy.get(EditMeasurePage.successMessage).should('contain.text', 'Cql Library successfully created')
    })

    it('Verify _ is allowed while editing QDM CQL Library name', () => {

        CQLLibrariesPage.openLibrariesList()
        CQLLibrariesPage.searchForLibraryByName(CQLLibraryName)
            .find('[data-testid^="cql-library-action-"]')
            .should('have.text', 'Edit')
            .click()
        cy.get('[data-testid="CQL Library Details"]').should('be.visible').click()

        cy.get(CQLLibraryPage.currentCQLLibName).clear().type(updatedCQLLibraryName)
        cy.get(CQLLibraryPage.updateCQLLibraryBtn).click()
        cy.get(CQLEditorPage.successfulCQLSaveNoErrors).should('be.visible')
        cy.get(CQLEditorPage.successfulCQLSaveNoErrors).should('contain.text', 'CQL updated successfully')
    })
})
