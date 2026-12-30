// MAT-10653: draft value set override coverage.
import { CreateMeasurePage } from '../../../Shared/CreateMeasurePage'
import { EditMeasurePage } from '../../../Shared/EditMeasurePage'
import { LandingPage } from '../../../Shared/LandingPage'
import { MeasureCQL } from '../../../Shared/MeasureCQL'
import { MeasureGroupPage } from '../../../Shared/MeasureGroupPage'
import { MeasuresPage } from '../../../Shared/MeasuresPage'
import { OktaLogin } from '../../../Shared/OktaLogin'
import { TestCasesPage } from '../../../Shared/TestCasesPage'
import { TestData } from '../../../Shared/TestData'
import { Utilities } from '../../../Shared/Utilities'

const officeVisitOid = '2.16.840.1.113883.3.464.1003.101.12.1001'
const officeVisitUrl = `http://cts.nlm.nih.gov/fhir/ValueSet/${officeVisitOid}`
const staleOid = '2.16.840.1.113883.3.9999.1'
const qdmValueSetCql = (libraryName: string): string => `library ${libraryName} version '0.0.000'
using QDM version '5.6'
valueset "Emergency Department Visit": 'urn:oid:2.16.840.1.113883.3.117.1.7.1.292'
valueset "Encounter Inpatient": 'urn:oid:2.16.840.1.113883.3.666.5.307'
valueset "Ethnicity": 'urn:oid:2.16.840.1.114222.4.11.837'
valueset "Observation Services": 'urn:oid:2.16.840.1.113762.1.4.1111.143'
valueset "ONC Administrative Sex": 'urn:oid:2.16.840.1.113762.1.4.1'
valueset "Payer": 'urn:oid:2.16.840.1.114222.4.11.3591'
valueset "Race": 'urn:oid:2.16.840.1.114222.4.11.836'
valueset "Active Bleeding or Bleeding Diathesis (Excluding Menses)": 'urn:oid:2.16.840.1.113883.3.3157.4036'
valueset "birth date": 'urn:oid:2.16.840.1.113883.3.560.100.4'
valueset "ED": 'urn:oid:2.16.840.1.113883.3.464.1003.101.12.1085'
valueset "Endotracheal Intubation": 'urn:oid:2.16.840.1.113762.1.4.1045.69'
valueset "Fibrinolytic Therapy": 'urn:oid:2.16.840.1.113883.3.3157.4020'
valueset "Chlamydia Screening": 'urn:oid:2.16.840.1.113883.3.464.1003.110.12.1052'
valueset "Falls Screening": 'urn:oid:2.16.840.1.113883.3.464.1003.118.12.1028'
valueset "CMS Sex": 'urn:oid:2.16.840.1.113762.1.4.1021.121'
parameter "Measurement Period" Interval<DateTime>
context Patient
define "SDE Ethnicity":
  ["Patient Characteristic Ethnicity": "Ethnicity"]
define "SDE Payer":
  ["Patient Characteristic Payer": "Payer"]
define "SDE Race":
  ["Patient Characteristic Race": "Race"]
define "SDE Sex":
  ["Patient Characteristic Sex": "ONC Administrative Sex"]
define "Initial Population":
  exists ( ["Encounter, Performed": "Emergency Department Visit"] )
define "Denominator":
  "Initial Population"
define "Numerator":
  "Initial Population"`

const openExpansion = (): Cypress.Chainable<JQuery<HTMLElement>> => {
    TestCasesPage.openTestCasesTab(TestCasesPage.testCaseListTable)
    return TestCasesPage.openExpansionSubTab()
}

const selectManifest = (): void => {
    cy.get(TestCasesPage.qdmExpansionRadioOptionGroup).find('[type="radio"]').last().check()
    cy.get(TestCasesPage.qdmManifestSelectDropDownBox).should('be.visible').click()
    cy.get(TestCasesPage.qdmMantifestMayFailTestOption).should('be.visible').click()
    cy.get(TestCasesPage.draftOverridesTable).should('be.visible')
}

const changeOverridePage = (direction: 'next' | 'previous'): void => {
    const icon = direction === 'next' ? TestCasesPage.paginationNextButton : TestCasesPage.paginationPreviousButton
    cy.get('#draft-value-set-overrides')
        .find(icon)
        .closest('button')
        .should('be.enabled')
        .then(($button) => {
            $button[0].click()
        })
}

