// MAT-10654: value set expansion viewer coverage.
import { CreateMeasurePage } from '../../../Shared/CreateMeasurePage'
import { MeasureCQL } from '../../../Shared/MeasureCQL'
import { MeasureGroupPage } from '../../../Shared/MeasureGroupPage'
import { MeasuresPage } from '../../../Shared/MeasuresPage'
import { MonacoEditor } from '../../../Shared/MonacoEditor'
import { OktaLogin } from '../../../Shared/OktaLogin'
import { TestCasesPage } from '../../../Shared/TestCasesPage'
import { TestData } from '../../../Shared/TestData'
import { Utilities } from '../../../Shared/Utilities'

const oid = '2.16.840.1.113883.3.464.1003.101.12.1001'
const url = `http://cts.nlm.nih.gov/fhir/ValueSet/${oid}`
const qdmOid = '2.16.840.1.113883.3.117.1.7.1.292'
const qdmExpansionCql = (libraryName: string): string => `library ${libraryName} version '0.0.000'
using QDM version '5.6'
valueset "Emergency Department Visit": 'urn:oid:${qdmOid}'
parameter "Measurement Period" Interval<DateTime>
context Patient
define "Initial Population":
  exists ( ["Encounter, Performed": "Emergency Department Visit"] )
define "Denominator":
  "Initial Population"
define "Numerator":
  "Initial Population"`

const interceptExpansion = (): void => {
    cy.intercept('PUT', '/api/terminology/value-sets/fhir', (request) => {
        if (request.body?.includeExpansion && request.body?.valueSetParams?.length === 1) {
            request.alias = 'viewValueSetExpansion'
            const includeDraft = request.body.valueSetParams[0].includeDraft
            request.reply({
                statusCode: 200,
                body: [{ resourceType: 'ValueSet', id: includeDraft ? 'draft-included' : 'draft-excluded' }]
            })
        }
    })
}

const viewExpansion = (): void => {
    cy.get(TestCasesPage.viewExpansionButton(oid)).should('be.visible').click()
    cy.get(TestCasesPage.viewExpansionModal).should('be.visible')
}

describe('View value set expansion for a draft QI-Core measure', { tags: '@ui' }, () => {
    let measureName: string
    let libraryName: string

    beforeEach('Create measure and select manifest', () => {
        const suffix = Date.now()
        measureName = `ViewExpansion${suffix}`
        libraryName = `ViewExpansionLib${suffix}`
        CreateMeasurePage.CreateQICoreMeasureAPI(measureName, libraryName, MeasureCQL.stndBasicQICoreCQL)
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        OktaLogin.SessionLogin()
        MeasuresPage.searchForMeasureByName(measureName)
        MeasuresPage.actionCenter('edit')
        TestCasesPage.openTestCasesTab(TestCasesPage.testCaseListTable)
        TestCasesPage.openExpansionSubTab()
        cy.get(TestCasesPage.qdmExpansionRadioOptionGroup).find('[type="radio"]').last().check()
        cy.get(TestCasesPage.qdmManifestSelectDropDownBox).should('be.visible').click()
        cy.get(TestCasesPage.qdmMantifestMayFailTestOption).should('be.visible').click()
        return cy.get(TestCasesPage.viewExpansionButton(oid)).should('be.visible')
    })

    afterEach('Delete measure', () => {
        return Utilities.deleteMeasure(measureName, libraryName)
    })

    it('opens a read-only modal with the value set URL and only a Close action', () => {
        interceptExpansion()
        viewExpansion()
        cy.wait('@viewValueSetExpansion')
        cy.get(TestCasesPage.viewExpansionModal).within(() => {
            cy.get(TestCasesPage.viewExpansionUrl).should('have.value', url).and('have.attr', 'readonly')
            cy.get(TestCasesPage.viewExpansionEditor).should('be.visible')
            cy.contains('button', 'Close').should('be.visible')
            cy.contains('button', 'Discard Changes').should('not.exist')
            cy.contains('button', 'Save').should('not.exist')
        })
        cy.get(TestCasesPage.viewExpansionEditor).find('[contenteditable="true"]').should('not.exist')
    })

    it('shows an expansion with draft content when Include Draft is Yes', () => {
        cy.get(TestCasesPage.includeDraftControl(oid)).click()
        interceptExpansion()
        viewExpansion()
        cy.wait('@viewValueSetExpansion').its('request.body.valueSetParams.0.includeDraft').should('eq', true)
        MonacoEditor.assertRenderedText(TestCasesPage.viewExpansionEditor, 'draft-included')
    })

    it('shows an expansion without draft content when Include Draft is No', () => {
        cy.get(TestCasesPage.includeDraftSwitch(oid)).should('not.be.checked')
        interceptExpansion()
        viewExpansion()
        cy.wait('@viewValueSetExpansion').its('request.body.valueSetParams.0.includeDraft').should('eq', false)
        MonacoEditor.assertRenderedText(TestCasesPage.viewExpansionEditor, 'draft-excluded')
    })

    it('shows the updated expansion after Include Draft changes and the modal is reopened', () => {
        interceptExpansion()
        viewExpansion()
        cy.wait('@viewValueSetExpansion').its('request.body.valueSetParams.0.includeDraft').should('eq', false)
        MonacoEditor.assertRenderedText(TestCasesPage.viewExpansionEditor, 'draft-excluded')
        cy.get(TestCasesPage.viewExpansionClose).click()
        cy.get(TestCasesPage.viewExpansionModal).should('not.exist')
        cy.get(TestCasesPage.includeDraftControl(oid)).click()
        viewExpansion()
        cy.wait('@viewValueSetExpansion').its('request.body.valueSetParams.0.includeDraft').should('eq', true)
        MonacoEditor.assertRenderedText(TestCasesPage.viewExpansionEditor, 'draft-included')
    })

    it('closes without changing the URL or persisted expansion selection', () => {
        interceptExpansion()
        viewExpansion()
        cy.wait('@viewValueSetExpansion')
        cy.get(TestCasesPage.viewExpansionUrl).should('have.value', url)
        MonacoEditor.assertRenderedText(TestCasesPage.viewExpansionEditor, 'draft-excluded')
        cy.get(TestCasesPage.viewExpansionClose).click()
        cy.get(TestCasesPage.viewExpansionModal).should('not.exist')
        viewExpansion()
        cy.wait('@viewValueSetExpansion').its('request.body.valueSetParams.0.includeDraft').should('eq', false)
        cy.get(TestCasesPage.viewExpansionUrl).should('have.value', url)
        MonacoEditor.assertRenderedText(TestCasesPage.viewExpansionEditor, 'draft-excluded')
        cy.get(TestCasesPage.includeDraftSwitch(oid)).should('not.be.checked')
        TestData.readMeasureId().then((measureId) =>
            TestData.requestWithAccessToken<Array<{ oid: string }>>({
                method: 'GET',
                url: `/api/measures/${measureId}/draft-value-set-overrides`
            }).its('body').should('be.empty')
        )
    })
})

