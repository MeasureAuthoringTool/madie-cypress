import { CreateMeasurePage, SupportedModels } from '../../../../Shared/CreateMeasurePage'
import { EditMeasurePage } from '../../../../Shared/EditMeasurePage'
import { QiCore6Cql } from '../../../../Shared/FHIRMeasuresCQL'
import { MeasuresPage } from '../../../../Shared/MeasuresPage'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { Toasts } from '../../../../Shared/Toasts'
import { Utilities } from '../../../../Shared/Utilities'

const usqcCql = `library ReportingTimingUSQC version '0.0.000'

using USQualityCore version '0.5.0'

context Patient

define "Initial Population": true`

describe('Reporting Time', { tags: '@ui' }, () => {
    let measureName = ''
    let cqlLibraryName = ''

    const createAndOpenMeasure = (model: SupportedModels, measureCql: string, suffix: string): void => {
        measureName = `ReportingTiming${suffix}${Date.now()}`
        cqlLibraryName = `ReportingTimingLibrary${suffix}${Date.now()}`
        if (model === SupportedModels.QDM) {
            CreateMeasurePage.CreateQDMMeasureAPI(measureName, cqlLibraryName)
        } else {
            CreateMeasurePage.CreateMeasureAPI(measureName, cqlLibraryName, model, { measureCql })
        }
        OktaLogin.SessionLogin()
        MeasuresPage.actionCenter('edit')
    }

    afterEach('Clean up measure', () => {
        return Utilities.deleteMeasure(measureName, cqlLibraryName)
    })

    it('saves, reloads, and discards Reporting Time for a QI-Core measure', () => {
        createAndOpenMeasure(SupportedModels.qiCore6, QiCore6Cql.cqlCMS125, 'QICore')

        cy.get(EditMeasurePage.leftPanelModelAndMeasurementPeriod)
            .should('be.visible')
            .then(($modelAndPeriod) => {
                cy.get(EditMeasurePage.leftPanelReportingTime)
                    .should('be.visible')
                    .then(($reportingTime) => {
                        expect(
                            $modelAndPeriod[0].compareDocumentPosition($reportingTime[0]) &
                                Node.DOCUMENT_POSITION_FOLLOWING
                        ).to.equal(Node.DOCUMENT_POSITION_FOLLOWING)
                    })
            })

        cy.get(EditMeasurePage.leftPanelReportingTime).click()
        cy.get('h2').should('contain.text', 'Reporting Time')
        cy.contains('Enter a positive whole number').should('be.visible')
        cy.contains('Enter a decimal value').should('be.visible')
        cy.get(EditMeasurePage.reportingFrequency).should('be.visible')
        cy.get(EditMeasurePage.reportingPeriod).should('be.visible')
        cy.get(EditMeasurePage.reportingPeriodUnit).should('be.visible')
        cy.get(EditMeasurePage.reportingTimeOfDay).should('be.visible')
        cy.contains('button', 'Save').should('be.disabled')

        cy.get(EditMeasurePage.reportingFrequency).type('2')
        cy.get(EditMeasurePage.reportingPeriod).type('1.5')
        cy.get(EditMeasurePage.reportingPeriodUnit).click()
        cy.get('[role="listbox"]')
            .should('be.visible')
            .within(() => {
                ;['s', 'min', 'h', 'd', 'wk', 'mo', 'a'].forEach((unit) => {
                    cy.contains('[role="option"]', new RegExp(`^${unit}$`)).should('be.visible')
                })
            })
        cy.get('[role="option"]').contains(/^d$/).click()
        cy.get(EditMeasurePage.reportingTimeOfDay).type('08:30:00')

        cy.intercept('PUT', '/api/measures/*').as('saveReportingTiming')
        cy.contains('button', 'Save').should('be.enabled').click()
        cy.wait('@saveReportingTiming').then(({ request, response }) => {
            expect(response?.statusCode, JSON.stringify(response?.body)).to.equal(200)
            expect(request.body.measureMetaData.reportingTiming).to.deep.equal({
                repeat: {
                    frequency: 2,
                    period: 1.5,
                    periodUnit: 'd',
                    timeOfDay: ['08:30:00']
                }
            })
        })
        Toasts.clearToast(EditMeasurePage.reportingTimeSuccess, 'Reporting Time value saved successfully')
        cy.get(EditMeasurePage.reportingTimeCompletedIcon).should('exist')

        cy.reload()
        cy.get(EditMeasurePage.reportingFrequency).should('have.value', '2')
        cy.get(EditMeasurePage.reportingPeriod).should('have.value', '1.5')
        cy.get(EditMeasurePage.reportingPeriodUnitInput).should('have.value', 'd')
        cy.get(EditMeasurePage.reportingTimeOfDay).should('have.value', '08:30:00')

        cy.get(EditMeasurePage.reportingFrequency).clear().type('3')
        cy.contains('button', 'Discard Changes').should('be.enabled').click()
        cy.get('[data-testid="discard-dialog-continue-button"]').should('be.enabled').click()
        cy.get(EditMeasurePage.reportingFrequency).should('have.value', '2')
    })

    it('shows the required positive-integer error and prevents save', () => {
        createAndOpenMeasure(SupportedModels.qiCore6, QiCore6Cql.cqlCMS125, 'Validation')

        cy.get(EditMeasurePage.leftPanelReportingTime).click()
        cy.get(EditMeasurePage.reportingFrequency).focus().blur()
        cy.contains('Positive Integer is required (ie 1, 2, 4)').should('be.visible')
        cy.contains('button', 'Save').should('be.disabled')
    })
    ;[
        { model: SupportedModels.qiCore6, cql: QiCore6Cql.cqlCMS125, suffix: 'QICoreNavigation' },
        { model: SupportedModels.USQC, cql: usqcCql, suffix: 'USQCNavigation' }
    ].forEach(({ model, cql, suffix }) => {
        it(`shows Reporting Time for ${model}`, () => {
            createAndOpenMeasure(model, cql, suffix)
            cy.get(EditMeasurePage.leftPanelReportingTime).should('be.visible')
        })
    })

    it('does not show Reporting Time for a QDM measure', () => {
        createAndOpenMeasure(SupportedModels.QDM, QiCore6Cql.cqlCMS125, 'QDM')
        cy.get(EditMeasurePage.leftPanelReportingTime).should('not.exist')
    })
})
