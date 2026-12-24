import { Environment } from "../../../Shared/Environment"
import { CQLLibraryPage } from "../../../Shared/CQLLibraryPage"
import { MadieObject, PermissionActions, Utilities } from "../../../Shared/Utilities"
import { OktaLogin } from "../../../Shared/OktaLogin"
import { TestData } from "../../../Shared/TestData"

let CQLLibraryName = 'LibrarySharing' + Date.now()
let newCQLLibraryName = ''
let CQLLibraryPublisher = 'SemanticBits'
let harpUserALT = ''
let harpUser = ''

const requestAdminLibrary = <T>(
    method: 'GET' | 'PUT',
    endpoint: (libraryId: string) => string,
    options: Partial<Cypress.RequestOptions> = {}
): Cypress.Chainable<Cypress.Response<T>> => {
    return TestData.readCqlLibraryId().then((libraryId) => {
        return TestData.requestWithAccessToken<T>({
            ...options,
            url: endpoint(libraryId),
            method
        })
    })
}

describe('CQL Library Sharing Service', { tags: '@service' }, () => {

    beforeEach('Create CQL Library', () => {

        harpUser = OktaLogin.setupUserSession(false)
        harpUserALT = OktaLogin.getUser(true)

        let randValue = (Math.floor((Math.random() * 1000) + 1))
        newCQLLibraryName = CQLLibraryName + randValue + randValue + 1

        CQLLibraryPage.createCQLLibraryAPI(newCQLLibraryName, CQLLibraryPublisher)
    })

    it('Successful CQL Library sharing', () => {

        Utilities.setSharePermissions(MadieObject.Library, PermissionActions.GRANT, harpUserALT)
    })

    it('Get details of CQL Library shared with', () => {
        OktaLogin.setupAdminSession()

        requestAdminLibrary<any>('GET', (id) => '/api/cql-libraries/admin/sharedWith?libraryids=' + id, {
            headers: { harpId: harpUser }
        }).then((response) => {
            return TestData.readCqlLibraryId().then((id) => {
                expect(response.status).to.eql(200)
                expect(response.body[0].libraryName).to.eql(newCQLLibraryName)
                expect(response.body[0].libraryId).to.eql(id)
                expect(response.body[0].libraryOwner).to.eql(harpUser)
                expect(response.body[0].sharedWith).to.eql(null)
            })
        })
    })
})

describe('CQL Library sharing Validations', { tags: '@service' }, () => {

    beforeEach('Create CQL Library', () => {

        harpUser = OktaLogin.getUser(false)
        harpUserALT = OktaLogin.getUser(true)

        let randValue = (Math.floor((Math.random() * 1000) + 1))
        newCQLLibraryName = CQLLibraryName + randValue + randValue + 5

        CQLLibraryPage.createCQLLibraryAPI(newCQLLibraryName, CQLLibraryPublisher)
    })

    it('Verify error when non-admin attempts to share', () => {
        requestAdminLibrary<any>('PUT', (id) => '/api/cql-libraries/admin/' + id + '/acls', {
                    failOnStatusCode: false,
                    headers: {
                        'api-key': '1233'
                    },
                    method: 'PUT',
                    body: {
                        "acls": [
                            {
                                "userId": harpUserALT,
                                "roles": [
                                    "SHARED_WITH"
                                ]
                            }
                        ],
                        "action": "GRANT"
                    }
                }).then((response) => {
                    expect(response.status).to.eql(403)
        })
    })

    it('Verify error message when the CQL Library does not exist in MADiE', () => {
        OktaLogin.setupAdminSession()
        requestAdminLibrary<any>('PUT', (id) => '/api/cql-libraries/admin/' + id + 5 + 'z' + '/acls', {
            failOnStatusCode: false,
            body: {
                        "acls": [
                            {
                                "userId": harpUserALT,
                                "roles": [
                                    "SHARED_WITH"
                                ]
                            }
                        ],
                        "action": "GRANT"
            }
        }).then((response) => {
            return TestData.readCqlLibraryId().then((id) => {
                expect(response.status).to.eql(404)
                expect(response.body.message).to.eql('Library does not exist: ' + id + 5 + 'z')
            })
        })
    })

    it('Verify error Message when Non Measure owner tried to get details of CQL Library Shared with', () => {
        OktaLogin.setupAdminSession()
        requestAdminLibrary<any>('GET', (id) => '/api/cql-libraries/admin/sharedWith?libraryids=' + id, {
            failOnStatusCode: false,
            headers: { harpId: harpUserALT }
        }).then((response) => {
            return TestData.readCqlLibraryId().then((id) => {
                    expect(response.status).to.eql(409)
                    expect(response.body.message).to.eql('Response could not be completed because the HARP id of ' + harpUserALT + ' passed in does not match the owner of the library with the library id of ' + id + '. The owner of the library is ' + harpUser)
            })
        })
    })
})