describe('View value set expansion for a versioned QDM measure', { tags: '@ui' }, () => {
    let measureName: string
    let libraryName: string
    beforeEach('Create and version QDM measure', () => {
        const suffix = Date.now()
        measureName = `ViewExpansionQdm${suffix}`
        libraryName = `ViewExpansionQdmLib${suffix}`
        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI({
            ecqmTitle: measureName,
            cqlLibraryName: libraryName,
            measureCql: qdmExpansionCql(libraryName),
            measureScoring: 'Proportion',
            patientBasis: 'true'
        })
        MeasureGroupPage.CreateProportionMeasureGroupAPI(
            0, false, 'Initial Population', '', '', 'Numerator', '', 'Denominator'
        )
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        TestData.selectCurrentMeasureManifestExpansion().its('status').should('eq', 200)
        TestData.versionMeasure().its('status').should('eq', 200)
        OktaLogin.SessionLogin()
        MeasuresPage.searchForMeasureByName(measureName)
        MeasuresPage.actionCenter('edit', undefined, { preventScroll: true })
        TestCasesPage.openTestCasesTab(TestCasesPage.testCaseListTable)
        TestCasesPage.openExpansionSubTab()
        cy.get(TestCasesPage.draftOverridesTable).should('be.visible')
        return cy.get(TestCasesPage.viewExpansionButton(qdmOid)).should('be.visible')
    })

    afterEach('Delete versioned measure', () => {
        return Utilities.deleteVersionedMeasure(measureName, libraryName)
    })

    it('opens the read-only expansion with the URL derived from its QDM OID', () => {
        cy.intercept('PUT', '/api/terminology/value-sets/fhir', (request) => {
            if (request.body?.includeExpansion && request.body?.valueSetParams?.length === 1) {
                request.alias = 'qdmViewExpansion'
                request.reply({ statusCode: 200, body: [{ resourceType: 'ValueSet', id: 'qdm-expansion' }] })
            }
        })
        cy.get(TestCasesPage.viewExpansionButton(qdmOid)).click()
        cy.wait('@qdmViewExpansion').its('request.body.valueSetParams.0.oid').should('eq', qdmOid)
        cy.get(TestCasesPage.viewExpansionModal).should('be.visible')
        cy.get(TestCasesPage.viewExpansionUrl)
            .should('have.value', `http://cts.nlm.nih.gov/fhir/ValueSet/${qdmOid}`)
            .and('have.attr', 'readonly')
        MonacoEditor.assertRenderedText(TestCasesPage.viewExpansionEditor, 'qdm-expansion')
    })
})
