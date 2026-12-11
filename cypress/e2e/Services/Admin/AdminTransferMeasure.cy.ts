import { CreateMeasurePage, SupportedModels } from "../../../Shared/CreateMeasurePage"
import { OktaLogin } from "../../../Shared/OktaLogin"
import { TestData } from "../../../Shared/TestData"
import { MadieObject, Utilities } from "../../../Shared/Utilities"

const coreMeasureName = 'AdminTransferMeasure'
const coreLibName = 'AdminTransferMeasureLib'
const now = Date.now()

describe('Transfer ownership of measure via Admin API', { tags: '@service' }, () => {

    before('Create many measures', () => {

        CreateMeasurePage.CreateMeasureAPI(coreMeasureName + now, coreLibName + now, SupportedModels.qiCore6)
        CreateMeasurePage.CreateMeasureAPI(coreMeasureName + 1 + now, coreLibName + 1 + now, SupportedModels.qiCore6, null, 1)
        CreateMeasurePage.CreateMeasureAPI(coreMeasureName + 2 + now, coreLibName + 2 + now, SupportedModels.qiCore6, null, 2)
        CreateMeasurePage.CreateMeasureAPI(coreMeasureName + 3 + now, coreLibName + 3 + now, SupportedModels.qiCore6, null, 3)

        return TestData.readMeasureId(3)
    })

    after('Clean up', () => {
        /*
            Our delete methods do not allow for having the measure transfering ownership.
            We can only delete this 1 since it stays with the original owner.
        */
        return Utilities.deleteMeasure()
    })

    it('Request sent with no measure data returns 400', () => {
        const altUserName = OktaLogin.getUser(true)
        OktaLogin.setupAdminSession()

        return TestData.requestWithAccessToken({
            failOnStatusCode: false,
            url: '/api/measures/transfer?retainShareAccess=false',
            headers: {
                harpid: altUserName
            },
            method: 'PUT',
            body: []
        }).then((response) => {
            expect(response.status).to.eql(400)
        })
    })

    // added for https://jira.cms.gov/browse/MAT-9627
    it('Admin transfer requires valid target user', () => {
        OktaLogin.setupAdminSession()

        return TestData.readMeasureId(3).then((measureId) => {
            return TestData.requestWithAccessToken<{ message: string }>({
                failOnStatusCode: false,
                url: '/api/measures/transfer?retainShareAccess=false',
                headers: {
                    harpid: 'notAnActualUser'
                },
                method: 'PUT',
                body: [measureId]
            }).then((response) => {
                expect(response.status).to.eql(400)
                expect(response.body.message).to.eql('The provided HARP ID is not associated with an active MADiE user.')
            })
        })
    })

    it('Successful admin transfer of 1 measure', () => {
        const altUserName = OktaLogin.getUser(true)
        OktaLogin.setupAdminSession()

        return TestData.readMeasureId(3).then((measureId) => {
            return TestData.requestWithAccessToken<string[]>({
                failOnStatusCode: false,
                url: '/api/measures/transfer?retainShareAccess=false',
                headers: {
                    harpid: altUserName
                },
                method: 'PUT',
                body: [measureId]
            }).then((response) => {
                expect(response.status).to.eql(200)
                expect(response.body).to.eql([measureId])
            })
        })
    })

    it('Partial success case - attempt to admin transfer 3 measures - 2 succeed, 1 fails due to lock', () => {
        const altUserName = OktaLogin.getUser(true)

        // As current owner, lock the first measure.
        Utilities.lockControl(MadieObject.Measure, true, false)

        OktaLogin.setupAdminSession()

        return TestData.readMeasureId().then((measureId) => {
            return TestData.readMeasureId(1).then((secondMeasureId) => {
                return TestData.readMeasureId(2).then((thirdMeasureId) => {
                    return TestData.requestWithAccessToken<string[]>({
                        failOnStatusCode: false,
                        url: '/api/measures/transfer?retainShareAccess=false',
                        headers: {
                            harpid: altUserName
                        },
                        method: 'PUT',
                        body: [measureId, secondMeasureId, thirdMeasureId]
                    }).then((response) => {
                        expect(response.status).to.eql(207)
                        // Report failure of only measureId, since it was locked.
                        expect(response.body).to.eql([measureId])
                    })
                })
            })
        })
    })
})
