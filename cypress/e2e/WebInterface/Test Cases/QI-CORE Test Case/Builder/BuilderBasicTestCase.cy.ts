import { CreateMeasurePage, SupportedModels } from '../../../../../Shared/CreateMeasurePage'
import { OktaLogin } from '../../../../../Shared/OktaLogin'
import { Utilities } from '../../../../../Shared/Utilities'
import {
    MeasureGroupPage,
    MeasureGroups,
    MeasureScoring,
    MeasureType,
    PopulationBasis
} from '../../../../../Shared/MeasureGroupPage'
import { EditMeasurePage } from '../../../../../Shared/EditMeasurePage'
import { TestCase, TestCasesPage } from '../../../../../Shared/TestCasesPage'
import { MeasuresPage } from '../../../../../Shared/MeasuresPage'
import { PopulationType, Stratification } from '@madie/madie-models'
import { v4 as uuidv4 } from 'uuid'
import { Profile, TestCaseBuilder } from '../../../../../Shared/TestCaseBuilder'
import { TestData } from '../../../../../Shared/TestData'
import { MonacoEditor } from '../../../../../Shared/MonacoEditor'

let measureName = ''
let CqlLibraryName = ''
const cql = `library BuilderBasicTestCase version '0.0.000'

using QICore version '6.0.0'

include FHIRHelpers version '4.4.000' called FHIRHelpers

valueset "Encounter Inpatient": 'http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.113883.3.666.5.307'

parameter "Measurement Period" Interval<DateTime>

context Patient

define "Initial Population":
  exists([Encounter: "Encounter Inpatient"])

define "Denominator":
  "Initial Population"

define "Denominator Exclusions":
  false

define "Numerator":
  "Initial Population"

define "Stratification 1":
  true

define "Stratification 2":
  true`
// TestCase #1 from the real measure
const testCase1: TestCase = {
    title: '41yoWOfficeVisEncJan1OfMP',
    description: 'A basic passing scenario',
    group: 'IPPPass'
}

const populations: MeasureGroups = {
    initialPopulation: 'Initial Population',
    numerator: 'Numerator',
    denominator: 'Denominator',
    denomExclusion: 'Denominator Exclusions'
}

const strats: Array<Stratification> = [
    {
        id: uuidv4(),
        description: 'Stratification 1: Patients age 42-51 by the end of the measurement period',
        cqlDefinition: 'Stratification 1',
        associations: [
            PopulationType.INITIAL_POPULATION,
            PopulationType.DENOMINATOR,
            PopulationType.DENOMINATOR_EXCLUSION,
            PopulationType.NUMERATOR
        ]
    },
    {
        id: uuidv4(),
        description: 'Stratification 2: Patients age 52-74 by the end of the measurement period',
        cqlDefinition: 'Stratification 2',
        associations: [
            PopulationType.INITIAL_POPULATION,
            PopulationType.DENOMINATOR,
            PopulationType.DENOMINATOR_EXCLUSION,
            PopulationType.NUMERATOR
        ]
    }
]

const encounterTypeCoding = 'Encounter.type[0].coding[0]'
const patientGender = 'Patient.gender'
const expansionPath = '/api/terminology/value-set/expand'

const openPatientGenderWithExpansionError = (errorCode: string): void => {
    cy.intercept({
        method: 'GET',
        pathname: expansionPath,
        query: { url: 'http://hl7.org/fhir/ValueSet/administrative-gender' }
    }, {
        statusCode: 200,
        body: { errorCode, valueSetExpansion: null }
    }).as('patientGenderExpansionError')

    cy.get(EditMeasurePage.testCasesTab).should('be.visible').click()
    TestCasesPage.clickEditforCreatedTestCase()
    TestCaseBuilder.addEditNewResource(Profile.Patient)
    cy.wait('@patientGenderExpansionError')
}

