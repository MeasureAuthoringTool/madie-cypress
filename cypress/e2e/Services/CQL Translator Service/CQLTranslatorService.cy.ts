import { OktaLogin } from "../../../Shared/OktaLogin"
import { MeasureCQL } from "../../../Shared/MeasureCQL"
import { CqlTranslationResponse, TestData } from "../../../Shared/TestData"

describe('CQL Translation Service', { tags: '@service' }, () => {

    beforeEach('Set Access Token', () => {

        OktaLogin.setupUserSession(false)
    })

    it('Successful 200', () => {

        TestData.requestWithAccessToken<CqlTranslationResponse>({
            url: '/api/fhir/cql/translator/cql?showWarnings=false&annotations=true&locators=true&disable-list-demotion=true&' +
                'disable-list-promotion=true&disable-method-invocation=true&validate-units=true',
            method: 'PUT',
            headers: {
                'Content-Type': 'text/plain',
                'Accept': 'application/json, text/plain, */*'
            },
            body: MeasureCQL.SBTESTCMS347_CQL
        }).then((response) => {
            expect(response.status).to.eql(200)
            expect(response.body.json).to.exist
            expect(response.body.xml).to.exist
        })
    })
})



