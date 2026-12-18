import { OktaLogin } from "../../Shared/OktaLogin"
import { TestData } from "../../Shared/TestData"

describe('User Details with HARPID', { tags: '@service' }, () => {

    it('Retrieve User Details with HARPID', () => {

        let harpUser = OktaLogin.setupUserSession(false)

        TestData.requestWithAccessToken<any>({
            url: '/api/users/' + harpUser,
            method: 'GET'
        }).then((response) => {
            expect(response.status).to.eql(200)
            expect(response.body.harpId).to.equal(harpUser)
        })
    })

    it('403 Error when invalid Harp Id is provided', () => {

        OktaLogin.setupUserSession(false)

        TestData.requestWithAccessToken<any>({
            failOnStatusCode: false,
            url: '/api/users/abc',
            method: 'PUT'
        }).then((response) => {
            expect(response.status).to.eql(403)
            expect(response.body.error).to.eql('Forbidden')
        })
    })
})