const readOverrides = (): Cypress.Chainable<Cypress.Response<Array<{ oid: string; url: string }>>> =>
    TestData.readMeasureId().then((measureId) =>
        TestData.requestWithAccessToken<Array<{ oid: string; url: string }>>({
            method: 'GET',
            url: `/api/measures/${measureId}/draft-value-set-overrides`
        })
    )

describe('Draft QI-Core measure value set overrides', { tags: '@ui' }, () => {
    let measureName: string
    let libraryName: string

    beforeEach('Create measure and open Expansion', () => {
        const suffix = Date.now()
        measureName = `DraftOverrideFhir${suffix}`
        libraryName = `DraftOverrideFhirLib${suffix}`
        CreateMeasurePage.CreateQICoreMeasureAPI(measureName, libraryName, MeasureCQL.stndBasicQICoreCQL)
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        OktaLogin.SessionLogin()
        MeasuresPage.searchForMeasureByName(measureName)
        MeasuresPage.actionCenter('edit')
        openExpansion()
        return cy.get(TestCasesPage.qdmExpansionRadioOptionGroup).should('be.visible')
    })

    afterEach('Delete measure', () => {
        return Utilities.deleteMeasure(measureName, libraryName)
    })

    it('shows the override table and CQL value sets after a manifest is selected', () => {
        cy.get(TestCasesPage.draftOverridesTable).should('not.exist')
        cy.get(TestCasesPage.qdmExpansionRadioOptionGroup).find('[type="radio"]').last().check()
        cy.get(TestCasesPage.draftOverridesTable).should('not.exist')
        cy.get(TestCasesPage.qdmManifestSelectDropDownBox).click()
        cy.get(TestCasesPage.qdmMantifestMayFailTestOption).click()

        cy.get(TestCasesPage.draftOverridesTable).within(() => {
            cy.contains('th', 'Valueset Name').should('be.visible')
            cy.contains('th', 'OID/URL').should('be.visible')
            cy.contains('th', 'Include Draft').should('be.visible')
        })
        cy.get(TestCasesPage.draftOverridesTableBody).find('tr').should('have.length', 5)
        cy.get(TestCasesPage.draftOverrideRow(officeVisitOid)).within(() => {
            cy.contains('Office Visit').should('be.visible')
            cy.contains(officeVisitUrl).should('be.visible')
        })
    })

    it('defaults Include Draft to Off when no override exists', () => {
        selectManifest()
        cy.get(TestCasesPage.includeDraftSwitch(officeVisitOid)).should('not.be.checked')
    })

    it('loads an existing override with Include Draft On', () => {
        TestData.readMeasureId().then((measureId) =>
            TestData.requestWithAccessToken({
                method: 'PUT',
                url: `/api/measures/${measureId}/draft-value-set-overrides`,
                body: [{ oid: officeVisitOid, url: officeVisitUrl, name: 'Office Visit' }]
            })
                .its('status')
                .should('eq', 200)
        )
        selectManifest()
        cy.get(TestCasesPage.includeDraftSwitch(officeVisitOid)).should('be.checked')
    })

    it('saves a newly enabled override and reloads it as On', () => {
        selectManifest()
        cy.get(TestCasesPage.includeDraftSwitch(officeVisitOid)).should('not.be.checked')
        cy.get(TestCasesPage.includeDraftControl(officeVisitOid)).click()
        cy.get(TestCasesPage.qdmManifestSaveBtn).should('be.enabled').click()
        cy.get(TestCasesPage.qdmManifestSuccess).should('contain.text', 'Expansion details Updated Successfully')
        readOverrides()
            .its('body')
            .should((overrides) => {
                expect(overrides.map((override) => override.oid)).to.include(officeVisitOid)
            })

        cy.reload()
        openExpansion()
        cy.get(TestCasesPage.includeDraftSwitch(officeVisitOid)).should('be.checked')
    })

    it('removes a saved override and reloads Include Draft as Off', () => {
        TestData.readMeasureId().then((measureId) =>
            TestData.requestWithAccessToken({
                method: 'PUT',
                url: `/api/measures/${measureId}/draft-value-set-overrides`,
                body: [{ oid: officeVisitOid, url: officeVisitUrl, name: 'Office Visit' }]
            })
                .its('status')
                .should('eq', 200)
        )
        selectManifest()
        cy.get(TestCasesPage.includeDraftSwitch(officeVisitOid)).should('be.checked')
        cy.get(TestCasesPage.includeDraftControl(officeVisitOid)).click()
        cy.get(TestCasesPage.qdmManifestSaveBtn).should('be.enabled').click()
        cy.get(TestCasesPage.qdmManifestSuccess).should('contain.text', 'Expansion details Updated Successfully')
        readOverrides()
            .its('body')
            .should((overrides) => {
                expect(overrides.map((override) => override.oid)).not.to.include(officeVisitOid)
            })
        cy.reload()
        openExpansion()
        cy.get(TestCasesPage.includeDraftSwitch(officeVisitOid)).should('not.be.checked')
    })

    it('shows an existing override no longer referenced in measure CQL', () => {
        TestData.readMeasureId().then((measureId) =>
            TestData.requestWithAccessToken({
                method: 'PUT',
                url: `/api/measures/${measureId}/draft-value-set-overrides`,
                body: [{ oid: staleOid, url: null, name: 'Old Value Set' }]
            })
                .its('status')
                .should('eq', 200)
        )
        selectManifest()
        cy.get(TestCasesPage.draftOverrideRow(staleOid)).within(() => {
            cy.contains('Old Value Set').should('be.visible')
            cy.contains('No longer used in measure CQL').should('be.visible')
            cy.get(TestCasesPage.includeDraftSwitch(staleOid)).should('be.checked')
            cy.get(`[data-testid="value-set-not-in-cql-icon-${staleOid}"]`).should('be.visible')
        })
    })

    it('explains a stale override in its warning tooltip', () => {
        TestData.readMeasureId().then((measureId) =>
            TestData.requestWithAccessToken({
                method: 'PUT',
                url: `/api/measures/${measureId}/draft-value-set-overrides`,
                body: [{ oid: staleOid, url: null, name: 'Old Value Set' }]
            })
                .its('status')
                .should('eq', 200)
        )
        selectManifest()
        cy.get(`[data-testid="value-set-not-in-cql-icon-${staleOid}"]`).trigger('mouseover')
        cy.contains(
            'Valueset no longer used in measure CQL. This valueset is no longer referenced in the measure CQL. The draft override does not affect the measure and can be removed.'
        ).should('be.visible')
    })

    it('hides the table for Latest while preserving saved overrides', () => {
        TestData.readMeasureId().then((measureId) =>
            TestData.requestWithAccessToken({
                method: 'PUT',
                url: `/api/measures/${measureId}/draft-value-set-overrides`,
                body: [{ oid: staleOid, url: null, name: 'Old Value Set' }]
            })
                .its('status')
                .should('eq', 200)
        )
        selectManifest()
        cy.get(TestCasesPage.qdmExpansionRadioOptionGroup).find('[type="radio"]').first().check()
        cy.get(TestCasesPage.draftOverridesTable).should('not.exist')
        readOverrides()
            .its('body')
            .should((overrides) => {
                expect(overrides.map((override) => override.oid)).to.include(staleOid)
            })
    })
})

