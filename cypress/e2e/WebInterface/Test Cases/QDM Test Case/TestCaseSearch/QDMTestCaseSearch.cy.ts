import { OktaLogin } from '../../../../../Shared/OktaLogin'
import { CreateMeasureOptions, CreateMeasurePage } from '../../../../../Shared/CreateMeasurePage'
import { MeasuresPage } from '../../../../../Shared/MeasuresPage'
import { EditMeasurePage } from '../../../../../Shared/EditMeasurePage'
import { Utilities } from '../../../../../Shared/Utilities'
import { CQLEditorPage } from '../../../../../Shared/CQLEditorPage'
import { TestCasesPage } from '../../../../../Shared/TestCasesPage'
import { MeasureCQL } from '../../../../../Shared/MeasureCQL'
import { MeasureGroupPage } from '../../../../../Shared/MeasureGroupPage'
import { Header } from '../../../../../Shared/Header'
import { TestData } from '../../../../../Shared/TestData'

let testCaseTitle2nd = 'Second TC - Title for Auto Test'
let testCaseDescription2nd = 'SecondTC-DENOMFail' + Date.now()
let testCaseSeries2nd = 'SecondTC-SBTestSeries'

let qdmManifestTestCQL = MeasureCQL.qdmCQLManifestTest
const now = require('dayjs')
let todaysDate = now().format('MM/DD/YYYY')

let measureName = 'ProportionPatient' + Date.now()
let measureQDMManifestName = 'QDMManifestTest' + Date.now()
let CqlLibraryName = 'ProportionPatient' + Date.now()

const measureData: CreateMeasureOptions = {}

