import { OktaLogin } from '../../../../Shared/OktaLogin'
import { Utilities } from '../../../../Shared/Utilities'
import { MeasuresPage } from '../../../../Shared/MeasuresPage'
import { EditMeasurePage } from '../../../../Shared/EditMeasurePage'
import { Header } from '../../../../Shared/Header'
import { CreateMeasurePage, SupportedCompositeModels } from '../../../../Shared/CreateMeasurePage'
import { MeasureGroupPage } from '../../../../Shared/MeasureGroupPage'
import { TestCasesPage } from '../../../../Shared/TestCasesPage'
import { TestCaseBuilder } from '../../../../Shared/TestCaseBuilder'
import { TestCaseJson } from '../../../../Shared/TestCaseJson'
import { TestData } from '../../../../Shared/TestData'
import { step } from '../../../../utils/step'

const testCase = TestCaseJson.TestCaseJson_CohortPatientBoolean_PASS

const createCompositeMeasureAndEdit = (): string => {
    const measureName = 'CompositeTestMeasure' + Date.now()
    const cqlLibraryName = 'CompositeTestLibrary' + Date.now()

    CreateMeasurePage.CreateCompositeMeasure(measureName, cqlLibraryName, SupportedCompositeModels.qiCore6)
    cy.get(Header.mainMadiePageButton).click()
    MeasuresPage.searchForMeasureByName(measureName)
    MeasuresPage.assertMeasureSearchRowContains(0, measureName)
    MeasuresPage.actionCenter('edit', 0, { expectCqlEditorTab: false })
    cy.get(EditMeasurePage.cqlEditorTab).should('not.exist')

    return measureName
}

const saveCompositePopulationCriteria = (): void => {
    cy.get(EditMeasurePage.measureGroupsTab).should('be.visible').click()
    cy.get(MeasureGroupPage.compositeScoring).should('contain.text', 'Composite')
    Utilities.setMeasureGroupType()
    cy.get(CreateMeasurePage.compositeScoringSelect).click()
    cy.get(MeasureGroupPage.compositeOpportunityOption).click()

    cy.get(MeasureGroupPage.saveMeasureGroupDetails).should('be.visible').and('be.enabled').click()
    cy.get(MeasureGroupPage.successfulSaveMeasureGroupMsg)
        .should('exist')
        .and('contain.text', 'Population details for this group saved successfully.')
}

const createCompositeMeasureWithPopulationCriteria = (): string => {
    const measureName = createCompositeMeasureAndEdit()
    saveCompositePopulationCriteria()
    return measureName
}

const reopenMeasureForTestCases = (measureName: string): void => {
    step('Reopen Measure for Test Cases')
    cy.get(Header.mainMadiePageButton).click()
    MeasuresPage.searchForMeasureByName(measureName)
    MeasuresPage.assertMeasureSearchRowContains(0, measureName)
    MeasuresPage.actionCenter('edit', 0, { expectCqlEditorTab: false })
}

const createTestCaseAndOpenEditPage = (): void => {
    TestCasesPage.createTestCase('title', 'desc', 'series')
    TestCasesPage.clickEditforCreatedTestCase()
}

const openCompositeTestCaseAsReadOnlyUser = (measureName: string): void => {
    TestCasesPage.returnToTestCasesList(TestCasesPage.testCaseListTable)
    TestData.requestMeasureLock('DELETE').its('status').should('eq', 200)
    OktaLogin.AltLogin()
    cy.get(MeasuresPage.allMeasuresTab).should('be.visible').click()
    MeasuresPage.searchForMeasureByName(measureName)
    MeasuresPage.assertMeasureSearchRowContains(0, measureName)
    MeasuresPage.actionCenter('edit', 0, { expectCqlEditorTab: false })
    TestCasesPage.clickEditforCreatedTestCase(false, TestCasesPage.roTestCaseTitle)
}

