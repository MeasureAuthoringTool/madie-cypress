import { MeasureCQL } from '../../../../Shared/MeasureCQL'
import { TestCaseJson } from '../../../../Shared/TestCaseJson'
import { CreateMeasurePage, SupportedModels } from '../../../../Shared/CreateMeasurePage'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { MeasuresPage } from '../../../../Shared/MeasuresPage'
import { EditMeasureActions, EditMeasurePage } from '../../../../Shared/EditMeasurePage'
import { Utilities } from '../../../../Shared/Utilities'
import {
    MeasureGroupPage,
    MeasureGroups,
    MeasureScoring,
    MeasureType,
    PopulationBasis
} from '../../../../Shared/MeasureGroupPage'
import { TestCase, TestCasesPage } from '../../../../Shared/TestCasesPage'
import { Header } from '../../../../Shared/Header'
import { TestData } from '../../../../Shared/TestData'

const buildMeasure = () => {
    const timestamp = Date.now()

    return {
        name: 'TestCaseButtons' + timestamp,
        cqlLibraryName: 'TestCaseButtonsLib' + timestamp,
        cql: MeasureCQL.ICFCleanTest_CQL
    }
}
const testCase1: TestCase = {
    title: 'Title for Auto Test',
    description: 'example',
    group: 'SBTestSeries'
}
const testCase2: TestCase = {
    title: 'Second Test Case',
    description: 'wonderful',
    group: 'ICFTestSeries',
    json: TestCaseJson.TestCaseJson_Valid
}
const populations: MeasureGroups = {
    initialPopulation: 'Surgical Absence of Cervix',
    denominator: 'Surgical Absence of Cervix',
    numerator: 'Surgical Absence of Cervix'
}

describe('Test case list page - Action Center icons for measure owner', { tags: '@ui' }, () => {
    let measure = buildMeasure()

    beforeEach('Create measure and login', () => {
        measure = buildMeasure()
        CreateMeasurePage.CreateMeasureAPI(measure.name, measure.cqlLibraryName, SupportedModels.qiCore4, {
            measureCql: measure.cql
        })
        TestData.saveMeasureCql(measure.cql).then(TestData.expectSavedMeasureCql)
        MeasureGroupPage.CreateMeasureGroupAPI(
            MeasureType.outcome,
            PopulationBasis.procedure,
            MeasureScoring.Proportion,
            populations
        )
        TestCasesPage.CreateTestCaseAPI(testCase1.title, testCase1.group, testCase1.description)
        TestCasesPage.CreateTestCaseAPI(
            testCase2.title,
            testCase2.group,
            testCase2.description,
            testCase2.json,
            false,
            true
        )

        OktaLogin.SessionLogin()
        MeasuresPage.searchForMeasureByName(measure.name)
        MeasuresPage.assertMeasureSearchRowContains(0, measure.name)
        MeasuresPage.actionCenter('edit', undefined, { preventScroll: true })

        return TestCasesPage.openTestCasesTabAndWaitForList()
    })

    afterEach('Logout and Clean up Measures', () => {
        return Utilities.deleteMeasure(measure.name, measure.cqlLibraryName)
    })

    it('Delete icon is present and enables correctly', () => {
        cy.get(TestCasesPage.actionCenterDelete).should('be.disabled')
        TestCasesPage.checkTestCase(2)
        cy.get(TestCasesPage.actionCenterDelete).should('be.enabled')
        TestCasesPage.checkTestCase(1)
        cy.get(TestCasesPage.actionCenterDelete).should('be.enabled')
    })

    it('Clone icon is present and enables correctly', () => {
        cy.get(TestCasesPage.actionCenterClone).should('be.disabled')
        TestCasesPage.checkTestCaseByTitle(testCase2.title)
        cy.get(TestCasesPage.actionCenterClone).should('be.enabled')
        TestCasesPage.checkTestCaseByTitle(testCase1.title)
        cy.get(TestCasesPage.actionCenterClone).should('be.disabled')

        cy.get('tr > :nth-child(1) > input').check()

        TestCasesPage.createTestCase('Test Case 3', 'Example test case', 'Extra')

        TestCasesPage.checkTestCase(3)
        cy.get(TestCasesPage.actionCenterClone).should('be.disabled')
    })

    it('Export icon is present and enables correctly', () => {
        cy.get(TestCasesPage.actionCenterExport).should('be.disabled')
        TestCasesPage.assertActionCenterExportTooltip()

        TestCasesPage.checkTestCase(2)
        cy.get(TestCasesPage.actionCenterExport).should('be.enabled')
        TestCasesPage.checkTestCase(1)
        cy.get(TestCasesPage.actionCenterExport).should('be.enabled')

        cy.get(TestCasesPage.actionCenterExport).click()

        cy.get(TestCasesPage.exportCollectionTypeOption).should('be.visible')
        cy.get(TestCasesPage.exportTransactionTypeOption).should('be.visible').click()
    })

    it('Shift dates icon is present and enables correctly', () => {
        cy.get(TestCasesPage.actionCenterShiftDates).should('be.disabled')
        TestCasesPage.assertActionCenterShiftDatesTooltip()

        TestCasesPage.checkTestCase(2)
        cy.get(TestCasesPage.actionCenterShiftDates).should('be.enabled')
        TestCasesPage.assertActionCenterShiftDatesTooltip()

        TestCasesPage.checkTestCase(1)
        cy.get(TestCasesPage.actionCenterShiftDates).should('be.enabled')

        cy.get(TestCasesPage.actionCenterShiftDates).click()

        Utilities.waitForElementVisible(TestCasesPage.shiftSpecificTestCasesCancelBtn, 5500)
        cy.get(TestCasesPage.shiftSpecificTestCasesSaveBtn).should('be.disabled')
    })
})

