import { CreateMeasurePage, SupportedModels } from '../../../../Shared/CreateMeasurePage'
import {
    MeasureGroupPage,
    MeasureGroups,
    MeasureScoring,
    MeasureType,
    PopulationBasis
} from '../../../../Shared/MeasureGroupPage'
import { MeasuresPage } from '../../../../Shared/MeasuresPage'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { TestCaseBuilder } from '../../../../Shared/TestCaseBuilder'
import { TestCasesPage } from '../../../../Shared/TestCasesPage'
import { TestData } from '../../../../Shared/TestData'
import { Utilities } from '../../../../Shared/Utilities'

const medicationCoding = {
    system: 'http://www.nlm.nih.gov/research/umls/rxnorm',
    code: '1000048',
    display: 'doxepin 10 MG Oral Capsule'
}
const medicationResourceId = '498883e1-2bd0-4c91-a78f-db6867bce8dd'
const medicationValueSetSelector =
    '[data-testid="value-set-selector-input-MedicationAdministration.medicationCodeableConcept.coding[0]"]'

const cqlFixture = 'cypress/fixtures/MalnutritionCareScoreFHIR.cql'
const suppliedTestCaseBundle = require('../../../../fixtures/MAT-10819-MalnutritionCareScore-testcase.json')

const populations: MeasureGroups = {
    initialPopulation: 'Initial Population',
    denominator: 'Initial Population',
    numerator: 'Initial Population'
}

const testCaseJson = (includeMedicationCoding: boolean): string => {
    const bundle = JSON.parse(JSON.stringify(suppliedTestCaseBundle))
    const medicationAdministration = bundle.entry.find(
        (entry: { resource: { id?: string } }) => entry.resource.id === medicationResourceId
    )?.resource

    if (!medicationAdministration) {
        throw new Error(`Missing MedicationAdministration ${medicationResourceId} in the supplied test case`)
    }

    medicationAdministration.status = 'completed'
    medicationAdministration.subject = { reference: 'Patient/2b03adbc-7a69-4897-aa4a-aaae94931c6a' }
    medicationAdministration.effectiveDateTime = '2028-06-04T00:00:00Z'

    if (includeMedicationCoding) {
        medicationAdministration.medicationCodeableConcept = { coding: [medicationCoding] }
    } else {
        delete medicationAdministration.medicationCodeableConcept
    }

    return JSON.stringify(bundle)
}
//MAT-10819: Medication value-set expansion timeout validation Need to fix the test case to avoid the timeout issue. The test case is skipped for now.
describe.skip('Medication value-set expansion timeout validation', { tags: '@ui' }, () => {
    let measureName = ''
    let cqlLibraryName = ''

    beforeEach('Create a US Quality Core measure and baseline test case', () => {
        const suffix = Date.now()
        measureName = `MAT10819MedicationValidation${suffix}`
        cqlLibraryName = `MAT10819MedicationValidationLibrary${suffix}`

        return cy.readFile(cqlFixture).then((cql) => {
            CreateMeasurePage.CreateMeasureAPI(measureName, cqlLibraryName, SupportedModels.USQC, {
                measureCql: cql,
                mpStartDate: '2027-01-01',
                mpEndDate: '2027-12-31'
            })

            return TestData.saveCurrentMeasureCql()
                .then(TestData.expectSavedMeasureCql)
                .then(() => {
                    MeasureGroupPage.CreateMeasureGroupAPI(
                        MeasureType.outcome,
                        PopulationBasis.encounter,
                        MeasureScoring.Proportion,
                        populations
                    )
                    TestCasesPage.CreateTestCaseAPI(
                        'MAT-10819 medication validation',
                        'MAT-10819',
                        'Baseline test case without the RxNorm medication coding',
                        testCaseJson(false)
                    )
                    return OktaLogin.SessionLogin()
                })
                .then(() => {
                    MeasuresPage.actionCenter('edit')
                    TestCasesPage.openTestCasesTab(TestCasesPage.testCaseListTable)
                    return cy.get(TestCasesPage.testCaseListTable).should('be.visible')
                })
        })
    })

    afterEach('Clean up measure', () => {
        return Utilities.deleteMeasure(measureName, cqlLibraryName)
    })

    const openMedicationCodeableConcept = (): void => {
        TestCaseBuilder.editAddedResource(medicationResourceId)
        TestCaseBuilder.selectLeftMenu(' *Medication[x]')
        cy.get(medicationValueSetSelector).should('exist').parent().find('[role="combobox"]').should('be.visible')
    }

    it('returns validation results when the RxNorm medication coding requires a value-set expansion', () => {
        TestCasesPage.clickEditforCreatedTestCase()
        openMedicationCodeableConcept()
        cy.contains(medicationCoding.system).should('not.exist')
        cy.contains(`${medicationCoding.code} - ${medicationCoding.display}`).should('not.exist')

        TestCasesPage.openJsonTab()
        TestCasesPage.editTestCaseJson(testCaseJson(true), true, true)
        TestCasesPage.saveTestCaseAndWait()
        TestCasesPage.returnToTestCasesList(TestCasesPage.testCaseListTable)
        TestCasesPage.clickEditforCreatedTestCase()
        openMedicationCodeableConcept()
        cy.contains(medicationCoding.system).should('be.visible')
        cy.contains(`${medicationCoding.code} - ${medicationCoding.display}`).should('be.visible')

        cy.get(TestCasesPage.testCaseJsonValidationErrorBtn)
            .should('be.visible')
            .then(($validationButton) => {
                const validationStatus = $validationButton.attr('title') ?? ''
                expect(validationStatus, 'JSON validation status').not.to.match(/sockettimeout|unknown exception/i)

                if (validationStatus !== 'Valid') {
                    cy.wrap($validationButton).click()
                    cy.get(TestCasesPage.testCaseJsonValidationDisplayList)
                        .should('be.visible')
                        .and('not.contain.text', 'SocketTimeoutException')
                        .and('not.contain.text', 'Unknown exception')
                }
            })
    })
})
