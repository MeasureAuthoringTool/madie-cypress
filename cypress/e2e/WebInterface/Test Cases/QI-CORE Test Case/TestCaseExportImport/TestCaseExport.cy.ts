import { TestCaseJson } from "../../../../../Shared/TestCaseJson"
import { CreateMeasurePage } from "../../../../../Shared/CreateMeasurePage"
import { OktaLogin } from "../../../../../Shared/OktaLogin"
import { MeasuresPage } from "../../../../../Shared/MeasuresPage"
import { EditMeasurePage } from "../../../../../Shared/EditMeasurePage"
import { Utilities } from "../../../../../Shared/Utilities"
import { TestCase, TestCasesPage } from "../../../../../Shared/TestCasesPage"
import { TestData } from "../../../../../Shared/TestData"
import * as path from 'path'

const randValue = Math.floor((Math.random() * 1000) + 1)
const measureName = 'TCExport' + Date.now()
const CqlLibraryName = 'TCExportLib' + Date.now()
const newMeasureName = measureName + randValue + 9 + randValue
const newCQLLibraryName = CqlLibraryName + randValue + 8 + randValue
const testCase: TestCase = {
    title: 'Title for Auto Test',
    description: 'DENOMFail',
    group: 'SBTestSeries',
    json: TestCaseJson.TestCaseJson_CohortPatientBoolean_PASS
}
const downloadsFolder = Cypress.config('downloadsFolder')
const { deleteDownloadsFolderBeforeAll, deleteDownloadsFolderBeforeEach } = require('cypress-delete-downloads-folder')
const zipPath = 'cypress/downloads/eCQMTitle4QICore-v0.0.000-FHIR-TestCases.zip'

describe('QI-Core Single Test Case Export', { tags: '@ui' }, () => {

    deleteDownloadsFolderBeforeAll()
    deleteDownloadsFolderBeforeEach()

    beforeEach('Create measure and test case', () => {

        CreateMeasurePage.CreateQICoreMeasureAPI(newMeasureName, newCQLLibraryName)
        TestCasesPage.CreateTestCaseAPI(testCase.title, testCase.group, testCase.description, testCase.json)
        return cy.then(() => undefined)
    })

    afterEach('Clean up measure', () => {
        return Utilities.deleteMeasure(newMeasureName, newCQLLibraryName)
    })

    it('Export single QI-Core Test Case', () => {

        OktaLogin.Login()
        Utilities.waitForElementVisible(MeasuresPage.measureListTitles, 35000)

        MeasuresPage.actionCenter('edit')

        //Navigate to Test Case page
        cy.get(EditMeasurePage.testCasesTab).click()

        // export
        TestCasesPage.checkTestCase(1)
        cy.get(TestCasesPage.actionCenterExport).click()
        cy.get(TestCasesPage.exportCollectionTypeOption).click()

        cy.readFile(zipPath).should('exist')
        cy.log('Successfully verified zip file export')

        // unzipping the Test Case Export
        cy.task('unzipFile', { zipFile: 'eCQMTitle4QICore-v0.0.000-FHIR-TestCases.zip', path: downloadsFolder })
            .then(results => {
                cy.log('unzipFile Task finished')
            })
        TestData.readTestCasePatientId().then((patientId) => {
            //Verify all files exist in exported zip file
            cy.readFile(zipPath).should('contain', 'eCQMTitle4QICore-v0.0.000-SBTestSeries-TitleforAutoTest.json')
                .and('contain', patientId, 'README.txt')
        })
    })

    it('Non-owner of Measure: Export single QI-Core Test case', () => {

        OktaLogin.AltLogin()

        Utilities.waitForElementVisible(MeasuresPage.measureListTitles, 35000)
        cy.get(MeasuresPage.allMeasuresTab).click()

        MeasuresPage.searchForMeasureByName(newMeasureName)
        MeasuresPage.assertMeasureSearchRowContains(0, newMeasureName)
        MeasuresPage.actionCenter('edit', undefined, { preventScroll: true })

        //Navigate to Test Case page
        cy.get(EditMeasurePage.testCasesTab).click()

        // export
        TestCasesPage.checkTestCase(1)
        cy.get(TestCasesPage.actionCenterExport).click()
        cy.get(TestCasesPage.exportCollectionTypeOption).click()

        cy.readFile(zipPath).should('exist')
        cy.log('Successfully verified zip file export')

        // unzipping the Test Case Export
        cy.task('unzipFile', { zipFile: 'eCQMTitle4QICore-v0.0.000-FHIR-TestCases.zip', path: downloadsFolder })
            .then(results => {
                cy.log('unzipFile Task finished')
            })
        TestData.readTestCasePatientId().then((patientId) => {
            //Verify all files exist in exported zip file
            cy.readFile(zipPath).should('contain', 'eCQMTitle4QICore-v0.0.000-SBTestSeries-TitleforAutoTest.json')
                .and('contain', patientId, 'README.txt')
        })
    })

    it('QMIG STU5 Reference Validations', () => {

        OktaLogin.Login()
        Utilities.waitForElementVisible(MeasuresPage.measureListTitles, 35000)

        MeasuresPage.actionCenter('edit')

        //Navigate to Test Case page
        cy.get(EditMeasurePage.testCasesTab).click()

        // export
        TestCasesPage.checkTestCase(1)
        cy.get(TestCasesPage.actionCenterExport).click()
        cy.get(TestCasesPage.exportCollectionTypeOption).click()

        cy.readFile(zipPath).should('exist')
        cy.log('Successfully verified zip file export')

        // unzipping the Test Case Export
        cy.task('unzipFile', { zipFile: 'eCQMTitle4QICore-v0.0.000-FHIR-TestCases.zip', path: downloadsFolder })
            .then(results => {
                cy.log('unzipFile Task finished')
            })
        TestData.readTestCasePatientId().then((patientId) => {

            // read testcase json
            const testCasePath = path.join(downloadsFolder, patientId, 'eCQMTitle4QICore-v0.0.000-SBTestSeries-TitleforAutoTest.json')
            cy.readFile(testCasePath).then(testCaseJson => {

                const measureReport = testCaseJson.entry.find((entries: any) => {
                    return entries.resource.resourceType == 'MeasureReport'
                })

                expect(measureReport.resource.extension[0].url).to.eq('http://hl7.org/fhir/StructureDefinition/cqf-inputParameters')
            })
        })
    })
})