describe('Versioned QDM measure value set overrides', { tags: '@ui' }, () => {
    let measureName: string
    let libraryName: string

    beforeEach('Create and version QDM measure', () => {
        const suffix = Date.now()
        measureName = `DraftOverrideQdm${suffix}`
        libraryName = `DraftOverrideQdmLib${suffix}`
        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI({
            ecqmTitle: measureName,
            cqlLibraryName: libraryName,
            measureCql: qdmValueSetCql(libraryName),
            measureScoring: 'Proportion',
            patientBasis: 'true'
        })
        MeasureGroupPage.CreateProportionMeasureGroupAPI(
            0,
            false,
            'Initial Population',
            '',
            '',
            'Numerator',
            '',
            'Denominator'
        )
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        TestData.selectCurrentMeasureManifestExpansion().its('status').should('eq', 200)
        TestData.versionMeasure().its('status').should('eq', 200)
        OktaLogin.SessionLogin()
        MeasuresPage.searchForMeasureByName(measureName)
        MeasuresPage.actionCenter('edit', undefined, { preventScroll: true })
        return cy.get(EditMeasurePage.testCasesTab).should('be.visible')
    })

    afterEach('Delete versioned measure', () => {
        return Utilities.deleteVersionedMeasure(measureName, libraryName)
    })

    it('shows QDM OIDs in the override table', () => {
        openExpansion()
        cy.get(TestCasesPage.draftOverridesTable).should('be.visible')
        cy.get(TestCasesPage.draftOverrideRow('2.16.840.1.113883.3.117.1.7.1.292')).should('exist')
        cy.get('[data-testid="value-set-identifier-2.16.840.1.113883.3.117.1.7.1.292"]').should(
            'have.text',
            '2.16.840.1.113883.3.117.1.7.1.292'
        )
    })

    it('defaults to ten rows and offers 25 and 50 rows per page', () => {
        openExpansion()
        cy.get(TestCasesPage.draftOverridesTable).should('be.visible')
        cy.get(TestCasesPage.draftOverridesTableBody).find('tr').should('have.length', 10)
        changeOverridePage('next')
        cy.get(TestCasesPage.draftOverridesTableBody).find('tr').should('have.length.greaterThan', 0)
        changeOverridePage('previous')
        cy.get(TestCasesPage.draftOverridesTableBody).find('tr').should('have.length', 10)
        cy.get('#draft-value-set-overrides')
            .find(TestCasesPage.paginationLimitSelect)
            .should('contain.text', '10')
            .click()
        cy.get(TestCasesPage.paginationLimitEquals25).click()
        cy.get(TestCasesPage.draftOverridesTableBody).find('tr').should('have.length', 15)
        cy.get('#draft-value-set-overrides').find(TestCasesPage.paginationLimitSelect).click()
        cy.get('[data-value="50"]').click()
        cy.get(TestCasesPage.draftOverridesTableBody).find('tr').should('have.length', 15)
    })

    it('retains unsaved selections across pages and saves them together', () => {
        openExpansion()
        cy.get(TestCasesPage.draftOverridesTable).should('be.visible')
        cy.get(TestCasesPage.includeDraftControl('2.16.840.1.113883.3.117.1.7.1.292')).click()
        cy.get(TestCasesPage.includeDraftSwitch('2.16.840.1.113883.3.117.1.7.1.292')).should('be.checked')
        changeOverridePage('next')
        cy.get(TestCasesPage.draftOverridesTableBody).find('tr').should('have.length', 5)
        changeOverridePage('previous')
        cy.get(TestCasesPage.includeDraftSwitch('2.16.840.1.113883.3.117.1.7.1.292')).should('be.checked')
        changeOverridePage('next')
        cy.get(TestCasesPage.draftOverridesTableBody)
            .find('tr')
            .first()
            .find('[data-testid^="include-draft-"]')
            .first()
            .click()
        cy.get(TestCasesPage.draftOverridesTableBody).find('tr').should('have.length', 5)
        changeOverridePage('previous')
        cy.get(TestCasesPage.includeDraftSwitch('2.16.840.1.113883.3.117.1.7.1.292')).should('be.checked')
        cy.get(TestCasesPage.qdmManifestSaveBtn).should('be.enabled').click()
        cy.get(TestCasesPage.qdmManifestSuccess).should('contain.text', 'Expansion details Updated Successfully')
        readOverrides().its('body').should('have.length', 2)
    })

    it('sorts each sortable column ascending and descending', () => {
        openExpansion()
        cy.get(TestCasesPage.draftOverridesTable).should('be.visible')
        for (const column of ['name', 'displayIdentifier', 'includeDraft']) {
            cy.get(TestCasesPage.draftOverridesTable).find(`[data-testid="sort-by-${column}"]`).click()
            cy.get(TestCasesPage.draftOverridesTable)
                .find(`[data-testid="sort-by-${column}"]`)
                .parent()
                .should('have.attr', 'aria-sort', 'ascending')
            cy.get(TestCasesPage.draftOverridesTable).find(`[data-testid="sort-by-${column}"]`).click()
            cy.get(TestCasesPage.draftOverridesTable)
                .find(`[data-testid="sort-by-${column}"]`)
                .parent()
                .should('have.attr', 'aria-sort', 'descending')
        }
    })
})

