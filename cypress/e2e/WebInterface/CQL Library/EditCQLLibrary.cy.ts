import { OktaLogin } from "../../../Shared/OktaLogin"
import { CQLLibraryPage } from "../../../Shared/CQLLibraryPage"
import { Header } from "../../../Shared/Header"
import { CQLLibrariesPage } from "../../../Shared/CQLLibrariesPage"
import { Utilities } from "../../../Shared/Utilities"
import { MeasuresPage } from "../../../Shared/MeasuresPage"

const CQLLibraryName = 'SmokeEditLibrary' + Date.now()
const updatedCQLLibraryName = 'UpdatedSELibrary' + Date.now()
const CQLLibraryPublisher = 'SemanticBits'

describe('Smoke test - Edit CQL Library', { tags: '@ui' }, () => {

    before('Create Library', () => {

        CQLLibraryPage.createCQLLibraryAPI(CQLLibraryName, CQLLibraryPublisher)
        return OktaLogin.SessionLogin()
            .get(MeasuresPage.measureListTitles)
            .should('be.visible')
    })

    afterEach('Clean up', () => {
        return Utilities.deleteLibrary()
    })

    it('Edit CQL Library Name and verify the library is updated on CQL Library page', () => {

        //Edit CQL Library Name
        CQLLibrariesPage.openLibrariesList()
        CQLLibrariesPage.searchForLibraryByName(CQLLibraryName)
        CQLLibrariesPage.openLibraryDetailsFromCurrentList()

        cy.get(CQLLibraryPage.cqlLibraryNameTextbox).should('have.value', CQLLibraryName)
        cy.get(CQLLibraryPage.cqlLibraryNameTextbox).clear().type(updatedCQLLibraryName)
        cy.get(CQLLibraryPage.updateCQLLibraryBtn).click()

        cy.get(CQLLibraryPage.genericSuccessMessage).should('be.visible')
            .and('have.text', 'CQL updated successfully')

        cy.log('CQL Library Updated Successfully')

        //Navigate back to CQL Library page and verify if the Library Name is updated
        cy.get(Header.cqlLibraryTab).click()
        CQLLibrariesPage.searchForLibraryByName(updatedCQLLibraryName)
    })
})