describe('QDM Test Case Search, Filter, and sorting by Test Case number', { tags: '@ui' }, () => {
    beforeEach('Create Measure', () => {
        measureData.ecqmTitle = measureQDMManifestName
        measureData.cqlLibraryName = CqlLibraryName
        measureData.measureScoring = 'Proportion'
        measureData.patientBasis = 'false'
        measureData.measureCql = qdmManifestTestCQL
        measureData.mpStartDate = '2025-01-01'
        measureData.mpEndDate = '2025-12-31'

        //Create New Measure
        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI(measureData)
        return TestData.saveMeasureCql(qdmManifestTestCQL)
            .then(TestData.expectSavedMeasureCql)
            .then(() => {
                MeasureGroupPage.CreateProportionMeasureGroupAPI(
                    0,
                    false,
                    'Initial Population',
                    '',
                    'Denominator Exceptions',
                    'Numerator',
                    '',
                    'Denominator'
                )
                TestCasesPage.CreateQDMTestCaseAPI('QDMManifestTC', 'QDMManifestTCGroup', 'QDMManifestTC', '', false, false)
                return OktaLogin.Login()
            })
            .then(() => MeasuresPage.actionCenter('edit'))
            .then(() => {
                cy.get(EditMeasurePage.measureGroupsTab).should('be.visible').click()
                MeasureGroupPage.includeSdeData()
            })
    })

    afterEach('Clean up', () => {
        return Utilities.deleteMeasure()
    })

    it('QDM Test Case search and filter functionality', () => {
        //Navigate to Test Cases page and add Test Case details
        cy.get(EditMeasurePage.testCasesTab).should('be.visible')
        cy.get(EditMeasurePage.testCasesTab).click()

        //create test case
        TestCasesPage.createTestCase(testCaseTitle2nd, testCaseDescription2nd, testCaseSeries2nd)

        //navigate to the test case's edit page
        TestCasesPage.clickEditforCreatedTestCase()

        //enter a value of the dob, Race and gender
        TestCasesPage.enterPatientDemographics(
            '05/27/1981 12:00 AM',
            'Living',
            'White',
            'Male',
            'Not Hispanic or Latino'
        )

        //save the Test Case
        cy.get(TestCasesPage.editTestCaseSaveButton).should('be.enabled')
        cy.get(TestCasesPage.editTestCaseSaveButton).click()
        cy.get(EditMeasurePage.successMessage).should('contain.text', 'Test Case Updated Successfully')

        //navigate back to main measure list page
        cy.get(Header.mainMadiePageButton).click()
        cy.reload()

        //Click on Edit Measure
        MeasuresPage.actionCenter('edit')

        //Navigate to Test Cases page and add Test Case details
        cy.get(EditMeasurePage.testCasesTab).should('be.visible')
        cy.get(EditMeasurePage.testCasesTab).click()

        //search for something that is in the description field
        cy.get(TestCasesPage.tcSearchInput).type('Second')
        cy.get(TestCasesPage.tcTriggerSearch).find(TestCasesPage.tcSearchIcone).click()
        cy.get(TestCasesPage.testCaseResultrow).should(
            'contain.text',
            '2N/ASecondTC-SBTestSeriesSecond TC - Title for Auto Test' + testCaseDescription2nd + todaysDate
        )
        Utilities.waitForElementToNotExist(TestCasesPage.testCaseResultrow2, 5000)
        cy.get(TestCasesPage.tcClearSearch).find(TestCasesPage.clearIconBtn).click()
        Utilities.waitForElementVisible(TestCasesPage.testCaseResultrow2, 5000)
        //search for something that is in the status field
        cy.get(TestCasesPage.tcSearchInput).type('NA')
        cy.get(TestCasesPage.tcTriggerSearch).find(TestCasesPage.tcSearchIcone).click()
        cy.get(TestCasesPage.testCaseResultrow).should(
            'contain.text',
            '2N/ASecondTC-SBTestSeriesSecond TC - Title for Auto Test' + testCaseDescription2nd + todaysDate
        )
        Utilities.waitForElementVisible(TestCasesPage.testCaseResultrow2, 5000)
        //search for something that is in the group field
        cy.get(TestCasesPage.tcSearchInput).clear().type('SecondTC-SBTestSeries')
        cy.get(TestCasesPage.tcTriggerSearch).find(TestCasesPage.tcSearchIcone).click()
        cy.get(TestCasesPage.testCaseResultrow).should(
            'contain.text',
            '2N/ASecondTC-SBTestSeriesSecond TC - Title for Auto Test' + testCaseDescription2nd + todaysDate
        )
        Utilities.waitForElementToNotExist(TestCasesPage.testCaseResultrow2, 5000)
        cy.get(TestCasesPage.tcClearSearch).find(TestCasesPage.clearIconBtn).click()
        Utilities.waitForElementVisible(TestCasesPage.testCaseResultrow2, 5000)
        //search for something that is in the title field
        cy.get(TestCasesPage.tcSearchInput).type('QDMManifestTC')
        cy.get(TestCasesPage.tcTriggerSearch).find(TestCasesPage.tcSearchIcone).click()
        cy.get(TestCasesPage.testCaseResultrow).should(
            'contain.text',
            'N/AQDMManifestTCGroupQDMManifestTCQDMManifestTC' + todaysDate
        )
        Utilities.waitForElementToNotExist(TestCasesPage.testCaseResultrow2, 5000)
        cy.get(TestCasesPage.tcClearSearch).find(TestCasesPage.clearIconBtn).click()
        Utilities.waitForElementVisible(TestCasesPage.testCaseResultrow2, 5000)

        //the filter by field
        cy.get(TestCasesPage.tcFilterInput).scrollIntoView().click()
        cy.get(TestCasesPage.tcFilterByGroup).click()
        cy.get(TestCasesPage.tcSearchInput).type('NA')
        cy.get(TestCasesPage.tcTriggerSearch).find(TestCasesPage.tcSearchIcone).click()
        Utilities.waitForElementToNotExist(TestCasesPage.testCaseResultrow, 5000)
        Utilities.waitForElementToNotExist(TestCasesPage.testCaseResultrow2, 5000)
        cy.get(TestCasesPage.tcClearSearch).find(TestCasesPage.clearIconBtn).click()
        cy.get(TestCasesPage.tcSearchInput).type('QDMManifestTC')
        cy.get(TestCasesPage.tcTriggerSearch).find(TestCasesPage.tcSearchIcone).click()
        cy.get(TestCasesPage.testCaseResultrow).should(
            'contain.text',
            'N/AQDMManifestTCGroupQDMManifestTCQDMManifestTC' + todaysDate
        )
        Utilities.waitForElementToNotExist(TestCasesPage.testCaseResultrow2, 5000)
        cy.get(TestCasesPage.tcClearSearch).find(TestCasesPage.clearIconBtn).click()
        Utilities.waitForElementVisible(TestCasesPage.testCaseResultrow2, 5000)

        //clear the Filter By by selecting the "-" option
        cy.get(TestCasesPage.tcFilterInput).click()
        cy.get(TestCasesPage.tcFilterByGroup).click()
        cy.get(TestCasesPage.tcSearchInput).type('NA')
        cy.get(TestCasesPage.tcTriggerSearch).find(TestCasesPage.tcSearchIcone).click()
        Utilities.waitForElementToNotExist(TestCasesPage.testCaseResultrow, 5000)
        Utilities.waitForElementToNotExist(TestCasesPage.testCaseResultrow2, 5000)
        cy.get(TestCasesPage.tcFilterInput).click()
        cy.get(TestCasesPage.tcFilterByDeselect).click()
        cy.get(TestCasesPage.tcTriggerSearch).find(TestCasesPage.tcSearchIcone).click()
        Utilities.waitForElementVisible(TestCasesPage.testCaseResultrow, 5000)
        Utilities.waitForElementVisible(TestCasesPage.testCaseResultrow2, 5000)

        // after a search, executing tests cases only runs matching test cases
        cy.get(TestCasesPage.tcClearSearch).find(TestCasesPage.clearIconBtn).click()
        cy.get(TestCasesPage.tcSearchInput).type('QDMManifestTC')
        cy.get(TestCasesPage.tcTriggerSearch).find(TestCasesPage.tcSearchIcone).click()
        cy.get(TestCasesPage.testCaseResultrow).should(
            'contain.text',
            'N/AQDMManifestTCGroupQDMManifestTCQDMManifestTC' + todaysDate
        )
        Utilities.waitForElementToNotExist(TestCasesPage.testCaseResultrow2, 5000)
        //clicking on running the test case
        cy.get(TestCasesPage.executeTestCaseButton).click()

        //verify the results row
        cy.get(TestCasesPage.testCaseResultrow).should(
            'contain.text',
            'PassQDMManifestTCGroupQDMManifestTCQDMManifestTC' + todaysDate
        )

        //clear search to show all test cases
        cy.get(TestCasesPage.tcClearSearch).find(TestCasesPage.clearIconBtn).click()

        // verify the results rows - no run on 1 test, results on other
        cy.get(TestCasesPage.testCaseResultrow).should(
            'contain.text',
            'N/ASecondTC-SBTestSeriesSecond TC - Title for Auto Test' + testCaseDescription2nd + todaysDate
        )
        cy.get(TestCasesPage.testCaseResultrow2).should(
            'contain.text',
            'PassQDMManifestTCGroupQDMManifestTCQDMManifestTC' + todaysDate
        )
    })
})