describe('Test case list page - Action Center icons for versioned measure', { tags: '@ui' }, () => {
    let measure = buildMeasure()

    beforeEach('Create measure and login', () => {
        measure = buildMeasure()
        CreateMeasurePage.CreateMeasureAPI(measure.name, measure.cqlLibraryName, SupportedModels.qiCore4, {
            measureCql: measure.cql
        })
        TestData.saveMeasureCql(measure.cql).then(TestData.expectSavedMeasureCql)
        MeasureGroupPage.CreateMeasureGroupAPI(
            MeasureType.outcome,
            PopulationBasis.procedure,
            MeasureScoring.Proportion,
            populations
        )
        TestCasesPage.CreateTestCaseAPI(testCase1.title, testCase1.group, testCase1.description, testCase2.json)
        TestCasesPage.CreateTestCaseAPI(
            testCase2.title,
            testCase2.group,
            testCase2.description,
            testCase2.json,
            false,
            true
        )
        OktaLogin.SessionLogin()
        MeasuresPage.searchForMeasureByName(measure.name)
        MeasuresPage.assertMeasureSearchRowContains(0, measure.name)
        MeasuresPage.actionCenter('edit', undefined, { preventScroll: true })
        TestData.versionMeasure().its('status').should('eq', 200)
        cy.get(Header.measures).click()
        MeasuresPage.searchForMeasureByName(measure.name)
        MeasuresPage.assertMeasureSearchRowContains(0, measure.name)
        MeasuresPage.actionCenter('edit', undefined, { preventScroll: true })
        return TestCasesPage.openTestCasesTabAndWaitForList()
    })

    afterEach('Logout and Clean up Measures', () => {
        return Utilities.deleteVersionedMeasure(measure.name, measure.cqlLibraryName)
    })

    it('Export icon is present and it enables correctly', () => {
        // checks that delete, clone, and shift dates are not present at all
        cy.get(TestCasesPage.actionCenterDelete).should('be.disabled')
        cy.get(TestCasesPage.actionCenterClone).should('be.disabled')

        cy.get(TestCasesPage.actionCenterExport).should('be.disabled')
        TestCasesPage.assertActionCenterExportTooltip()

        TestCasesPage.checkTestCase(2)
        cy.get(TestCasesPage.actionCenterExport).should('be.enabled')
        TestCasesPage.checkTestCase(1)
        cy.get(TestCasesPage.actionCenterExport).should('be.enabled')

        cy.get(TestCasesPage.actionCenterExport).click()

        cy.get(TestCasesPage.exportCollectionTypeOption).should('be.visible')
        cy.get(TestCasesPage.exportTransactionTypeOption).should('be.visible').click()
    })

    it('Copy To icon is present and it enables correctly', () => {
        cy.get(TestCasesPage.actionCenterCopyToMeasure).should('be.disabled')
        TestCasesPage.assertActionCenterCopyTooltip()

        TestCasesPage.checkTestCase(2)
        cy.get(TestCasesPage.actionCenterCopyToMeasure).should('be.enabled')
        TestCasesPage.checkTestCase(1)
        cy.get(TestCasesPage.actionCenterCopyToMeasure).should('be.enabled')

        cy.get(TestCasesPage.actionCenterCopyToMeasure).click()

        cy.contains('Copy To').should('be.visible')
        cy.get(MeasuresPage.measureListTitles).should('be.visible')
    })
})