const openBuilderAndConfigureEncounterThroughType = (beforeType?: () => void): void => {
    cy.get(EditMeasurePage.testCasesTab).should('be.visible').click()
    TestCasesPage.clickEditforCreatedTestCase()

    TestCaseBuilder.addEditNewResource(Profile.Patient)
    cy.get(TestCaseBuilder.codeField(patientGender)).click()
    cy.get(TestCaseBuilder.dropdownListbox)
        .should('be.visible')
        .within(() => {
            ;['Female', 'Male', 'Other', 'Unknown'].forEach((gender) => {
                cy.contains(TestCaseBuilder.dropdownOption, gender).should('be.visible')
            })
        })
    cy.contains(TestCaseBuilder.dropdownOption, 'Female').click()
    cy.get(TestCaseBuilder.codeField(patientGender)).should('contain.text', 'Female')
    TestCaseBuilder.applyAndWait()

    TestCaseBuilder.selectLeftMenu(' *Identifier')
    cy.get('[data-testid="code-selector-Patient.identifier[0].use"]').click()
    cy.get(TestCaseBuilder.dropdownListbox)
        .should('be.visible')
        .within(() => {
            ;['Official', 'Old', 'Secondary', 'Temp', 'Usual'].forEach((use) => {
                cy.contains(TestCaseBuilder.dropdownOption, use).should('be.visible')
            })
        })
    cy.contains(TestCaseBuilder.dropdownOption, 'Usual').click()
    cy.get('[data-testid="uri-field-Patient.identifier[0].system"]').type('http://hospital.smarthealthit.org')
    cy.get('[data-testid="string-field-input-Patient.identifier[0].value"]').type('999999995')
    TestCaseBuilder.applyAndWait()

    TestCaseBuilder.selectLeftMenu(' *Name')
    cy.get('[data-testid="string-field-input-Patient.name[0].family"]').type('Rodriguez')
    cy.get('[data-testid="string-field-input-Patient.name[0].given[0]"]').type('Sara')
    TestCaseBuilder.applyAndWait()

    cy.get(TestCaseBuilder.addAttribute).click()
    cy.contains('birthDate').click()
    cy.get('[data-testid="add-element-button-2"]').click()
    TestCaseBuilder.selectLeftMenu('Birth Date')
    cy.get('[data-testid="YYYY-MM-DD-field-Patient.birthDate-input"]').type('01-01-1985')
    TestCaseBuilder.applyAndWait()
    cy.get('[data-testid="close-resource-editor-button"]').click()

    TestCaseBuilder.addEditNewResource(Profile.Encounter, 1)
    Utilities.dropdownSelect('[data-testid="value-set-Encounter.class"]', 'ActEncounterCode')
    Utilities.dropdownSelect('[data-testid="code-system-selector"]', 'http://terminology.hl7.org/CodeSystem/v3-ActCode')
    Utilities.dropdownSelect('[data-testid="code-selector"]', 'AMB')
    cy.get('[data-testid="code-selector"]').should('contain.text', 'AMB')
    TestCaseBuilder.applyAndWait()

    TestCaseBuilder.selectLeftMenu(' *Status')
    Utilities.dropdownSelect('[data-testid="code-selector-Encounter.status"]', 'finished')
    TestCaseBuilder.applyAndWait()

    TestCaseBuilder.selectLeftMenu(' *Subject')
    Utilities.dropdownSelect(
        '[data-testid="reference-type-select-0"]',
        'http://hl7.org/fhir/us/qicore/StructureDefinition/qicore-patient'
    )
    cy.get('[data-testid="reference-select-0"]').click()
    cy.get('[data-value*="Patient/"]').click()
    TestCaseBuilder.applyAndWait()

    beforeType?.()
    TestCaseBuilder.selectLeftMenu(' *Type')
}

const addPeriodSaveAndAssertValidJson = (...expectedJson: string[]): void => {
    cy.get(TestCaseBuilder.addAttribute).click()
    cy.contains('period').click()
    cy.get('[data-testid="add-element-button-2"]').click()
    TestCaseBuilder.selectLeftMenu('Period')
    Utilities.dropdownSelect('[data-testid="date-time-format-selector-field-Period"]', 'YYYY-MM-DDTHH:mm:ssZ')
    cy.get('[data-testid="start-YYYY-MM-DDTHH:mm:ssZ-field-Period-input"]').type('01-01-2026')
    cy.get('#time').eq(0).type('080000AM')
    TestCaseBuilder.applyAndWait()

    TestCasesPage.saveTestCaseAndWait()
    TestCasesPage.openTestCasesTabAndWaitForList()
    TestCasesPage.clickEditforCreatedTestCase()

    cy.get('[data-testid="show-json-validation-errors-button"]').then(($validationButton) => {
        if ($validationButton.attr('title') === 'Valid') {
            return
        }

        cy.wrap($validationButton).click()
        cy.get('[data-testid="json-validation-errors-list"]')
            .invoke('text')
            .then((validationErrors) => {
                expect(
                    $validationButton.attr('title'),
                    `test case JSON validation errors: ${validationErrors}`
                ).to.equal('Valid')
            })
    })
    TestCasesPage.openJsonTab()
    MonacoEditor.scrollToEnd(TestCasesPage.monacoJsonEditorSurface)
    TestCasesPage.assertJsonEditorText(...expectedJson)
}

