import { OktaLogin } from '../../../../../Shared/OktaLogin'
import { CreateMeasurePage, SupportedModels } from '../../../../../Shared/CreateMeasurePage'
import { MeasuresPage } from '../../../../../Shared/MeasuresPage'
import { TestCase, TestCasesPage } from '../../../../../Shared/TestCasesPage'
import { TestCaseJson } from '../../../../../Shared/TestCaseJson'
import { TestData } from '../../../../../Shared/TestData'
import { Utilities } from '../../../../../Shared/Utilities'
import { MeasureGroupPage } from '../../../../../Shared/MeasureGroupPage'
import { QiCore6Cql } from '../../../../../Shared/FHIRMeasuresCQL'
import { EditMeasurePage } from '../../../../../Shared/EditMeasurePage'

const now = Date.now()
const measureName = 'ExecCoverageValidations' + now
const CqlLibraryName = 'ExecCoverageValidationsLib' + now
const testCase: TestCase = {
    title: 'test case title',
    description: 'DENOMFail' + now,
    group: 'SBTestSeries'
}
const validTestCaseJson = TestCaseJson.TestCaseJson_Valid
const measureCQL = QiCore6Cql.reduced_CQL_Multiple_Populations

describe('Run / Execute Test case and verify passing percentage and coverage', { tags: '@ui' }, () => {
    beforeEach('Create measure and group, translate CQL, and open it for test-case UI coverage', () => {
        CreateMeasurePage.CreateMeasureAPI(measureName, CqlLibraryName, SupportedModels.qiCore6, {
            measureCql: measureCQL
        })
        return TestData.saveMeasureCql(`${measureCQL}\n`)
            .then(TestData.expectSavedMeasureCql)
            .then(() => {
                MeasureGroupPage.CreateCohortMeasureGroupAPI(false, false, 'Initial PopulationOne')
                return OktaLogin.SessionLogin().then(() => {
                    MeasuresPage.searchForMeasureByName(measureName)
                    MeasuresPage.assertMeasureSearchRowContains(0, measureName)
                    MeasuresPage.actionCenter('edit', undefined, { preventScroll: true })
                    return cy.get(EditMeasurePage.testCasesTab).should('be.visible')
                })
            })
    })

    afterEach('Logout and Clean up Measures', () => {
        return Utilities.deleteMeasure()
    })

    it('Run / Execute single passing Test Case', () => {
        TestCasesPage.createTestCase(
            testCase.title,
            testCase.description,
            testCase.group,
            validTestCaseJson,
            false,
            true
        )

        TestCasesPage.clickEditforCreatedTestCase()

        TestCasesPage.openExpectedActualTab({ checkboxSelector: TestCasesPage.testCaseIPPExpected })
        TestCasesPage.checkExpectedActualCheckbox(TestCasesPage.testCaseIPPExpected)

        TestCasesPage.saveTestCaseAndWait()

        //Verify Highlighting tab before clicking on Run Test button
        cy.get(TestCasesPage.tcHighlightingTab).click()
        cy.get(TestCasesPage.runTestAlertMsg).should('contain.text', "To see the logic highlights, click 'Run Test'")

        //Click on Execute Test Case button on Edit Test Case page
        TestCasesPage.returnToTestCasesList(TestCasesPage.executeTestCaseButton)
        TestCasesPage.executeTestCasesAndWaitForCompletion()
        cy.get(TestCasesPage.testCaseStatus).should('contain.text', 'Pass')

        //verify Passing Tab's text
        cy.get(TestCasesPage.testCaseListPassingPercTab).should('exist')
        cy.get(TestCasesPage.testCaseListPassingPercTab).should('be.visible')
        cy.get(TestCasesPage.testCaseListPassingPercTab).should('contain.text', '100%')
        cy.get(TestCasesPage.testCaseListPassingPercTab).should('contain.text', 'Passing')
        cy.get(TestCasesPage.testCaseListPassingPercTab).should('contain.text', '(1/1)')

        cy.get(TestCasesPage.testCaseListCoveragePercTab).should('exist')
        cy.get(TestCasesPage.testCaseListCoveragePercTab).should('be.visible')
        cy.get(TestCasesPage.testCaseListCoveragePercTab).should('contain.text', '100%')
        cy.get(TestCasesPage.testCaseListCoveragePercTab).should('contain.text', 'Coverage')
    })

    it('Run / Execute one passing and one failing Test Cases', () => {
        TestCasesPage.createTestCase(
            'PassingTestCase',
            testCase.description,
            testCase.group,
            validTestCaseJson,
            false,
            true
        )

        TestCasesPage.clickEditforCreatedTestCase()
        TestCasesPage.openExpectedActualTab({ checkboxSelector: TestCasesPage.testCaseIPPExpected })
        TestCasesPage.checkExpectedActualCheckbox(TestCasesPage.testCaseIPPExpected)

        TestCasesPage.saveTestCaseAndWait()

        //Verify Highlighting tab before clicking on Run Test button
        cy.get(TestCasesPage.tcHighlightingTab).click()
        cy.get(TestCasesPage.runTestAlertMsg).should('contain.text', "To see the logic highlights, click 'Run Test'")

        //create a test case that will fail:

        TestCasesPage.createTestCase(
            'FailingTestCase',
            testCase.description,
            testCase.group
        )

        TestData.requestMeasureTestCase('GET').then(({ body }) => {
            return TestData.requestMeasureTestCase('PUT', { ...body, json: validTestCaseJson })
                .its('status').should('be.oneOf', [200, 202])
        })

        //The new case keeps the default false expected value while the first case expects true.
        TestCasesPage.waitForValidationComplete('FailingTestCase')
        TestCasesPage.executeTestCasesAndWaitForCompletion()
        TestCasesPage.assertTestCaseStatus('PassingTestCase', 'Pass')
        TestCasesPage.assertTestCaseStatus('FailingTestCase', 'Fail')

        //verify Passing Tab's text
        cy.get(TestCasesPage.testCaseListPassingPercTab).should('exist')
        cy.get(TestCasesPage.testCaseListPassingPercTab).should('be.visible')
        cy.get(TestCasesPage.testCaseListPassingPercTab).should('contain.text', '50%')
        cy.get(TestCasesPage.testCaseListPassingPercTab).should('contain.text', 'Passing')
        cy.get(TestCasesPage.testCaseListPassingPercTab).should('contain.text', '(1/2)')

        cy.get(TestCasesPage.testCaseListCoveragePercTab).should('exist')
        cy.get(TestCasesPage.testCaseListCoveragePercTab).should('be.visible')
        cy.get(TestCasesPage.testCaseListCoveragePercTab).should('contain.text', '100%')
        cy.get(TestCasesPage.testCaseListCoveragePercTab).should('contain.text', 'Coverage')
    })

    it('Run / Execute single failing Test Cases', () => {
        TestCasesPage.createTestCase(
            'FailingTestCase',
            testCase.description,
            testCase.group,
            validTestCaseJson,
            false,
            true
        )

        TestCasesPage.clickEditforCreatedTestCase()
        TestCasesPage.openExpectedActualTab({ checkboxSelector: TestCasesPage.testCaseIPPExpected })
        cy.get(TestCasesPage.testCaseIPPExpected).should('not.be.checked')

        //Click on Execute Test Case button on Edit Test Case page
        TestCasesPage.returnToTestCasesList(TestCasesPage.executeTestCaseButton)
        TestCasesPage.executeTestCasesAndWaitForCompletion()
        cy.get(TestCasesPage.testCaseStatus).should('contain.text', 'Fail')

        //verify Passing Tab's text
        cy.get(TestCasesPage.testCaseListPassingPercTab).should('exist')
        cy.get(TestCasesPage.testCaseListPassingPercTab).should('be.visible')
        cy.get(TestCasesPage.testCaseListPassingPercTab).should('contain.text', '0%')
        cy.get(TestCasesPage.testCaseListPassingPercTab).should('contain.text', 'Passing')
        cy.get(TestCasesPage.testCaseListPassingPercTab).should('contain.text', '(0/1)')

        cy.get(TestCasesPage.testCaseListCoveragePercTab).should('exist')
        cy.get(TestCasesPage.testCaseListCoveragePercTab).should('be.visible')
        cy.get(TestCasesPage.testCaseListCoveragePercTab).should('contain.text', '0%')
        cy.get(TestCasesPage.testCaseListCoveragePercTab).should('contain.text', 'Coverage')
    })
})
