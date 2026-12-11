import { QiCore6Cql } from "../../../Shared/FHIRMeasuresCQL"
import { OktaLogin } from "../../../Shared/OktaLogin"
import { CqlBuilderLookupResponse, TestData } from "../../../Shared/TestData"

const cql = QiCore6Cql.EpisodeWithStrat

describe('CQL Builder Lookups: QI Core', { tags: '@service' }, () => {

    beforeEach('Set Access Token', () => {

        OktaLogin.setupUserSession(false)
    })

    it('Verify QI Core CQL is parsed correctly', () => {

        TestData.requestWithAccessToken<CqlBuilderLookupResponse>({
            failOnStatusCode: false,
            url: '/api/fhir/cql-builder-lookups',
            method: 'PUT',
            headers: {
                'Content-Type': 'text/plain'
            },
            body: cql
        }).then((response) => {
            expect(response.status).to.eql(200)
            expect(response.body.parameters).to.have.lengthOf(1)
            expect(response.body.definitions).to.have.lengthOf(3)
            expect(response.body.functions).to.have.lengthOf(33)
            expect(response.body.fluentFunctions).to.have.lengthOf(1)
        })
    })
})