describe('Create Composite Measure', { tags: '@ui' }, () => {
    beforeEach('Login', () => {
        return OktaLogin.SessionLogin().then(() => cy.get(MeasuresPage.allMeasuresTab).should('be.visible'))
    })

    afterEach('Cleanup and Logout', () => {
        return Utilities.deleteMeasure()
    })

    it('Create QI Core Composite Measure and add Population Criteria', () => {
        createCompositeMeasureWithPopulationCriteria()
    })
    it('Validate Composite Test Case Tabs', () => {
        createCompositeMeasureAndEdit()
        createTestCaseAndOpenEditPage()

        cy.get(TestCasesPage.compositeAvailableTab)
            .should('be.visible')
            .and('have.attr', 'aria-selected', 'true')
            .and('contain.text', 'Available')
        cy.get(TestCasesPage.compositeAddedTab).should('be.visible').and('contain.text', 'Added')
        cy.get(TestCasesPage.compositeJsonTab).should('be.visible').and('contain.text', 'JSON')
    })

    it('Validate Composite Measure Insert Existing Test Case Button Functionality', () => {
        createCompositeMeasureAndEdit()
        createTestCaseAndOpenEditPage()

        cy.get(TestCasesPage.compositeInsertTestCaseBtn).should('be.visible')
        cy.get(TestCasesPage.compositeInsertTestCaseBtn).click()
        cy.get(TestCasesPage.compositeBackToAllProfilesBtn).should('be.visible')
        cy.get(TestCasesPage.compositeBackToAllProfilesBtn).click()
    })

    it('Validate "How it Works" help text within inserting profiles to Test Case Measures', () => {
        createCompositeMeasureAndEdit()
        createTestCaseAndOpenEditPage()
        cy.get(TestCasesPage.compositeInsertTestCaseBtn).should('be.visible')
        cy.get(TestCasesPage.compositeInsertTestCaseBtn).click()
        cy.get(TestCasesPage.compositeTCHowItWorksLink).should('be.visible').click()
        cy.get(TestCasesPage.compositeTCHowItWorksContent).should('be.visible')
        cy.get(TestCasesPage.compositeTCHowItWorksContent)
            .should('contain.text', 'This workflow allows you to insert all profiles from a selected test case')
            .and('contain.text', 'Select the measure that contains the test case you want to insert.')
            .and('contain.text', 'Select the test case you want to insert profiles from.')
            .and('contain.text', 'Select Insert.')
        cy.get(TestCasesPage.compositeTCHowItWorksLinkCloseBtn).should('be.visible').click()
        cy.get(TestCasesPage.compositeTCHowItWorksContent).should('not.exist')
    })

    it('Create Composite Measure and Edit Test Case through Added Builder Tab', () => {
        const measureName = createCompositeMeasureWithPopulationCriteria()
        reopenMeasureForTestCases(measureName)
        createTestCaseAndOpenEditPage()

        cy.get(TestCasesPage.compositeAddedTab).should('be.visible').click()
        TestCaseBuilder.openAddedResourceByProfile('QICore Patient')
    })
    it('Create Composite Measure and Edit Test Case through Added Json Tab', () => {
        const measureName = createCompositeMeasureWithPopulationCriteria()
        reopenMeasureForTestCases(measureName)
        createTestCaseAndOpenEditPage()

        TestCasesPage.editTestCaseJson(testCase, true, true)
        TestCasesPage.saveTestCaseAndWait()
        //Validate Edit and Json tab is editable and available respectively
    })
    it('Create Composite Measure and Verify Read Only Viewer Cannot Edit Test Case through Added Json Tab', () => {
        const measureName = createCompositeMeasureWithPopulationCriteria()
        reopenMeasureForTestCases(measureName)
        createTestCaseAndOpenEditPage()

        openCompositeTestCaseAsReadOnlyUser(measureName)
        cy.get(TestCasesPage.compositeJsonTab).should('be.visible').click()
        cy.get(TestCasesPage.monacoJsonEditorSurface).should('be.visible')
        cy.get(TestCasesPage.editTestCaseSaveButton).should('be.disabled')
    })
    it('Create Composite Measure and Verify Read Only Viewer Cannot Edit Test Case through Added Builder Tab', () => {
        const measureName = createCompositeMeasureWithPopulationCriteria()
        reopenMeasureForTestCases(measureName)
        createTestCaseAndOpenEditPage()

        openCompositeTestCaseAsReadOnlyUser(measureName)
        cy.get(TestCasesPage.compositeAddedTab).should('be.visible').click()
        TestCaseBuilder.assertAddedResourceViewOnly('QICore Patient')
        cy.get(TestCasesPage.editTestCaseSaveButton).should('be.disabled')
        cy.get(TestCasesPage.compositeAddedPanel).should('be.visible')
    })
})
