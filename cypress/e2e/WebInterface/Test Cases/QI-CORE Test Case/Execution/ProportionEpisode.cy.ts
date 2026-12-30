import { TestCaseJson } from '../../../../../Shared/TestCaseJson'
import { OktaLogin } from '../../../../../Shared/OktaLogin'
import { CreateMeasurePage, SupportedModels } from '../../../../../Shared/CreateMeasurePage'
import { TestCasesPage } from '../../../../../Shared/TestCasesPage'
import { Utilities } from '../../../../../Shared/Utilities'
import { MeasuresPage } from '../../../../../Shared/MeasuresPage'
import { EditMeasurePage } from '../../../../../Shared/EditMeasurePage'
import { TestData } from '../../../../../Shared/TestData'
import {
    MeasureGroupPage,
    MeasureGroups,
    MeasureScoring,
    MeasureType,
    PopulationBasis,
} from '../../../../../Shared/MeasureGroupPage'

let measureName = 'ProportionEpisode' + Date.now()
let CqlLibraryName = 'ProportionEpisode' + Date.now()
let testCaseTitle = 'PASS'
let testCaseDescription = 'PASS'
let testCaseSeries = 'SBTestSeries'
let testCaseJson = TestCaseJson.ProportionEpisode_PASS
let measureCQL =
    "library ProportionEpisodeMeasure version '0.0.000'\n\n" +
    "using QICore version '6.0.0'\n\n" +
    "include FHIRHelpers version '4.4.000' called FHIRHelpers\n" +
    "include CQMCommon version '4.1.000' called Global\n\n" +
    'codesystem "SNOMED": \'http://snomed.info/sct\'\n\n' +
    'valueset "Encounter Inpatient": \'http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.113883.3.666.5.307\'\n\n' +
    'code "Unscheduled (qualifier value)": \'103390000\' from "SNOMED" display \'Unscheduled (qualifier value)\'\n\n' +
    'parameter "Measurement Period" Interval<DateTime>\n' +
    '  default Interval[@2022-01-01T00:00:00.0, @2023-01-01T00:00:00.0)\n\n' +
    'context Patient\n\n' +
    'define "Initial Population":\n' +
    '   [Encounter: "Encounter Inpatient"] InptEncounter\n' +
    "      where InptEncounter.status = 'finished'\n\n" +
    'define "Denominator":\n' +
    '    "Initial Population" IP\n' +
    '      where IP.period ends during day of "Measurement Period"\n\n' +
    'define "Numerator":\n' +
    '    "Denominator" denom \n' +
    '    where Global."LengthInDays"(denom.period) > 120\n\n' +
    'define function "Measure Observation"(Encounter Encounter): \n' +
    '  Count({\n' +
    '        Encounter Enc\n' +
    '          where Enc.priority ~ "Unscheduled (qualifier value)"\n' +
    '          })'

describe('Measure Creation and Testing: Proportion Episode Measure', { tags: '@ui' }, () => {
    const pops: MeasureGroups = {
        initialPopulation: 'Initial Population',
        denominator: 'Denominator',
        numerator: 'Numerator',
    }

    before('Create Measure, Test Case and Login', () => {
        // CreateMeasurePage.CreateQICoreMeasureAPI(measureName, CqlLibraryName, measureCQL, 0, false,
        //     '2023-01-01', '2023-12-31')
        CreateMeasurePage.CreateMeasureAPI(measureName, CqlLibraryName, SupportedModels.qiCore6, {
            measureCql: measureCQL,
            mpStartDate: '2023-01-01',
            mpEndDate: '2023-12-31',
        })
        MeasureGroupPage.CreateMeasureGroupAPI(
            MeasureType.process,
            PopulationBasis.encounter,
            MeasureScoring.Proportion,
            pops,
        )
        TestCasesPage.CreateTestCaseAPI(testCaseTitle, testCaseDescription, testCaseSeries, testCaseJson)
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        return OktaLogin.SessionLogin()
    })

    after('Clean up', () => {
        return Utilities.deleteMeasure()
    })

    it('End to End Proportion Episode Measure, Pass Result', { tags: '@smoke' }, () => {
        //Click on Edit Button
        MeasuresPage.actionCenter('edit')

        //Navigate to Test Cases page and add Test Case details
        TestCasesPage.openTestCasesTabAndWaitForList()

        TestCasesPage.clickEditforCreatedTestCase()

        TestCasesPage.openExpectedActualTab({ readySelector: TestCasesPage.testCaseIPPExpected })

        const expectedValues = [
            { selector: TestCasesPage.testCaseIPPExpected, value: '1' },
            { selector: TestCasesPage.testCaseDENOMExpected, value: '1' },
            { selector: TestCasesPage.testCaseNUMERExpected, value: '1' },
        ]
        TestCasesPage.clearExpectedActualValues(expectedValues)
        TestCasesPage.typeExpectedActualValues(expectedValues)
        TestCasesPage.saveTestCaseAndWait({
            expectedPopulationValues: {
                initialPopulation: '1',
                denominator: '1',
                numerator: '1',
            },
        })

        TestCasesPage.openTestCasesTabAndWaitForList()
        TestCasesPage.waitForValidationComplete()
        TestCasesPage.clickEditforCreatedTestCase()
        TestCasesPage.openExpectedActualTab({ readySelector: TestCasesPage.testCaseIPPExpected })
        TestCasesPage.assertExpectedActualValues(expectedValues)

        TestCasesPage.runTestCaseAndWaitForCompletion()
        TestCasesPage.openTestCasesTabAndWaitForList()
        TestCasesPage.executeTestCasesAndWaitForCompletion()
        TestCasesPage.assertTestCaseStatus(testCaseTitle, 'Pass')
    })
})
