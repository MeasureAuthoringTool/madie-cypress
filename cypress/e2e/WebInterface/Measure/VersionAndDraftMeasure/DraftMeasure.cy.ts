import { OktaLogin } from "../../../../Shared/OktaLogin"
import { MeasuresPage } from "../../../../Shared/MeasuresPage"
import { MeasureGroupPage } from "../../../../Shared/MeasureGroupPage"
import { CreateMeasurePage, SupportedModels } from "../../../../Shared/CreateMeasurePage"
import { MeasureCQL } from "../../../../Shared/MeasureCQL"
import { Utilities } from "../../../../Shared/Utilities"
import { EditMeasureActions, EditMeasurePage } from "../../../../Shared/EditMeasurePage"
import { Header } from "../../../../Shared/Header"
import { CQLEditorPage } from "../../../../Shared/CQLEditorPage"
import { Toasts } from "../../../../Shared/Toasts"
import { MonacoEditor } from "../../../../Shared/MonacoEditor"
import { TestData } from '../../../../Shared/TestData'

let updatedMeasuresPageName = ''
let updatedMeasuresPageNameSecond = ''
let newMeasureName = ''
let newCqlLibraryName = ''
const qiCoreSixCohortMeasureCQL = MeasureCQL.CQL_For_Cohort_Six
const qiCoreFourCohortMeasureCQL = MeasureCQL.CQL_For_Cohort

const versionNumberFirst = '1.0.000'
const versionNumberSecond = '2.0.000'

