import { OktaLogin } from '../../../Shared/OktaLogin'
import { CreateMeasurePage, SupportedModels } from '../../../Shared/CreateMeasurePage'
import { MeasuresPage } from '../../../Shared/MeasuresPage'
import { EditMeasurePage } from '../../../Shared/EditMeasurePage'
import { Utilities } from '../../../Shared/Utilities'

let measureOne = ''
let CqlLibraryOne = ''
let measureTwo = ''
let CqlLibraryTwo = ''
const now = Date.now()

describe('Delete Measure', { tags: '@ui' }, () => {
    beforeEach('Create measure and Login', () => {
        measureOne = 'DeleteMeasure1' + now
        CqlLibraryOne = 'DeleteLibrary1' + now
        CreateMeasurePage.CreateMeasureAPI(measureOne, CqlLibraryOne, SupportedModels.qiCore6)
        OktaLogin.Login()
    })

    it('Verify Measure Owner can Delete Measure through Action center', () => {
        MeasuresPage.actionCenter('delete')

        EditMeasurePage.assertDeleteMeasureConfirmation(measureOne)
        cy.get(EditMeasurePage.deleteMeasureConfirmationButton).click()

        Utilities.validateToastMessage('Measure successfully deleted')

        //Verify the deleted measure on My Measures page list
        cy.get(MeasuresPage.measureListTitles).should('not.contain', measureOne)

        //Navigate to All Measures tab
        cy.get(MeasuresPage.allMeasuresTab).click()
        //Verify the deleted measure on All Measures page list
        cy.get(MeasuresPage.measureListTitles).should('not.contain', measureOne)
    })
})

describe('Delete Measure ownership validation', { tags: ['@ui', '@pair'] }, () => {
    beforeEach('Create measure and Login as ALT User', () => {
        measureTwo = 'DeleteMeasure2' + now
        CqlLibraryTwo = 'DeleteLibrary2' + now
        CreateMeasurePage.CreateMeasureAPI(measureTwo, CqlLibraryTwo, SupportedModels.qiCore6)

        OktaLogin.AltLogin()
    })

    afterEach('Logout and cleanup', () => {
        Utilities.deleteMeasure()
    })

    it('Verify Non Measure Owner can not Delete Measure through Action center', () => {
        let currentUser = Cypress.expose('selectedUser')
        //Verify the Measure is not on My Measures Page List
        cy.get(MeasuresPage.measureListTitles).should('not.contain', measureTwo)

        //Navigate to All Measures tab
        cy.get(MeasuresPage.allMeasuresTab).click()

        cy.readFile('cypress/fixtures/' + currentUser + '/measureId')
            .should('exist')
            .then((fileContents) => {
                cy.get('[data-testid="measure-name-' + fileContents + '_select"]')
                    .find('[class="px-1"]')
                    .find('[class=" cursor-pointer"]')
                    .click()
            })

        cy.get('[data-testid="delete-action-btn"]').should('not.be.enabled')
    })
})
