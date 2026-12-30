import { CreateMeasurePage } from '../../../Shared/CreateMeasurePage'
import { OktaLogin } from '../../../Shared/OktaLogin'
import { TestData } from '../../../Shared/TestData'
import { Utilities } from '../../../Shared/Utilities'
import { step } from '../../../utils/step'

const lastActivityStorageName = 'madie_last_activity'
const idleTimeoutOverrideStorageName = 'madie_idle_timeout_override'
const WARNING_TITLE = 'Session Expiration Warning'

describe('Session persistence', { tags: '@ui' }, () => {
    afterEach(() => {
        return cy.clearLocalStorage(idleTimeoutOverrideStorageName).clearLocalStorage(lastActivityStorageName)
    })

    it('records initial authenticated activity in local storage', { tags: '@smoke' }, () => {
        step('Login and verify activity tracking starts')
        const loginStartedAt = Date.now()
        OktaLogin.Login()

        cy.window().then((window) => {
            const lastActivity = Number((window as unknown as Window).localStorage.getItem(lastActivityStorageName))
            expect(lastActivity, 'initial activity timestamp').to.be.greaterThan(loginStartedAt)
            expect(lastActivity, 'initial activity timestamp').to.be.at.most(Date.now())
        })
    })

    it('shows the inactivity warning and resets activity when the user interacts with it', () => {
        step('Login and configure a short idle timeout')
        OktaLogin.Login()

        cy.window().then((window) => {
            const appWindow = window as unknown as Window
            appWindow.localStorage.setItem(idleTimeoutOverrideStorageName, String(10_000))
            appWindow.localStorage.setItem(lastActivityStorageName, String(Date.now()))
        })

        step('Verify the warning is visible before the configured idle timeout expires')
        cy.get('[role="dialog"]', { timeout: 10_000 })
            .should('be.visible')
            .and('contain.text', WARNING_TITLE)
            .and('contain.text', 'Interact with this screen to continue your session.')

        step('Interact with the warning to extend the session')
        cy.contains('[role="dialog"] [role="button"]', WARNING_TITLE).click()
        cy.contains(WARNING_TITLE).should('not.exist')

        cy.window().then((window) => {
            const lastActivity = Number((window as unknown as Window).localStorage.getItem(lastActivityStorageName))
            expect(lastActivity).to.be.greaterThan(Date.now() - 5_000)
        })
    })

    describe('when the user owns active locks', () => {
        beforeEach(() => {
            const suffix = Date.now()
            CreateMeasurePage.CreateQICoreMeasureAPI(
                `SessionPersistenceMeasure${suffix}`,
                `SessionPersistenceLibrary${suffix}`
            )
            OktaLogin.Login()

            return TestData.requestMeasureLock('PUT')
                .its('status')
                .should('eq', 200)
                .then(() => TestData.requestCqlLibraryLock('PUT'))
                .its('status')
                .should('eq', 200)
        })

        afterEach(() => {
            return Utilities.deleteMeasure()
        })

        it('unlocks resources before automatically signing the inactive user out', () => {
            cy.intercept('DELETE', '/api/measures/unlock').as('measureUnlock')
            cy.intercept('DELETE', '/api/cql-libraries/unlock').as('libraryUnlock')
            cy.intercept('POST', '**/v1/revoke').as('oktaTokenRevoke')

            step('Make the activity timestamp exceed the test timeout')
            cy.window().then((window) => {
                const appWindow = window as unknown as Window
                appWindow.localStorage.setItem(idleTimeoutOverrideStorageName, String(1_000))
                appWindow.localStorage.setItem(lastActivityStorageName, String(Date.now() - 2_000))
            })

            step('Verify the inactivity warning remains visible without user interaction')
            cy.get('[role="dialog"]', { timeout: 10_000 })
                .should('be.visible')
                .and('contain.text', WARNING_TITLE)

            step('Verify automatic logout releases measures and libraries')
            cy.wait('@measureUnlock', { timeout: 45_000 }).then((measureUnlock) => {
                expect(measureUnlock.response?.statusCode).to.eq(200)
            })
            cy.wait('@libraryUnlock', { timeout: 45_000 }).then((libraryUnlock) => {
                expect(libraryUnlock.response?.statusCode).to.eq(200)
            })
            cy.wait('@oktaTokenRevoke', { timeout: 45_000 }).then((tokenRevoke) => {
                expect(tokenRevoke.response?.statusCode).to.be.within(200, 299)
            })
        })
    })
})
