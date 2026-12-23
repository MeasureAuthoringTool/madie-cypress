import { MeasureCQL } from '../../../../Shared/MeasureCQL'
import { CreateMeasurePage, SupportedModels } from '../../../../Shared/CreateMeasurePage'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { Utilities } from '../../../../Shared/Utilities'
import { MeasuresPage } from '../../../../Shared/MeasuresPage'
import { EditMeasureActions, EditMeasurePage } from '../../../../Shared/EditMeasurePage'
import { CQLEditorPage } from '../../../../Shared/CQLEditorPage'
import { Header } from '../../../../Shared/Header'
import { TestCaseAction, TestCasesPage } from '../../../../Shared/TestCasesPage'
import { TestCaseJson } from '../../../../Shared/TestCaseJson'
import { MeasureGroupPage, MeasureScoring, MeasureType, PopulationBasis } from '../../../../Shared/MeasureGroupPage'
import { Toasts } from '../../../../Shared/Toasts'
import { MonacoEditor } from '../../../../Shared/MonacoEditor'
import { TestData } from '../../../../Shared/TestData'

const measureCQL = MeasureCQL.SBTEST_CQL
const invalidTestCaseJson = TestCaseJson.TestCaseJson_Invalid
const cohortMeasureCQL = MeasureCQL.CQL_For_Cohort_Six
const testCaseJson = TestCaseJson.TestCaseJson_Valid
const validCohortTestCaseJson = TestCaseJson.TestCaseJson_CohortPatientBoolean_PASS
const testCaseTitle = 'TestcaseTitle'
const testCaseDescription = 'Description' + Date.now()
const testCaseSeries = 'SBTestSeries'

function generateMeasureCQLWithErrors(libraryName: string): string {
    return (
        'library ' +
        libraryName +
        " version '0.0.000'\n" +
        "using QICore version '6.0.0'\n" +
        "include FHIRHelpers version '4.4.000' \n" +
        'valueset "ONC Administrative Sex": \'http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.113762.1.4.1\' \n' +
        'valueset "Race": \'http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.114222.4.11.836\'\n' +
        'valueset "Ethnicity": \'http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.114222.4.11.837\'\n' +
        'valueset "Payer": \'http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.114222.4.11.3591\'\n' +
        'valueset "Female": \'http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.113883.3.560.100.2\'\n' +
        'valueset "Home Healthcare Services": \'http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.113883.3.464.1003.101.12.1016\'\n' +
        'valueset "Hysterectomy with No Residual Cervix": \'http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.113883.3.464.1003.198.12.1014\'\n' +
        'valueset "Office Visit": \'http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.113883.3.464.1003.101.12.1001\'\n' +
        'valueset "Pap Test": \'http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.113883.3.464.1003.108.12.1017\'\n' +
        'valueset "Preventive Care Services - Established Office Visit, 18 and Up": \'http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.113883.3.464.1003.101.12.1025\'\n' +
        'valueset "HPV Test": \'\')'
    )
}

describe('Measure Versioning validations', { tags: '@ui' }, () => {
    let newCqlLibraryName = ''

    beforeEach('Create Measure and Login', () => {
        let randValue = Math.floor(Math.random() * 2000 + 3)
        let newMeasureName = 'VersionValidationsA' + Date.now() + randValue
        newCqlLibraryName = 'VersionValidationsLibA' + Date.now() + randValue
        CreateMeasurePage.CreateMeasureAPI(newMeasureName, newCqlLibraryName, SupportedModels.qiCore6, {
            measureCql: cohortMeasureCQL
        })
        MeasureGroupPage.CreateCohortMeasureGroupAPI(false, false, 'Initial PopulationOne', 'boolean')
        OktaLogin.SessionLogin()
    })

    afterEach('Logout and Clean up', () => {
        Utilities.deleteMeasure()
    })

    it('User can not version Measure if there is no CQL', () => {
        MeasuresPage.actionCenter('edit')
        CQLEditorPage.openMonacoCqlEditor()
        MonacoEditor.clearDocument(EditMeasurePage.monacoCqlEditor)
        CQLEditorPage.saveMonacoCql({ appendNewLine: false, collapseEditor: true })
        cy.get(Header.measures).click()

        MeasuresPage.actionCenter('version')

        cy.get(MeasuresPage.measureVersionTypeDropdown).click()
        cy.get(MeasuresPage.measureVersionMajor).click().wait(1000)
        Utilities.waitForElementVisible(MeasuresPage.confirmMeasureVersionNumber, 7000)
        cy.get(MeasuresPage.confirmMeasureVersionNumber).type('1.0.000')
        cy.get(MeasuresPage.measureVersionContinueBtn)
            .should('be.visible')
            .then(($continueButton) => {
                if ($continueButton.is(':disabled')) {
                    expect($continueButton).to.be.disabled
                    return
                }

                cy.wrap($continueButton).click()
                cy.get('.toast').should('contain.text', 'Requested measure cannot be versioned')
                cy.get(MeasuresPage.measureVersionHelperText).should(
                    'contain.text',
                    'Please include valid CQL in the CQL editor to version before versioning this measure'
                )
            })
    })

    it('User can not Version if the Measure CQL has errors', () => {
        TestData.readMeasure<any>().then((response) => {
            expect(response.status).to.eq(200)

            return TestData.updateMeasure({
                ...response.body,
                cql: generateMeasureCQLWithErrors(newCqlLibraryName),
                cqlErrors: true
            })
                .its('status')
                .should('eq', 200)
        })

        MeasuresPage.actionCenter('version')

        cy.get(MeasuresPage.measureVersionTypeDropdown).click()
        cy.get(MeasuresPage.measureVersionMajor).click().wait(1000)
        Utilities.waitForElementVisible(MeasuresPage.confirmMeasureVersionNumber, 7000)
        cy.get(MeasuresPage.confirmMeasureVersionNumber).type('1.0.000')

        cy.get(MeasuresPage.measureVersionContinueBtn).should('exist')
        cy.get(MeasuresPage.measureVersionContinueBtn).should('be.visible')
        cy.get(MeasuresPage.measureVersionContinueBtn).click()
        cy.get('.toast').should('contain.text', 'Requested measure cannot be versioned')
        cy.get(MeasuresPage.measureVersionHelperText).should(
            'contain.text',
            'Please include valid CQL in the CQL editor to version before versioning this measure'
        )
    })
})