describe('QI-Core Test Case Export for all test cases', { tags: '@ui' }, () => {

    deleteDownloadsFolderBeforeAll()

    beforeEach('Create measure and test cases', () => {

        CreateMeasurePage.CreateQICoreMeasureAPI(measureName, CqlLibraryName)
        TestCasesPage.CreateTestCaseAPI(testCase.title, testCase.group, testCase.description, testCase.json)
        TestCasesPage.CreateTestCaseAPI(testCase.title + '2', testCase.group + '2', testCase.description + '2', testCase.json, false, true)
        return cy.then(() => undefined)
    })

    afterEach('Clean up measure', () => {
        return Utilities.deleteMeasure()
    })

    it('Export All QI-Core Test cases', () => {

        OktaLogin.Login()
        Utilities.waitForElementVisible(MeasuresPage.measureListTitles, 35000)

        MeasuresPage.actionCenter('edit')

        //Navigate to Test Case page
        cy.get(EditMeasurePage.testCasesTab).click()

        // export
        TestCasesPage.checkTestCase(1)
        TestCasesPage.checkTestCase(2)
        cy.get(TestCasesPage.actionCenterExport).click()
        cy.get(TestCasesPage.exportCollectionTypeOption).click()

        cy.readFile('cypress/downloads/eCQMTitle4QICore-v0.0.000-FHIR-TestCases.zip').should('exist')
        cy.log('Successfully verified zip file export')

        // unzipping the Test Case Export
        cy.task('unzipFile', { zipFile: 'eCQMTitle4QICore-v0.0.000-FHIR-TestCases.zip', path: downloadsFolder })
            .then(results => {
                cy.log('unzipFile Task finished')
            })
        TestData.readTestCasePatientId().then((patientId) => {
            //Verify all files exist in exported zip file
            cy.readFile('cypress/downloads/eCQMTitle4QICore-v0.0.000-FHIR-TestCases.zip').should('contain', 'eCQMTitle4QICore-v0.0.000-SBTestSeries-TitleforAutoTest.json')
                .and('contain', patientId, 'README.txt')
        })
        TestData.readFixture('testCasePId2').then((patientId2) => {
            //Verify all files exist in exported zip file
            cy.readFile('cypress/downloads/eCQMTitle4QICore-v0.0.000-FHIR-TestCases.zip').should('contain', 'eCQMTitle4QICore-v0.0.000-SBTestSeries2-TitleforAutoTest2.json')
                .and('contain', patientId2)
        })
    })

    it('Non-owner of Measure: Export All QI-Core Test cases', () => {

        OktaLogin.AltLogin()

        Utilities.waitForElementVisible(MeasuresPage.measureListTitles, 35000)
        cy.get(MeasuresPage.allMeasuresTab).click()

        MeasuresPage.searchForMeasureByName(measureName)
        MeasuresPage.assertMeasureSearchRowContains(0, measureName)
        MeasuresPage.actionCenter('edit', undefined, { preventScroll: true })

        //Navigate to Test Case page
        cy.get(EditMeasurePage.testCasesTab).click()

        // export
        TestCasesPage.checkTestCase(1)
        TestCasesPage.checkTestCase(2)
        cy.get(TestCasesPage.actionCenterExport).click()
        cy.get(TestCasesPage.exportCollectionTypeOption).click()

        cy.readFile('cypress/downloads/eCQMTitle4QICore-v0.0.000-FHIR-TestCases.zip').should('exist')
        cy.log('Successfully verified zip file export')

        // unzipping the Test Case Export
        cy.task('unzipFile', { zipFile: 'eCQMTitle4QICore-v0.0.000-FHIR-TestCases.zip', path: downloadsFolder })
            .then(results => {
                cy.log('unzipFile Task finished')
            })
        TestData.readTestCasePatientId().then((patientId) => {
            //Verify all files exist in exported zip file
            cy.readFile('cypress/downloads/eCQMTitle4QICore-v0.0.000-FHIR-TestCases.zip').should('contain', 'eCQMTitle4QICore-v0.0.000-SBTestSeries-TitleforAutoTest.json')
                .and('contain', patientId, 'README.txt')
        })
        TestData.readFixture('testCasePId2').then((patientId2) => {
            //Verify all files exist in exported zip file
            cy.readFile('cypress/downloads/eCQMTitle4QICore-v0.0.000-FHIR-TestCases.zip').should('contain', 'eCQMTitle4QICore-v0.0.000-SBTestSeries2-TitleforAutoTest2.json')
                .and('contain', patientId2)
        })
    })
})