describe('Test case list page - Action Center icons for non-owner', { tags: '@ui' }, () => {
    let measure = buildMeasure()

    beforeEach('Create measure and login', () => {
        measure = buildMeasure()
        CreateMeasurePage.CreateMeasureAPI(measure.name, measure.cqlLibraryName, SupportedModels.qiCore4, {
            measureCql: measure.cql
        })
        TestData.saveMeasureCql(measure.cql).then(TestData.expectSavedMeasureCql)
        MeasureGroupPage.CreateMeasureGroupAPI(
            MeasureType.outcome,
            PopulationBasis.procedure,
            MeasureScoring.Proportion,
            populations
        )
        TestCasesPage.CreateTestCaseAPI(testCase1.title, testCase1.group, testCase1.description)
        TestCasesPage.CreateTestCaseAPI(
            testCase2.title,
            testCase2.group,
            testCase2.description,
            testCase2.json,
            false,
            true
        )
        OktaLogin.AltLogin()
        cy.get(MeasuresPage.allMeasuresTab).should('be.visible').click()
        MeasuresPage.searchForMeasureByName(measure.name)
        MeasuresPage.assertMeasureSearchRowContains(0, measure.name)
        MeasuresPage.actionCenter('edit', undefined, { preventScroll: true })
        return TestCasesPage.openTestCasesTabAndWaitForList()
    })

    afterEach('Logout and Clean up Measures', () => {
        return OktaLogin.Login().then(() => Utilities.deleteMeasure(measure.name, measure.cqlLibraryName))
    })

    it('Non-owner sees Export icon; it enables correctly', () => {
        // checks that delete, clone, shift dates are not present at all
        cy.get(TestCasesPage.actionCenterDelete).should('not.exist')
        cy.get(TestCasesPage.actionCenterClone).should('not.exist')

        cy.get(TestCasesPage.actionCenterExport).should('be.disabled')
        TestCasesPage.assertActionCenterExportTooltip()

        TestCasesPage.checkTestCase(2)
        cy.get(TestCasesPage.actionCenterExport).should('be.enabled')
        TestCasesPage.checkTestCase(1)
        cy.get(TestCasesPage.actionCenterExport).should('be.enabled')

        cy.get(TestCasesPage.actionCenterExport).click()

        cy.get(TestCasesPage.exportCollectionTypeOption).should('be.visible')
        cy.get(TestCasesPage.exportTransactionTypeOption).should('be.visible').click()
    })

    it('Non-owner sees Copy To icon; it enables correctly', () => {
        cy.get(TestCasesPage.actionCenterCopyToMeasure).should('be.disabled')
        TestCasesPage.assertActionCenterCopyTooltip()

        TestCasesPage.checkTestCase(2)
        cy.get(TestCasesPage.actionCenterCopyToMeasure).should('be.enabled')
        TestCasesPage.checkTestCase(1)
        cy.get(TestCasesPage.actionCenterCopyToMeasure).should('be.enabled')

        cy.get(TestCasesPage.actionCenterCopyToMeasure).click()

        cy.contains('Copy To').should('be.visible')
        cy.get(MeasuresPage.measureListTitles).should('be.visible')
    })
})
