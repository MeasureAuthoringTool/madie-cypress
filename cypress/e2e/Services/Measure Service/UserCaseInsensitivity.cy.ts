import { Utilities } from "../../../Shared/Utilities"
import { OktaLogin } from "../../../Shared/OktaLogin"
import { MeasureBody, TestData } from "../../../Shared/TestData"

let harpUser = ''
const measureName = 'UserCaseInsensitivity' + Date.now()
const CQLLibraryName = 'UserCaseInsensitivityLib' + Date.now()
const model = 'QI-Core v4.1.1'
const now = require('dayjs')
const mpStartDate = now().subtract('1', 'year').format('YYYY-MM-DD')
const mpEndDate = now().format('YYYY-MM-DD')
const eCQMTitle = 'eCQMTitle'

describe('Measure Service: Create Measure', { tags: '@service' }, () => {
    beforeEach('Set Access Token', () => {

        harpUser = OktaLogin.setupUserSession(false)
    })
    afterEach('Clean up', () => {
        return Utilities.deleteMeasure()
    })

    it('Create New Measure, with user name typed in regular case', () => {
        TestData.requestMeasure<MeasureBody>({
            measureName,
            cqlLibraryName: CQLLibraryName,
            model,
            ecqmTitle: eCQMTitle,
            measurementPeriodStart: mpStartDate,
            measurementPeriodEnd: mpEndDate
        }).then((response) => {
            expect(response.status).to.eql(201)
            expect(response.body.createdBy).to.eql(harpUser)
            TestData.writeMeasureContext(response.body)
        })

        // Log in as the same user with a differently cased username and confirm ownership remains unchanged.
        cy.clearCookies()
        cy.clearLocalStorage()
        cy.setAccessTokenCookieCAMELCASE()
        TestData.readMeasureId().then((id) => {
            return TestData.requestWithAccessToken<MeasureBody>({
                url: '/api/measures/' + id,
                method: 'GET'
            }).then((response) => {
                expect(response.status).to.eql(200)
                expect(response.body.active).to.eql(true)
                expect(response.body.createdBy).to.eql(harpUser)
            })
        })
    })
})
