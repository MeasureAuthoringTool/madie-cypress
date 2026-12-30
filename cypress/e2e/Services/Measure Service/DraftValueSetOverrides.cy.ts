// MAT-10653: draft value set override API coverage.
import { CreateMeasurePage } from '../../../Shared/CreateMeasurePage'
import { OktaLogin } from '../../../Shared/OktaLogin'
import { TestData } from '../../../Shared/TestData'
import { Utilities } from '../../../Shared/Utilities'

type DraftOverride = { oid: string; url: string | null; name: string }

const officeVisit: DraftOverride = {
    oid: '2.16.840.1.113883.3.464.1003.101.12.1001',
    url: 'http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.113883.3.464.1003.101.12.1001',
    name: 'Office Visit'
}
const wellnessVisit: DraftOverride = {
    oid: '2.16.840.1.113883.3.526.3.1240',
    url: 'http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.113883.3.526.3.1240',
    name: 'Annual Wellness Visit'
}

const requestOverrides = (
    method: 'GET' | 'PUT',
    body?: DraftOverride[]
): Cypress.Chainable<Cypress.Response<DraftOverride[]>> =>
    TestData.readMeasureId().then((measureId) =>
        TestData.requestWithAccessToken<DraftOverride[]>({
            method,
            url: `/api/measures/${measureId}/draft-value-set-overrides`,
            ...(body ? { body } : {})
        })
    )

describe('Measure Service: draft value set overrides', { tags: '@service' }, () => {
    let measureName: string
    let libraryName: string

    beforeEach('Create measure', () => {
        const suffix = Date.now()
        measureName = `OverrideService${suffix}`
        libraryName = `OverrideServiceLib${suffix}`
        OktaLogin.setupUserSession(false)
        CreateMeasurePage.CreateQICoreMeasureAPI(measureName, libraryName)
        return TestData.readMeasureId().should('exist')
    })

    afterEach('Delete measure', () => {
        return Utilities.deleteMeasure(measureName, libraryName)
    })

    it('returns an empty list when no overrides are saved', () => {
        requestOverrides('GET').then((response) => {
            expect(response.status).to.eq(200)
            expect(response.body).to.deep.eq([])
        })
    })

    it('persists multiple overrides and returns them on reload', () => {
        requestOverrides('PUT', [officeVisit, wellnessVisit]).then((response) => {
            expect(response.status).to.eq(200)
            expect(response.body.map((override) => override.oid)).to.have.members([officeVisit.oid, wellnessVisit.oid])
        })
        requestOverrides('GET').then((response) => {
            expect(response.status).to.eq(200)
            expect(response.body.map((override) => override.oid)).to.have.members([officeVisit.oid, wellnessVisit.oid])
        })
    })

    it('removes an override omitted from a replacement update', () => {
        requestOverrides('PUT', [officeVisit, wellnessVisit]).its('status').should('eq', 200)
        requestOverrides('PUT', [wellnessVisit]).its('status').should('eq', 200)
        requestOverrides('GET').then((response) => {
            expect(response.status).to.eq(200)
            expect(response.body.map((override) => override.oid)).to.deep.eq([wellnessVisit.oid])
        })
    })
})