describe('Value set override availability for draft QDM and versioned QI-Core measures', { tags: '@ui' }, () => {
    for (const scenario of [
        { label: 'draft QDM', model: 'qdm', versioned: false },
        { label: 'versioned QI-Core', model: 'fhir', versioned: true, cql: MeasureCQL.stndBasicQICoreCQL }
    ] as const) {
        describe(scenario.label, () => {
            let measureName: string
            let libraryName: string

            beforeEach('Create measure', () => {
                const suffix = Date.now()
                measureName = `OverrideMatrix${suffix}`
                libraryName = `OverrideMatrixLib${suffix}`
                if (scenario.model === 'qdm') {
                    CreateMeasurePage.CreateQDMMeasureAPI(measureName, libraryName, qdmValueSetCql(libraryName))
                } else {
                    CreateMeasurePage.CreateQICoreMeasureAPI(measureName, libraryName, scenario.cql)
                }
                if (scenario.versioned) {
                    MeasureGroupPage.CreateProportionMeasureGroupAPI(
                        0,
                        false,
                        'Initial Population',
                        '',
                        '',
                        'Initial Population',
                        '',
                        'Initial Population'
                    )
                }
                TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
                if (scenario.versioned) {
                    TestData.selectCurrentMeasureManifestExpansion().its('status').should('eq', 200)
                    TestData.versionMeasure().its('status').should('eq', 200)
                }
                OktaLogin.SessionLogin()
                MeasuresPage.searchForMeasureByName(measureName)
                MeasuresPage.actionCenter('edit', undefined, { preventScroll: true })
                openExpansion()
                return cy.get(TestCasesPage.qdmExpansionRadioOptionGroup).should('be.visible')
            })

            afterEach('Delete measure', () => {
                return scenario.versioned
                    ? Utilities.deleteVersionedMeasure(measureName, libraryName)
                    : Utilities.deleteMeasure(measureName, libraryName)
            })

            it('displays the manifest override table', () => {
                if (scenario.versioned) {
                    cy.get(TestCasesPage.draftOverridesTable).should('be.visible')
                } else {
                    selectManifest()
                }
                cy.get(TestCasesPage.draftOverridesTableBody).find('tr').should('have.length.greaterThan', 0)
                cy.get(TestCasesPage.draftOverridesTable).find('th').should('contain.text', 'Include Draft')
            })
        })
    }
})

