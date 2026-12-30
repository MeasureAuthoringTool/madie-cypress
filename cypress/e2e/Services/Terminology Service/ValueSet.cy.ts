import { OktaLogin } from "../../../Shared/OktaLogin"
import { TestData } from "../../../Shared/TestData"

describe('Terminology Service: Value Set', { tags: '@service' }, () => {

    beforeEach('Set Access Token and tgt', () => {

        OktaLogin.setupUserSession(false)
        return cy.UMLSAPIKeyLogin()
    })

    it('GET valueSet: Successful retrieval of valueSet', () => {

        TestData.requestWithAccessToken<any>({
            url: '/api/vsac/valueset',
            method: 'GET',
            qs: {
                oid: '2.16.840.1.113762.1.4.1'
            }
        }).then((response) => {
            expect(response.status).to.eql(200)
            expect(response.body.resourceType).to.eql('ValueSet')
            expect(response.body.title).to.eql('Administrative Sex MF')
        })
    })

    it('GET valueSet expansion: retrieves units of time for the requested version', () => {

        TestData.requestWithAccessToken<any>({
            url: '/api/terminology/value-set/expand',
            method: 'GET',
            qs: {
                url: 'http://hl7.org/fhir/ValueSet/units-of-time',
                version: '4.0.1'
            }
        }).then((response) => {
            expect(response.status).to.eql(200)
            expect(response.body.url).to.eql('http://hl7.org/fhir/ValueSet/units-of-time')
            expect(response.body.version).to.eql('4.0.1')
            expect(response.body.errorCode).to.be.null

            const expansion = JSON.parse(response.body.valueSetExpansion)
            expect(expansion.expansion.contains.map((concept) => concept.code)).to.include.members([
                's',
                'min',
                'h',
                'd',
                'wk',
                'mo',
                'a'
            ])
        })
    })

    for (const includeDraft of [false, true]) {
        it(`PUT FHIR value set expansion accepts includeDraft=${includeDraft}`, () => {
            TestData.requestWithAccessToken<Array<{ resourceType: string; url: string }>>({
                url: '/api/terminology/value-sets/fhir',
                method: 'PUT',
                body: {
                    profile: '',
                    activeOnly: 'false',
                    includeExpansion: true,
                    valueSetParams: [{
                        oid: '2.16.840.1.113883.3.464.1003.101.12.1001',
                        url: 'http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.113883.3.464.1003.101.12.1001',
                        includeDraft
                    }]
                }
            }).then((response) => {
                expect(response.status).to.eq(200)
                expect(response.body).to.have.length(1)
                expect(response.body[0].resourceType).to.eq('ValueSet')
            })
        })
    }

    it('GET valueSet: valueSet not found', () => {

        TestData.requestWithAccessToken<any>({
            failOnStatusCode: false,
            url: '/api/vsac/valueset',
            method: 'GET',
            qs: {
                oid: '2.16.840.1.11356762.1.4.1'
            }
        }).then((response) => {
            expect(response.status).to.eql(404)
            expect(response.statusText).to.eql('Not Found')
            expect(response.isOkStatusCode).to.eql(false)
        })
    })
})

describe('Terminology Service: Value Set: Authentication', { tags: '@service' }, () => {

    beforeEach('Set Access Token and tgt', () => {

        OktaLogin.setupUserSession(false)
        return cy.UMLSAPIKeyLogin()
    })

    it('GET valueSet: Bad Access Token', () => {

        TestData.withAccessToken((accessToken) => {
            return cy.request({
                failOnStatusCode: false,
                url: '/api/vsac/valueset',
                method: 'GET',
                headers: {
                    Authorization: 'Bearer ' + accessToken + 'test'
                },
                qs: {
                    oid: '2.16.840.1.11356762.1.4.1'
                }
            }).then((response) => {
                expect(response.status).to.eql(401)
                expect(response.statusText).to.eql('Unauthorized')
                expect(response.isOkStatusCode).to.eql(false)
                expect(response.headers["www-authenticate"]).contains('Bearer error=\"invalid_token\"')
            })
        })
    })
})