describe('Test Case Builder Basics', { tags: '@ui' }, () => {
    beforeEach('Create measure and login', () => {
        const timestamp = Date.now()
        measureName = 'BuilderBasicTC' + timestamp
        CqlLibraryName = 'BuilderBasicTCLib' + timestamp

        CreateMeasurePage.CreateMeasureAPI(measureName, CqlLibraryName, SupportedModels.qiCore6, { measureCql: cql })
        TestData.saveMeasureCql(cql).then((response) => {
            TestData.expectSavedMeasureCql(response)
            expect(response.body.cqlErrors, 'persisted CQL error flag').to.be.false
            expect(response.body.errors ?? [], 'persisted CQL validation errors').to.be.empty
        })
        MeasureGroupPage.CreateMeasureGroupAPI(
            MeasureType.process,
            PopulationBasis.boolean,
            MeasureScoring.Proportion,
            populations
        )
        MeasureGroupPage.addStratificationDataAPI(strats)
        TestCasesPage.CreateTestCaseAPI(testCase1.title, testCase1.group, testCase1.description, testCase1.json)

        OktaLogin.SessionLogin()
        MeasuresPage.actionCenter('edit')
        return cy.get(EditMeasurePage.testCasesTab).should('be.visible')
    })

    afterEach('Logout and Clean up Measures', () => {
        return Utilities.deleteMeasure(measureName, CqlLibraryName)
    })

    it('uses a non-VSAC preferred-binding expansion and VSAC CQL fallback for a non-required binding', () => {
        openBuilderAndConfigureEncounterThroughType()
        // Encounter.type has a non-required binding. When its primary expansion
        // is unavailable, the Builder must offer the measure CQL value-set fallback.
        cy.contains('Valueset failed to expand').should('not.exist')
        cy.get(TestCaseBuilder.valueSetField(encounterTypeCoding)).click()
        cy.get(TestCaseBuilder.valueSetOption('EncounterInpatient')).click()
        Utilities.dropdownSelect(TestCaseBuilder.codingCodeSystem, 'http://snomed.info/sct')
        Utilities.dropdownSelect(TestCaseBuilder.codingCode, '183452005')
        cy.contains('Unable to Display Expansion. Please use Custom Code or JSON').should('not.exist')
        TestCaseBuilder.applyAndWait()
        addPeriodSaveAndAssertValidJson('"system": "http://snomed.info/sct"', '"code": "183452005"')
    })

    it('allows a custom code after a non-required binding expansion fails', () => {
        openBuilderAndConfigureEncounterThroughType()
        Utilities.dropdownSelect(TestCaseBuilder.valueSetField(encounterTypeCoding), 'Custom Code')
        cy.get('[data-testid="custom-code-system-input"]').type('http://snomed.info/sct')
        cy.get('[data-testid="custom-code-input"]').type('185463005')
        TestCaseBuilder.applyAndWait()
        addPeriodSaveAndAssertValidJson('"system": "http://snomed.info/sct"', '"code": "185463005"')
    })

    it('shows the non-required binding warning when its expansion is too costly', () => {
        openBuilderAndConfigureEncounterThroughType(() => {
            cy.intercept({ method: 'GET', pathname: expansionPath }, {
                statusCode: 200,
                body: { errorCode: 'TOO_COSTLY', valueSetExpansion: null }
            }).as('tooCostlyEncounterTypeExpansion')
        })

        cy.wait('@tooCostlyEncounterTypeExpansion')
        cy.get(TestCaseBuilder.valueSetFieldError(encounterTypeCoding))
            .should('be.visible')
            .and('have.text', 'One or more ValueSet is too large to expand or not found.')
        cy.get(TestCaseBuilder.codingCodeSystem).should('not.exist')
        cy.get(TestCaseBuilder.codingCode).should('not.exist')
        cy.get(TestCaseBuilder.valueSetField(encounterTypeCoding)).click()
        cy.get(TestCaseBuilder.valueSetOption('custom-code')).should('be.visible')
        cy.get(TestCaseBuilder.valueSetOption('EncounterInpatient')).should('be.visible')
    })

    for (const [errorCode, message] of [
        ['NOT_FOUND', 'ValueSet expansion not found. Please use Custom Code or JSON.'],
        ['TOO_COSTLY', 'ValueSet is too costly to expand. Please use Custom Code or JSON.'],
        ['BUSINESS_RULE', 'Unable to Display Expansion. Please use Custom Code or JSON.']
    ]) {
        it(`shows ${errorCode} for a code field with a required binding`, () => {
            openPatientGenderWithExpansionError(errorCode)
            cy.get(TestCaseBuilder.codeFieldError(patientGender)).should('be.visible').and('have.text', message)
            cy.get(TestCaseBuilder.codeField(patientGender)).click()
            cy.get(TestCaseBuilder.dropdownListbox).find(TestCaseBuilder.dropdownOption).should('not.exist')
        })
    }
})