describe('Measure Versioning when the measure has test case with errors', { tags: '@ui' }, () => {
    let newMeasureName = ''
    let newCqlLibraryName = ''

    beforeEach('Create Measure and Login', () => {
        let randValue = Math.floor(Math.random() * 2000 + 3)
        newMeasureName = 'VersionValidationsB' + Date.now() + randValue
        newCqlLibraryName = 'VersionValidationsLibB' + Date.now() + randValue
        CreateMeasurePage.CreateMeasureAPI(newMeasureName, newCqlLibraryName, SupportedModels.qiCore6, {
            measureCql: cohortMeasureCQL
        })
        TestData.saveMeasureCql(cohortMeasureCQL).then(TestData.expectSavedMeasureCql)
        MeasureGroupPage.CreateMeasureGroupAPI(MeasureType.outcome, PopulationBasis.boolean, MeasureScoring.Cohort, {
            initialPopulation: 'Initial PopulationOne'
        })
        OktaLogin.SessionLogin()

        MeasuresPage.actionCenter('edit')
        return cy.then(() => undefined)
    })

    afterEach('Clean up', () => {
        return Utilities.deleteVersionedMeasure(newMeasureName, newCqlLibraryName)
    })

    it('User receives "Version Measures with Invalid Test Cases?" prompt / modal, if measure has test case with errors', () => {
        let currentUser = Cypress.expose('selectedUser')
        let versionNumber = '1.0.000'

        cy.get(EditMeasurePage.testCasesTab).click()

        TestCasesPage.createTestCase(
            testCaseTitle,
            testCaseDescription,
            testCaseSeries,
            invalidTestCaseJson,
            false,
            true
        )
        cy.get(TestCasesPage.testCaseStatus, { timeout: 90000 }).should('contain.text', 'Invalid')

        //Navigate to Measures Page
        cy.get(Header.measures).click()

        MeasuresPage.actionCenter('version', 0)

        cy.get(MeasuresPage.measureVersionTypeDropdown).click()
        cy.get(MeasuresPage.measureVersionMajor).click().wait(1000)
        Utilities.waitForElementVisible(MeasuresPage.confirmMeasureVersionNumber, 7000)
        cy.get(MeasuresPage.confirmMeasureVersionNumber).type('1.0.000')

        cy.get(MeasuresPage.measureVersionContinueBtn).should('exist')
        cy.get(MeasuresPage.measureVersionContinueBtn).should('be.visible')
        cy.get(MeasuresPage.measureVersionContinueBtn).click()

        Utilities.waitForElementVisible(TestCasesPage.discardChangesConfirmationBody, 20000)

        cy.get(TestCasesPage.discardChangesConfirmationBody).should(
            'contain.text',
            'You have test cases that are invalid.'
        )
        cy.get(TestCasesPage.discardChangesConfirmationBody).should(
            'not.contain.text',
            'Test cases cannot be edited after being versioned'
        )

        cy.get(TestCasesPage.versionMeasurewithTCErrorsCancel).click()

        Utilities.waitForElementToNotExist(TestCasesPage.discardChangesConfirmationBody, 20000)

        cy.readFile('cypress/fixtures/' + currentUser + '/measureId')
            .should('exist')
            .then((fileContents) => {
                cy.get('[data-testid="measure-name-' + fileContents + '_select"]')
                    .find('[class="px-1"]')
                    .find('[class=" cursor-pointer"]')
                    .scrollIntoView()
                    .click()
            })
        MeasuresPage.actionCenter('version')

        cy.get(MeasuresPage.measureVersionTypeDropdown).click()
        cy.get(MeasuresPage.measureVersionMajor).click().wait(1000)
        Utilities.waitForElementVisible(MeasuresPage.confirmMeasureVersionNumber, 7000)
        cy.get(MeasuresPage.confirmMeasureVersionNumber).type('1.0.000')

        cy.get(MeasuresPage.measureVersionContinueBtn).should('exist')
        cy.get(MeasuresPage.measureVersionContinueBtn).should('be.visible')
        cy.get(MeasuresPage.measureVersionContinueBtn).click()

        Utilities.waitForElementVisible(TestCasesPage.discardChangesConfirmationBody, 20000)

        cy.get(TestCasesPage.versionMeasurewithTCErrorsContinue).click()
        Utilities.waitForElementToNotExist(TestCasesPage.discardChangesConfirmationBody, 20000)

        MeasuresPage.validateVersionNumber(versionNumber)
        cy.log('Version Created Successfully')
    })
})

