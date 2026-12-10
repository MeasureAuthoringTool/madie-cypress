import { CQLLibraryPage } from "../../../Shared/CQLLibraryPage"
import { MeasureCQL } from "../../../Shared/MeasureCQL"
import { OktaLogin } from "../../../Shared/OktaLogin"
import { TestData } from "../../../Shared/TestData"

let CQLLibraryName = 'TestCqlLibrary' + Date.now()
let CQLLibraryPublisher = 'SemanticBits'
let libraryCQL = MeasureCQL.ICFCleanTestQICore
let harpUser = ''

const deleteAllCqlLibraryVersions = (
    libraryName: string,
    harpId: string
): Cypress.Chainable<Cypress.Response<string | { message: string }>> => {
    return TestData.requestWithAccessToken<string | { message: string }>({
        failOnStatusCode: false,
        url: '/api/cql-libraries/admin/' + libraryName + '/delete-all-versions',
        method: 'DELETE',
        headers: {
            harpId
        }
    })
}

describe('Verify Library usage and Delete Library', () => {

    before('Create CQL Library', () => {

        CQLLibraryPage.createCQLLibraryAPI(CQLLibraryName, CQLLibraryPublisher, false, false, libraryCQL)
    })

    beforeEach('Set Access token', () => {

        harpUser = OktaLogin.setupUserSession(false)
    })

    // last test deletes as part of its process, no need for after()

    it('Verify Library usage within other CQL Library', () => {

        TestData.requestWithAccessToken({
            url: '/api/cql-libraries/usage?libraryName=MATGlobalCommonFunctionsQDM',
            method: 'GET'
        }).then((response) => {
            console.log(response)
            expect(response.status).to.eql(200)

            type responseObject = {
                name: string,
                owner: string,
                version: object
            }
            let libraryPresent = false

            const responses = response.body as Array<responseObject>
            responses.forEach(library => {
                if(  library.name == 'PBDPalliativeCareQDM' ) {
                    libraryPresent = true
                }
            })
            expect(libraryPresent).to.be.true
        })
    })

    it('Verify Library usage within the Measure', () => {

        TestData.requestWithAccessToken({
            url: '/api/measures/library/usage?libraryName=AlaraCommonFunctions',
            method: 'GET'
        }).then((response) => {
            expect(response.status).to.eql(200)
            expect(response.body[0].name).to.include('Excessive Radiation Dose or Inadequate Image Quality for Diagnostic Computed Tomography in Adults')
        })
    })

    it('Verify Library can not be deleted if used within another Library or Measure', () => {

        OktaLogin.setupAdminSession()
        deleteAllCqlLibraryVersions('FHIRHelpers', harpUser).then((response) => {
            expect(response.status).to.eql(409)
            expect(response.body).to.have.property('message', 'Library is being used actively, hence can not be deleted.')
        })
    })

    it('Verify Library can be deleted if not used within another Library or Measure', () => {

        OktaLogin.setupAdminSession()
        deleteAllCqlLibraryVersions(CQLLibraryName, harpUser).then((response) => {
            expect(response.status).to.eql(200)
            expect(response.body).to.eql('The library and all its associated versions have been removed successfully.')
        })
    })
})
