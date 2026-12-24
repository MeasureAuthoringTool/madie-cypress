import { CreateMeasurePage, SupportedModels } from '../../../../../Shared/CreateMeasurePage'
import {
    CVGroups,
    MeasureGroupPage,
    MeasureGroups,
    MeasureScoring,
    MeasureType,
    PopulationBasis,
} from '../../../../../Shared/MeasureGroupPage'
import { MeasuresPage } from '../../../../../Shared/MeasuresPage'
import { OktaLogin } from '../../../../../Shared/OktaLogin'
import { TestCaseJson } from '../../../../../Shared/TestCaseJson'
import { TestCasesPage } from '../../../../../Shared/TestCasesPage'
import { TestData } from '../../../../../Shared/TestData'
import { Utilities } from '../../../../../Shared/Utilities'

const measureName = 'CVPatientWithMO' + Date.now()
const libraryName = 'CVPatientWithMO' + Date.now()
const testCaseTitle = 'PASS'
const testCaseDescription = 'PASS' + Date.now()
const testCaseSeries = 'SBTestSeries'
const measureCql =
    'library ' +
    libraryName +
    " version '0.0.000'\n\n" +
    "using QICore version '6.0.0'\n\n" +
    "include FHIRHelpers version '4.4.000' called FHIRHelpers\n" +
    "include CQMCommon version '4.1.000' called Global\n\n" +
    'codesystem "SNOMED": \'http://snomed.info/sct\'\n\n' +
    'valueset "Encounter Inpatient": \'http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.113883.3.666.5.307\'\n\n' +
    'code "Unscheduled (qualifier value)": \'103390000\' from "SNOMED" display \'Unscheduled (qualifier value)\'\n\n' +
    'parameter "Measurement Period" Interval<DateTime>\n' +
    '  default Interval[@2012-01-01T00:00:00.0, @2013-01-01T00:00:00.0)\n\n' +
    'context Patient\n\n' +
    'define "Initial Population 1":\n' +
    '  exists "Inpatient Encounters"\n\n' +
    'define "Measure Population":\n' +
    '  exists "Inpatient Encounters During Day of Measurement Period"\n\n' +
    'define "Measure Population Exclusions":\n' +
    '  exists "Inpatient Encounters During Day of Measurement Period LOS GT 120 Days"\n\n' +
    'define function "Measure Observation"():\n' +
    '  Count("Measure Population Visits Excluding Measure Population Exclusions" Enc\n' +
    '    where Enc.priority ~ "Unscheduled (qualifier value)")\n\n' +
    'define "Measure Population Visits Excluding Measure Population Exclusions":\n' +
    '  "Inpatient Encounters"\n' +
    '    except "Inpatient Encounters During Day of Measurement Period LOS GT 120 Days"\n\n' +
    'define "Inpatient Encounters":\n' +
    '  [Encounter: "Encounter Inpatient"] InptEncounter\n' +
    "    where InptEncounter.status = 'finished'\n\n" +
    'define "Inpatient Encounters During Day of Measurement Period":\n' +
    '  "Inpatient Encounters" IE\n' +
    '    where IE.period ends during day of "Measurement Period"\n\n' +
    'define "Inpatient Encounters During Day of Measurement Period LOS GT 120 Days":\n' +
    '  "Inpatient Encounters During Day of Measurement Period" IE\n' +
    '    where Global."LengthInDays"(IE.period) > 120'

describe('Measure Creation and Testing: QI-Core 6 CV Patient With MO', { tags: '@ui' }, () => {
    before('Create measure, group, and test case', () => {
        const populations: MeasureGroups = {
            initialPopulation: '',
            numerator: '',
            denominator: '',
        }
        const cvPopulations: CVGroups = {
            initialPopulation: 'Initial Population 1',
            measurePopulation: 'Measure Population',
            observation: {
                aggregateMethod: 'Maximum',
                definition: 'Measure Observation',
            },
        }

        CreateMeasurePage.CreateMeasureAPI(measureName, libraryName, SupportedModels.qiCore6, {
            measureCql,
            mpStartDate: '2012-01-01',
            mpEndDate: '2012-12-31'
        })
        MeasureGroupPage.CreateMeasureGroupAPI(
            MeasureType.process,
            PopulationBasis.boolean,
            MeasureScoring.ContinousVariable,
            populations,
            false,
            undefined,
            undefined,
            cvPopulations,
        )
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)

        TestCasesPage.CreateTestCaseAPI(
            testCaseTitle,
            testCaseSeries,
            testCaseDescription,
            TestCaseJson.CVPatientWithMO_PASS
        )
        return OktaLogin.SessionLogin()
    })

    after('Clean up', () => {
        return Utilities.deleteMeasure()
    })

    it('End to End CV Patient with MO, Pass Result', () => {
        OktaLogin.SessionLogin()
        MeasuresPage.actionCenter('edit')
        TestCasesPage.openTestCasesTabAndWaitForList()
        TestCasesPage.waitForValidationComplete()
        TestCasesPage.clickEditforCreatedTestCase()

        TestCasesPage.openExpectedActualTab({ readySelector: TestCasesPage.testCaseIPPExpected })
        TestCasesPage.checkExpectedActualCheckboxes([
            { selector: TestCasesPage.testCaseIPPExpected },
            { selector: TestCasesPage.testCaseMSRPOPLExpected }
        ])
        const expectedValues = [{ selector: TestCasesPage.measureObservationRow, value: '1', clearFirst: true }]
        TestCasesPage.typeExpectedActualValues(expectedValues)
        TestCasesPage.openDetailsTab(TestCasesPage.editTestCaseSaveButton)
        TestCasesPage.saveTestCaseAndWait({
            expectedPopulationValues: { initialPopulation: 'true', measurePopulation: 'true' }
        })

        TestCasesPage.openExpectedActualTab({ readySelector: TestCasesPage.testCaseIPPExpected })
        TestCasesPage.assertExpectedActualValues(expectedValues)
        TestCasesPage.runTestCaseAndWaitForCompletion()
        cy.get(TestCasesPage.cvMeasureObservationActualValue).should('have.value', '1')
        cy.get(TestCasesPage.measureGroup1Label).should('have.color', '#4d7e23')

        TestCasesPage.openTestCasesTabAndWaitForList()
        TestCasesPage.waitForValidationComplete()
        TestCasesPage.executeTestCasesAndWaitForCompletion()
        TestCasesPage.assertTestCaseStatus(testCaseTitle, 'Pass')
    })
})
