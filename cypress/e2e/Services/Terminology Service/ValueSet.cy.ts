import { OktaLogin } from "../../../Shared/OktaLogin"

describe('Terminology Service: Value Set', () => {

    beforeEach('Set Access Token and tgt', () => {

        OktaLogin.setupUserSession(false)
        cy.UMLSAPIKeyLogin()
    })

    it('GET valueSet: Successful retrieval of valueSet', () => {

        cy.getCookie('accessToken').then((accessToken) => {
            cy.request({
                url: '/api/vsac/valueset',
                method: 'GET',
                headers: {
                    Authorization: 'Bearer ' + accessToken?.value
                },
                qs: {
                    oid: '2.16.840.1.113762.1.4.1'
                }
            }).then((response) => {
                expect(response.status).to.eql(200)
                expect(response.body.resourceType).to.eql('ValueSet')
                expect(response.body.title).to.eql('Administrative Sex MF')
            })
        })
    })

    it('GET valueSet expansion: retrieves units of time for the requested version', () => {

        cy.getCookie('accessToken').then((accessToken) => {
            cy.request({
                url: '/api/terminology/value-set/expand',
                method: 'GET',
                headers: {
                    Authorization: 'Bearer ' + accessToken?.value
                },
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
    })

    it('GET valueSet: valueSet not found', () => {

        cy.getCookie('accessToken').then((accessToken) => {
            cy.request({
                failOnStatusCode: false,
                url: '/api/vsac/valueset',
                method: 'GET',
                headers: {
                    Authorization: 'Bearer ' + accessToken?.value
                },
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
})

describe('Terminology Service: Value Set: Authentication', () => {

    beforeEach('Set Access Token and tgt', () => {

        OktaLogin.setupUserSession(false)
        cy.UMLSAPIKeyLogin()
    })

    it('GET valueSet: Bad Access Token', () => {

        cy.getCookie('accessToken').then((accessToken) => {
            cy.request({
                failOnStatusCode: false,
                url: '/api/vsac/valueset',
                method: 'GET',
                headers: {
                    Authorization: 'Bearer ' + accessToken?.value + 'test'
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



