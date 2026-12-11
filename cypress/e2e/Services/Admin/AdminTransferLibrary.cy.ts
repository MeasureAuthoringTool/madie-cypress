import { CQLLibraryPage } from "../../../Shared/CQLLibraryPage"
import { SupportedModels } from "../../../Shared/CreateMeasurePage"
import { OktaLogin } from "../../../Shared/OktaLogin"
import { TestData } from "../../../Shared/TestData"
import { MadieObject, Utilities } from "../../../Shared/Utilities"

const coreLibName = 'AdminTransferLibrary'
const now = Date.now()

describe('Transfer ownership of library via Admin API', { tags: '@service' }, () => {

    before('Create many libraries', () => {

        CQLLibraryPage.createLibraryAPI(coreLibName + now, SupportedModels.qiCore6, {})
        CQLLibraryPage.createLibraryAPI(coreLibName + 1 + now, SupportedModels.qiCore6, { libraryNumber: 1 })
        CQLLibraryPage.createLibraryAPI(coreLibName + 2 + now, SupportedModels.qiCore6, { libraryNumber: 2 })

        return TestData.readCqlLibraryId(2)
    })

    after('Clean up', () => {
        /*
            Our delete methods do not allow for having the library transfering ownership.
            We can only delete this 1 since it stays with the original owner.
        */
        return Utilities.deleteLibrary(coreLibName + now)
    })

    it('Request sent with no library data returns 400', () => {
        const currentUser = Cypress.expose('selectedUser')

        OktaLogin.setupAdminSession()

        return TestData.requestWithAccessToken({
            failOnStatusCode: false,
            url: '/api/cql-libraries/transfer=retainShareAcess=false',
            headers: {
                harpid: currentUser
            },
            method: 'PUT',
            body: []
        }).then((response) => {
            expect(response.status).to.eql(400)
        })
    })

    // added for https://jira.cms.gov/browse/MAT-9630
    it('Admin transfer requires valid user', () => {
        OktaLogin.setupAdminSession()

        return TestData.readCqlLibraryId(2).then((libraryId) => {
            return TestData.requestWithAccessToken<{ message: string }>({
                failOnStatusCode: false,
                url: '/api/cql-libraries/transfer?retainShareAcess=false',
                headers: {
                    harpid: 'notAnActualUser'
                },
                method: 'PUT',
                body: [libraryId]
            }).then((response) => {
                expect(response.status).to.eql(400)
                expect(response.body.message).to.eql('The provided HARP ID is not associated with an active MADiE user.')
            })
        })
    })

    it('Successful admin transfer of 1 Library', () => {
        const altUserName = OktaLogin.getUser(true)

        OktaLogin.setupAdminSession()

        return TestData.readCqlLibraryId(2).then((libraryId) => {
            return TestData.requestWithAccessToken<string[]>({
                failOnStatusCode: false,
                url: '/api/cql-libraries/transfer?retainShareAcess=false',
                headers: {
                    harpid: altUserName
                },
                method: 'PUT',
                body: [libraryId]
            }).then((response) => {
                expect(response.status).to.eql(200)
                expect(response.body).to.eql([libraryId])
            })
        })
    })

    it('Partial success case - attempt to admin transfer 2 libraries - 1 succeed, 1 fails due to lock', () => {
        const altUserName = OktaLogin.getUser(true)

        // As current owner, lock the first library.
        Utilities.lockControl(MadieObject.Library, true, false)

        OktaLogin.setupAdminSession()

        return TestData.readCqlLibraryId().then((libraryId) => {
            return TestData.readCqlLibraryId(1).then((secondLibraryId) => {
                return TestData.requestWithAccessToken<string[]>({
                    failOnStatusCode: false,
                    url: '/api/cql-libraries/transfer?retainShareAcess=false',
                    headers: {
                        harpid: altUserName
                    },
                    method: 'PUT',
                    body: [libraryId, secondLibraryId]
                }).then((response) => {
                    expect(response.status).to.eql(207)
                    // Report failure of only libraryId, since it was locked.
                    expect(response.body).to.eql([libraryId])
                })
            })
        })
    })
})