describe('Create Test case for Qi Core Versioned Measure', { tags: '@ui' }, () => {
    let newMeasureName = ''
    let newCqlLibraryName = ''

    beforeEach('Create Measure and Login', () => {
        let randValue = Math.floor(Math.random() * 2000 + 3)
        newMeasureName = 'VersionValidationsC' + Date.now() + randValue
        newCqlLibraryName = 'VersionValidationsLibC' + Date.now() + randValue
        CreateMeasurePage.CreateMeasureAPI(newMeasureName, newCqlLibraryName, SupportedModels.qiCore6, {
            measureCql: cohortMeasureCQL
        })
        TestData.saveMeasureCql(cohortMeasureCQL).then(TestData.expectSavedMeasureCql)
        MeasureGroupPage.CreateCohortMeasureGroupAPI(false, false, 'Initial PopulationOne', 'boolean')
        OktaLogin.SessionLogin()
        MeasuresPage.actionCenter('edit')
        return cy.then(() => undefined)
    })

    afterEach('Logout and Clean up', () => {
        return Utilities.deleteVersionedMeasure(newMeasureName, newCqlLibraryName)
    })

    it('Measure owner able to Add, Clone, and Import Test cases to Qi Core Versioned Measure', () => {
        EditMeasurePage.actionCenter(EditMeasureActions.version)

        cy.reload()
        cy.intercept('PUT', '/api/measures/**/test-cases/**').as('saveVersionedTestCase')
        TestCasesPage.createTestCase(
            testCaseTitle,
            testCaseDescription,
            testCaseSeries,
            validCohortTestCaseJson,
            true,
            true
        )
        cy.wait('@saveVersionedTestCase').then(({ request, response }) => {
            expect(response?.statusCode, 'test-case save response').to.be.oneOf([200, 202])
            expect(request.body.json, 'saved test-case JSON').to.be.a('string').and.not.be.empty
            expect(JSON.parse(request.body.json).resourceType, 'saved test-case resource').to.eq('Bundle')
        })
        TestCasesPage.waitForValidationComplete(testCaseTitle)

        //Clone Test case
        TestCasesPage.checkTestCaseByTitle(testCaseTitle)
        cy.get(TestCasesPage.actionCenterClone).should('be.enabled').click()
        cy.get(EditMeasurePage.successMessage).should('contain.text', 'Test case cloned successfully')

        //Verify that the Import Test case button is enabled
        cy.get(TestCasesPage.importTestCasesBtn).should('be.enabled')
    })
})