describe('Draft and Version Validations -- add and cannot create draft of a draft that already exists tests', { tags: '@ui' }, () => {

    describe('QI-Core 6.0.0 draft behavior', () => {
        beforeEach('Create Measure, add Cohort group and Login', () => {

        newMeasureName = 'DraftVersionValidations' + Date.now()
        newCqlLibraryName = 'DraftVersionValidationsLib' + Date.now()

        CreateMeasurePage.CreateMeasureAPI(newMeasureName, newCqlLibraryName, SupportedModels.qiCore6, {
            measureCql: qiCoreSixCohortMeasureCQL,
            measureScoring: 'Cohort',
            patientBasis: 'boolean'
        })
        TestData.saveMeasureCql(qiCoreSixCohortMeasureCQL).then(TestData.expectSavedMeasureCql)
        MeasureGroupPage.CreateCohortMeasureGroupAPI(false, false, 'Initial PopulationOne', 'boolean')

        OktaLogin.SessionLogin()

        MeasuresPage.actionCenter('edit')
            return cy.get(EditMeasurePage.cqlEditorTab).should('be.visible')
        })

        it('Add Draft to the versioned measure', () => {
    
        updatedMeasuresPageName = 'UpdatedTestMeasures1' + Date.now()

        EditMeasurePage.actionCenter(EditMeasureActions.version)

        cy.reload()

        //verify that the CQL to ELM version is not empty
        cy.get(MeasuresPage.measureCQLToElmVersionTxtBox).should('not.be.empty')

        //navigate back to the main MADiE / measure list page
        cy.get(Header.mainMadiePageButton).click()

        MeasuresPage.actionCenter('draft')

        cy.get(MeasuresPage.updateDraftedMeasuresTextBox).clear().type(updatedMeasuresPageName)
        //intercept draft id once measure is drafted
        let currentUser = Cypress.expose('selectedUser')
        const filePath = 'cypress/fixtures/' + currentUser + '/measureId'
        cy.readFile(filePath).should('exist').then((fileContents) => {
            cy.intercept('POST', '/api/measures/' + fileContents + '/draft').as('draft')
        })
        cy.get(MeasuresPage.createDraftContinueBtn).click()
        cy.wait('@draft', { timeout: 60000 }).then((request) => {
            cy.writeFile(filePath, request?.response?.body.id)
        })
        cy.get(Toasts.generalToast).should('contain.text', 'New draft created successfully.')
        cy.log('Draft Created Successfully')

        //navigate back to the main MADiE / measure list page
        cy.get(Header.mainMadiePageButton).scrollIntoView().click()
        //Click on Edit Button
        MeasuresPage.actionCenter("edit")

        //verify that the CQL to ELM version is not empty
        cy.get(MeasuresPage.measureCQLToElmVersionTxtBox).should('not.be.empty')
        })

        it('User cannot create a draft for a measure / version, whom already has been drafted', () => {

        let versionNumber = '1.0.000'
        updatedMeasuresPageName = 'UpdatedMeasuresPageOne' + Date.now()

        EditMeasurePage.actionCenter(EditMeasureActions.version)

        cy.reload()

        cy.get(Header.mainMadiePageButton).click()
        MeasuresPage.validateVersionNumber(versionNumber)
        cy.log('Version Created Successfully')

        cy.intercept('POST', '**/draft').as('newDraft')

        MeasuresPage.selectMeasure()
        MeasuresPage.actionCenter('draft')
        cy.get(MeasuresPage.updateDraftedMeasuresTextBox).clear().type(updatedMeasuresPageName)
        cy.get(MeasuresPage.createDraftContinueBtn).click()

        // capture measureId for new draft
        let draftId
        cy.wait('@newDraft', { timeout: 25000 }).then(int => {
            draftId = int?.response?.body.id

            Utilities.waitForElementVisible('[data-testid=measure-action-' + draftId + ']', 30000)
            Utilities.waitForElementEnabled('[data-testid=measure-action-' + draftId + ']', 30000)
            cy.get('[data-testid=measure-action-' + draftId + ']').scrollIntoView()
            cy.get('[data-testid=measure-action-' + draftId + ']').click()

            //Verify draft button is not visible
            cy.get('[data-testid=draft-measure-' + draftId + ']').should('not.exist')
        })
        })
    })

    describe('QI-Core 4.1.1 to 6.0.0 migration restrictions', () => {
        beforeEach('Create a QI-Core 4.1.1 measure for migration validation', () => {
            newMeasureName = 'DraftVersionValidations' + Date.now()
            newCqlLibraryName = 'DraftVersionValidationsLib' + Date.now()

            CreateMeasurePage.CreateQICoreMeasureAPI(newMeasureName, newCqlLibraryName, qiCoreFourCohortMeasureCQL)
            TestData.saveMeasureCql(qiCoreFourCohortMeasureCQL).then(TestData.expectSavedMeasureCql)
            MeasureGroupPage.CreateCohortMeasureGroupAPI()

            OktaLogin.SessionLogin()
            MeasuresPage.actionCenter('edit')
            return cy.get(EditMeasurePage.cqlEditorTab).should('be.visible')
        })

        it('Tooltip appears and user is unable to draft a 4.1.1 of a measure that has a 6.0.0 on measureSet', () => {

        updatedMeasuresPageName = 'UpdatedDVValidations' + Date.now()

        EditMeasurePage.actionCenter(EditMeasureActions.version)

        cy.reload()

        cy.get(Header.mainMadiePageButton).click()
        MeasuresPage.validateVersionNumber(versionNumberFirst)
        cy.log('Major Version Created Successfully')

        MeasuresPage.selectMeasure()
        MeasuresPage.actionCenter('draft')
        cy.get(MeasuresPage.updateDraftedMeasuresTextBox).should('exist')
        cy.get(MeasuresPage.updateDraftedMeasuresTextBox).should('be.visible')
        cy.get(MeasuresPage.updateDraftedMeasuresTextBox).should('be.enabled')
        cy.get(MeasuresPage.updateDraftedMeasuresTextBox).clear().type(updatedMeasuresPageName)

        cy.get(MeasuresPage.createDraftContinueBtn).should('exist')
        cy.get(MeasuresPage.createDraftContinueBtn).should('be.visible')
        cy.get(MeasuresPage.createDraftContinueBtn).should('be.enabled')

        cy.get(MeasuresPage.draftModalSelectionBox).click()
        Utilities.waitForElementVisible(MeasuresPage.draftModalVersionSix, 5000)
        cy.get(MeasuresPage.draftModalVersionSix).click()

        CreateMeasurePage.clickCreateDraftButton()

        cy.get(Toasts.generalToast).should('contain.text', 'New draft created successfully.')
        cy.log('Draft Created Successfully')

        Utilities.waitForElementToNotExist(Toasts.otherSuccessToast, 30000)

        // allow for measures to load, if not already done
        Utilities.waitForElementVisible(MeasuresPage.measureListTitles, 45000)

        //Search for the Measure using Measure name
        cy.log('Search Measure with measure name')
        cy.get(MeasuresPage.searchInputBox).type(updatedMeasuresPageName).type('{enter}')
        cy.get(MeasuresPage.measureListTitles).should('contain', updatedMeasuresPageName)

        MeasuresPage.actionCenter('version')

        cy.get(MeasuresPage.measureVersionTypeDropdown).click()
        cy.get(MeasuresPage.measureVersionMajor).click()
        cy.get(MeasuresPage.confirmMeasureVersionNumber).type(versionNumberSecond)

        cy.get('.MuiDialogContent-root').click()

        cy.get(MeasuresPage.measureVersionContinueBtn).should('exist')
        cy.get(MeasuresPage.measureVersionContinueBtn).should('be.visible')
        cy.get(MeasuresPage.measureVersionContinueBtn).click()

        cy.get(Toasts.generalToast).should('contain.text', 'New version of measure is Successfully created')
        MeasuresPage.validateVersionNumber(versionNumberSecond)
        cy.log('Major Version Created Successfully')

        //Search for the Measure using original 4.1.1 Measure name
        cy.log('Search Measure with measure name')
        Utilities.dropdownSelect(MeasuresPage.filterByDropdown, 'Measure')
        cy.get(MeasuresPage.searchInputBox).clear().type(newMeasureName).type('{enter}')

        // expand to see original
        cy.get('[data-testid*="_expandArrow"]').click()
        cy.get(MeasuresPage.measureListTitles).should('contain', newMeasureName)

        // uncheck newer measure
        cy.get('[data-testid="row-item"]').find('input[type="checkbox"]').click()

        // check original measure
        cy.get('[class="expanded-row"]').find('input[type="checkbox"]').click()
        cy.wait(2000)
        cy.get('[data-testid="draft-action-tooltip"]').should('have.attr', 'aria-label', 'You cannot draft a 4.1.1 measure when a 6.0.0 version is available')
    })

        it('Change / update model from v4.1.1 - to - v6.0.0 with versioning and drafting but cannot draft from 6.0.0 - to - 4.1.1', () => {

        updatedMeasuresPageName = 'UpdatedTestMeasures1' + Date.now()
        updatedMeasuresPageNameSecond = 'UpdatedTestMeasures2' + Date.now()

        EditMeasurePage.actionCenter(EditMeasureActions.version)

        cy.reload()

        cy.get(Header.mainMadiePageButton).click()
        MeasuresPage.validateVersionNumber(versionNumberFirst)

        MeasuresPage.selectMeasure()
        MeasuresPage.actionCenter('draft')
        cy.get(MeasuresPage.updateDraftedMeasuresTextBox).should('exist')
        cy.get(MeasuresPage.updateDraftedMeasuresTextBox).should('be.visible')
        cy.get(MeasuresPage.updateDraftedMeasuresTextBox).should('be.enabled')
        cy.get(MeasuresPage.updateDraftedMeasuresTextBox).clear().type(updatedMeasuresPageName)

        cy.get(MeasuresPage.createDraftContinueBtn).should('exist')
        cy.get(MeasuresPage.createDraftContinueBtn).should('be.visible')
        cy.get(MeasuresPage.createDraftContinueBtn).should('be.enabled')

        cy.get(MeasuresPage.draftModalSelectionBox).click()
        Utilities.waitForElementVisible(MeasuresPage.draftModalVersionSix, 5000)
        cy.get(MeasuresPage.draftModalVersionSix).click()

        CreateMeasurePage.clickCreateDraftButton()

        cy.get(Toasts.generalToast).should('contain.text', 'New draft created successfully.')
        cy.log('v6 Draft Created Successfully')

        Utilities.waitForElementToNotExist(Toasts.otherSuccessToast, 30000)

        //Search for the Measure using Measure name
        cy.log('Search Measure with measure name')
        cy.get(MeasuresPage.searchInputBox).type(updatedMeasuresPageName).type('{enter}')
        cy.get(MeasuresPage.measureListTitles).should('contain', updatedMeasuresPageName)

        MeasuresPage.actionCenter('edit')

        //verify that the CQL to ELM version is not empty
        cy.get(MeasuresPage.measureCQLToElmVersionTxtBox).should('not.be.empty')

        CQLEditorPage.openMonacoCqlEditor()
        MonacoEditor.assertRenderedText(EditMeasurePage.monacoCqlEditor, 'library ' + newCqlLibraryName)
        MonacoEditor.assertRenderedText(EditMeasurePage.monacoCqlEditor, "using QICore version '6.0.0'")
        MonacoEditor.assertRenderedText(
            EditMeasurePage.monacoCqlEditor,
            "include FHIRHelpers version '4.1.000' called FHIRHelpers"
        )

        //navigate to main measure list page and version and draft to put measure back on 4.1.1 modal version
        cy.get(Header.mainMadiePageButton).click()
        MeasuresPage.actionCenter('version')

        cy.get(MeasuresPage.measureVersionTypeDropdown).click()
        cy.get(MeasuresPage.measureVersionMajor).click()
        cy.get(MeasuresPage.confirmMeasureVersionNumber).type(versionNumberSecond)

        cy.get('.MuiDialogContent-root').click()

        cy.get(MeasuresPage.measureVersionContinueBtn).should('exist')
        cy.get(MeasuresPage.measureVersionContinueBtn).should('be.visible')
        cy.get(MeasuresPage.measureVersionContinueBtn).click()

        cy.get(Toasts.generalToast).should('contain.text', 'New version of measure is Successfully created')
        MeasuresPage.validateVersionNumber(versionNumberSecond)
        cy.log('v6 Major Version Created Successfully')

        MeasuresPage.selectMeasure()
        MeasuresPage.actionCenter('draft')
        cy.get(MeasuresPage.updateDraftedMeasuresTextBox).should('exist')
        cy.get(MeasuresPage.updateDraftedMeasuresTextBox).should('be.visible')
        cy.get(MeasuresPage.updateDraftedMeasuresTextBox).should('be.enabled')
        cy.get(MeasuresPage.updateDraftedMeasuresTextBox).clear().type(updatedMeasuresPageNameSecond)

        cy.get(MeasuresPage.createDraftContinueBtn).should('exist')
        cy.get(MeasuresPage.createDraftContinueBtn).should('be.visible')
        cy.get(MeasuresPage.createDraftContinueBtn).should('be.enabled')

        cy.get(MeasuresPage.draftModalSelectionBox).click()
        cy.get(MeasuresPage.draftModalSelectionBox).should('not.contain.text', 'QI-Core v4.1.1')
        cy.get(MeasuresPage.draftModalSelectionBox).should('contain.text', 'QI-Core v6.0.0')
        })
    })
})
