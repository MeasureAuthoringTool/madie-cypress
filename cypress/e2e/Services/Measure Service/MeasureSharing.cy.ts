import { MeasureCQL } from "../../../Shared/MeasureCQL"
import { CreateMeasurePage } from "../../../Shared/CreateMeasurePage"
import { Utilities } from "../../../Shared/Utilities"
import { OktaLogin } from "../../../Shared/OktaLogin";
import { TestData } from '../../../Shared/TestData'

const measureName = 'ServiceMeasureSharing' + Date.now()
const cqlLibraryName = 'ServiceMeasureSharingLib' + Date.now()
const measureCQL = MeasureCQL.SBTEST_CQL
let harpUserALT = ''
let harpUser = ''

describe('Measure Sharing Service', { tags: '@service' }, () => {

    beforeEach('Create Measure and Set Access Token', () => {

        harpUser = OktaLogin.getUser(false)
        harpUserALT = OktaLogin.getUser(true)

        CreateMeasurePage.CreateQICoreMeasureAPI(measureName, cqlLibraryName, measureCQL)
        return TestData.readMeasureId()
    })

    afterEach('Clean up', () => {

        return Utilities.deleteMeasure()
    })

    it('Successful Measure sharing as admin', () => {
        OktaLogin.setupAdminSession()
        return TestData.readMeasureId().then((measureId) => {
            return TestData.requestWithAccessToken<any>({
                failOnStatusCode: false,
                url: '/api/measures/shared',
                method: 'PUT',
                body: { [measureId]: [harpUserALT] }
            }).then((response) => {
                    expect(response.status, `measure sharing response: ${JSON.stringify(response.body)}`).to.eql(200)
                    expect(response.body[measureId][0].userId).to.eql(harpUserALT)
                    expect(response.body[measureId][0].roles[0]).to.eql('SHARED_WITH')
            })
        })
    })

    it('Verify error when non-admin attempts to share', () => {
        return TestData.readMeasureId().then((id) => {
            return TestData.requestWithAccessToken({
                failOnStatusCode: false,
                url: '/api/admin/measures/' + id + '/acls',
                method: 'PUT',
                body: {
                    acls: [{ userId: harpUserALT, roles: ['SHARED_WITH'] }],
                    action: 'GRANT'
                }
            }).then((response) => {
                    expect(response.status).to.eql(403)
            })
        })
    })

    it('Verify error message when the Measure does not exist in MADiE', () => {
        OktaLogin.setupAdminSession()
        return TestData.readMeasureId().then((id) => {
            return TestData.requestWithAccessToken({
                failOnStatusCode: false,
                url: '/api/admin/measures/' + id + 5 + '/acls',
                method: 'PUT',
                body: {
                    acls: [{ userId: harpUserALT, roles: ['SHARED_WITH'] }],
                    action: 'GRANT'
                }
            }).then((response) => {
                    expect(response.status).to.eql(404)
            })
        })
    })

    it('Get details of Measure shared with', () => {
        OktaLogin.setupAdminSession()
        return TestData.readMeasureId().then((id) => {
            return TestData.requestWithAccessToken<any>({
                url: '/api/admin/measures/sharedWith?measureids=' + id,
                method: 'GET',
                headers: { harpId: harpUser }
            }).then((response) => {
                    expect(response.status).to.eql(200)
                    expect(response.body[0].measureName).to.eql(measureName)
                    expect(response.body[0].measureId).to.eql(id)
                    expect(response.body[0].measureOwner).to.eql(harpUser)
                    expect(response.body[0].sharedWith).to.eql(null)
            })
        })
    })

    it('Verify error Message when Non Measure owner tried to get details of Measure Shared with', () => {
        return TestData.readMeasureId().then((id) => {
            return TestData.requestWithAccessToken<string>({
                failOnStatusCode: false,
                url: '/api/admin/measures/sharedWith?measureids=' + id,
                method: 'GET',
                headers: { harpId: harpUserALT }
            }).then((response) => {
                    expect(response.status).to.eql(403)
                    expect(response.body).to.eql('Forbidden: Invalid user role')
            })
        })
    })
})