describe('Edit and Delete Test case for Qi Core Versioned Measure', { tags: '@ui' }, () => {
    let newMeasureName = ''
    let newCqlLibraryName = ''

    beforeEach('Create Measure and Login', () => {
        let randValue = Math.floor(Math.random() * 2000 + 3)
        newMeasureName = 'VersionValidationsD' + Date.now() + randValue
        newCqlLibraryName = 'VersionValidationsLibD' + Date.now() + randValue
        CreateMeasurePage.CreateMeasureAPI(newMeasureName, newCqlLibraryName, SupportedModels.qiCore6, {
            measureCql: cohortMeasureCQL
        })
        TestData.saveMeasureCql(cohortMeasureCQL).then(TestData.expectSavedMeasureCql)
        MeasureGroupPage.CreateCohortMeasureGroupAPI(false, false, 'Initial PopulationOne', 'boolean')
        TestCasesPage.CreateTestCaseAPI(testCaseTitle, testCaseDescription, testCaseSeries, testCaseJson)
        OktaLogin.SessionLogin()
        MeasuresPage.actionCenter('edit')

        EditMeasurePage.actionCenter(EditMeasureActions.version)
        return cy.reload()
    })

    afterEach('Logout and Clean up', () => {
        Utilities.deleteVersionedMeasure(newMeasureName, newCqlLibraryName)
    })

    it('Measure owner able to Edit Test case on a Qi Core Versioned Measure, that was created before Versioning', () => {
        //Edit Test case
        cy.get(EditMeasurePage.testCasesTab).should('be.visible')
        cy.get(EditMeasurePage.testCasesTab).click()
        TestCasesPage.clickEditforCreatedTestCase()

        //Edit Test case
        TestCasesPage.openExpectedActualTab({ checkboxSelector: TestCasesPage.testCaseIPPExpected })
        cy.get(TestCasesPage.testCasePopulationList).should('be.visible').wait(1000)

        TestCasesPage.checkExpectedActualCheckbox(TestCasesPage.testCaseIPPExpected)

        TestCasesPage.openDetailsTab(TestCasesPage.editTestCaseSaveButton)
        TestCasesPage.saveTestCaseAndWait({ expectedPopulationValues: { initialPopulation: 'true' } })
    })

    it('Measure owner unable to Delete Test case on a Qi Core Versioned Measure, that was created before Versioning', () => {
        //Edit Test case
        cy.get(EditMeasurePage.testCasesTab).should('be.visible')
        cy.get(EditMeasurePage.testCasesTab).click()

        //Select Test case
        TestCasesPage.checkTestCase(1)
        cy.get(TestCasesPage.actionCenterDelete).should('not.be.enabled')
        cy.get('[data-testid="delete-tooltip"]').trigger('mouseover')
        cy.get('.MuiTooltip-tooltip').should('contain.text', 'Test cases added prior to versioning cannot be deleted')
    })

    it('Measure owner able to Delete Test case on a Qi Core Versioned Measure, that was created after Versioning', () => {
        // //Add Test case
        TestCasesPage.createTestCase('SecondTCTitle', 'SecondTCDescription', 'SecondTCSeries')

        //Select Test case
        TestCasesPage.checkTestCase(2)
        TestCasesPage.actionCenter(TestCaseAction.delete)
        cy.get(EditMeasurePage.successMessage).should('contain.text', 'Test cases successfully deleted')
    })
})

describe('Non Measure owner unable to create Version', { tags: '@ui' }, () => {
    before('Create Measure with regular user and Login as Alt user', () => {
        let randValue = Math.floor(Math.random() * 2000 + 3)
        let newMeasureName = 'VersionValidationsE' + Date.now() + randValue
        let newCqlLibraryName = 'VersionValidationsLibE' + Date.now() + randValue
        CreateMeasurePage.CreateMeasureAPI(newMeasureName, newCqlLibraryName, SupportedModels.qiCore6, {
            measureCql: measureCQL
        })
        OktaLogin.AltLogin()
    })

    after('Logout and Clean up', () => {
        Utilities.deleteMeasure()
    })

    it('Verify Version button is not visible for non Measure owner', () => {
        let currentUser = Cypress.expose('selectedUser')
        //Navigate to Measures Page
        cy.get(Header.measures).click()

        //Navigate to All Measures tab
        cy.get(MeasuresPage.allMeasuresTab).click()

        cy.readFile('cypress/fixtures/' + currentUser + '/measureId')
            .should('exist')
            .then((fileContents) => {
                Utilities.waitForElementVisible('[data-testid="measure-name-' + fileContents + '_select"]', 30000)
                Utilities.waitForElementVisible(
                    '[data-testid="measure-name-' + fileContents + '_select"] > [class="px-1"] > [type="checkbox"]',
                    30000
                )
                Utilities.waitForElementVisible(
                    '[data-testid="measure-name-' +
                        fileContents +
                        '_select"] > [class="px-1"] > [class=" cursor-pointer"]',
                    30000
                )
                cy.get('[data-testid="measure-name-' + fileContents + '_select"]')
                    .find('[type="checkbox"]')
                    .scrollIntoView()
                cy.get('[data-testid="measure-name-' + fileContents + '_select"]')
                    .find('[type="checkbox"]')
                    .check()
                cy.get('[data-testid=measure-action-' + fileContents + ']').should('be.visible')
                cy.get('[data-testid=measure-action-' + fileContents + ']').should('be.enabled')

                //Verify version button is not visible
                cy.get('[data-testid=create-version-measure-' + fileContents + ']').should('not.exist')
            })
    })
})
