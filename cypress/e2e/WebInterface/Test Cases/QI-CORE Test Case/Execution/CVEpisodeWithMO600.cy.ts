import { TestCaseJson } from '../../../../../Shared/TestCaseJson'
import { OktaLogin } from '../../../../../Shared/OktaLogin'
import { CreateMeasurePage, SupportedModels } from '../../../../../Shared/CreateMeasurePage'
import { TestCasesPage } from '../../../../../Shared/TestCasesPage'
import { Utilities } from '../../../../../Shared/Utilities'
import { MeasuresPage } from '../../../../../Shared/MeasuresPage'
import { TestData } from '../../../../../Shared/TestData'
import {
    CVGroups,
    MeasureGroupPage,
    MeasureGroups,
    MeasureScoring,
    MeasureType,
    PopulationBasis,
} from '../../../../../Shared/MeasureGroupPage'

const measureName = 'CVEpisodeWithMO' + Date.now()
const CqlLibraryName = 'CVEpisodeWithMO' + Date.now()
const testCaseTitle = 'PASS'
const testCaseDescription = 'PASS' + Date.now()
const testCaseSeries = 'SBTestSeries'
const testCaseJson = TestCaseJson.CVEpisodeWithMO_PASS
const measureCQL =
    "library TestLibrary356786y8 version '0.0.000'\n\n" +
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
    'define "Measure Population":\n' +
    '    "Initial Population" IP\n' +
    '      where IP.period ends during day of "Measurement Period"\n\n' +
    'define "Measure Population Exclusions":\n' +
    '    "Measure Population" MP \n' +
    '    where Global."LengthInDays"(MP.period) > 120\n\n' +
    'define function "Measure Observation"(Encounter Encounter): \n' +
    '  Count({\n' +
    '        Encounter Enc\n' +
    '          where Enc.priority ~ "Unscheduled (qualifier value)"\n' +
    '          })'.replace('TestLibrary356786y8', CqlLibraryName)

describe('Measure Creation and Testing: CV Episode Measure With MO', { tags: '@ui' }, () => {
    before('Create Measure, Test Case and Login', () => {
        // backwards compatability - declare this empty, then in CreateMeasureGroupAPI
        // the CVGroups values will overwrite it all
        const pops: MeasureGroups = {
            initialPopulation: '',
            numerator: '',
            denominator: '',
        }
        const cvPops: CVGroups = {
            initialPopulation: 'Initial Population',
            measurePopulation: 'Measure Population',
            observation: {
                aggregateMethod: 'Maximum',
                definition: 'Measure Observation',
            },
        }

        CreateMeasurePage.CreateMeasureAPI(measureName, CqlLibraryName, SupportedModels.qiCore6, {
            measureCql: measureCQL,
            mpStartDate: '2023-01-01',
            mpEndDate: '2023-12-31',
        })
        MeasureGroupPage.CreateMeasureGroupAPI(
            MeasureType.process,
            PopulationBasis.encounter,
            MeasureScoring.ContinousVariable,
            pops,
            false,
            undefined,
            undefined,
            cvPops,
        )
        TestCasesPage.CreateTestCaseAPI(testCaseTitle, testCaseDescription, testCaseSeries, testCaseJson)
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        return OktaLogin.SessionLogin()
            .get(MeasuresPage.measureListTitles)
            .should('be.visible')
    })

    after('Clean up', () => {
        return Utilities.deleteMeasure()
    })

    it('End to End CV Episode Measure with MO, Pass Result', () => {
        //Click on Edit Button
        MeasuresPage.actionCenter('edit')

        TestCasesPage.openTestCasesTabAndWaitForList()

        TestCasesPage.clickEditforCreatedTestCase()

        TestCasesPage.openExpectedActualTab({ readySelector: TestCasesPage.testCaseIPPExpected })
        const expectedValues = [
            { selector: TestCasesPage.testCaseIPPExpected, value: '1', clearFirst: true },
            { selector: TestCasesPage.testCaseMSRPOPLExpected, value: '1', clearFirst: true },
            { selector: TestCasesPage.measureObservationRow, value: '1', clearFirst: true },
        ]
        TestCasesPage.typeExpectedActualValues(expectedValues)

        TestCasesPage.saveTestCaseAndWait({
            expectedPopulationValues: { initialPopulation: '1', measurePopulation: '1' },
        })

        TestCasesPage.openExpectedActualTab({ readySelector: TestCasesPage.testCaseIPPExpected })
        TestCasesPage.assertExpectedActualValues(expectedValues)

        TestCasesPage.runTestCaseAndWaitForCompletion()

        TestCasesPage.openTestCasesTabAndWaitForList()
        TestCasesPage.executeTestCasesAndWaitForCompletion()
        TestCasesPage.assertTestCaseStatus(testCaseTitle, 'Pass')
    })
})