describe('Read-only value set overrides for a non-owner', { tags: '@ui' }, () => {
    let measureName: string
    let libraryName: string

    beforeEach('Create a measure with a selected manifest', () => {
        const suffix = Date.now()
        measureName = `ReadOnlyOverride${suffix}`
        libraryName = `ReadOnlyOverrideLib${suffix}`
        CreateMeasurePage.CreateQICoreMeasureAPI(measureName, libraryName, MeasureCQL.stndBasicQICoreCQL)
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        OktaLogin.Login()
        MeasuresPage.searchForMeasureByName(measureName)
        MeasuresPage.actionCenter('edit')
        openExpansion()
        selectManifest()
        cy.get(TestCasesPage.qdmManifestSaveBtn).should('be.enabled').click()
        cy.get(TestCasesPage.qdmManifestSuccess).should('contain.text', 'Expansion details Updated Successfully')
        TestData.requestMeasureLock('DELETE').its('status').should('eq', 200)
        return OktaLogin.AltLogin()
    })

    afterEach('Delete measure', () => {
        return Utilities.deleteMeasure(measureName, libraryName)
    })

    it('displays the override table without editable toggles for a non-owner', () => {
        cy.get(LandingPage.allMeasuresTab).should('be.visible').click()
        MeasuresPage.searchForMeasureByName(measureName)
        MeasuresPage.assertMeasureSearchRowContains(0, measureName)
        MeasuresPage.actionCenter('edit')
        TestCasesPage.openTestCasesTab(TestCasesPage.testCaseListTable)
        TestCasesPage.openExpansionSubTab(TestCasesPage.draftOverridesTable)
        cy.get(TestCasesPage.draftOverridesTable).should('be.visible')
        cy.get(TestCasesPage.includeDraftSwitch(officeVisitOid)).should('be.disabled')
        cy.get(TestCasesPage.qdmManifestSaveBtn).should('be.disabled')
    })
})
