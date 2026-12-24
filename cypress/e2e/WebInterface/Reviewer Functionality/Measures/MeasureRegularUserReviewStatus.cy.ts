import { CreateMeasurePage, SupportedModels } from '../../../../Shared/CreateMeasurePage'
import { EditMeasureActions, EditMeasurePage } from '../../../../Shared/EditMeasurePage'
import { MeasuresPage } from '../../../../Shared/MeasuresPage'
import { ManageReviewDialogPage } from '../../../../Shared/ManageReviewDialogPage'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { ReviewDialogPage } from '../../../../Shared/ReviewDialogPage'
import { TestData } from '../../../../Shared/TestData'
import { Utilities } from '../../../../Shared/Utilities'

// MAT-10415: Complete DEV validation before enabling when MeasureReviewStatus is available in TEST.
describe.skip('Regular user clears measure review status', { tags: ['@ui', '@reviewer'] }, () => {
    const markMeasureReadyAsRegularUser = (measureNumber: number): void => {
        OktaLogin.Login()
        MeasuresPage.selectMeasureForReview(measureNumber)
        MeasuresPage.openReviewDialog()
        ReviewDialogPage.markAsReady()
        ReviewDialogPage.save()
        ReviewDialogPage.assertSaveSuccess()
    }

    const setMeasureStatusAsReviewer = (
        measureNumber: number,
        status: 'In Progress' | 'Complete',
        assignReviewer = false
    ): void => {
        OktaLogin.ReviewerLogin()
        MeasuresPage.openAllReviewsTab()
        MeasuresPage.selectMeasureForReview(measureNumber)
        MeasuresPage.openReviewDialog()
        if (assignReviewer) {
            ManageReviewDialogPage.selectFirstReviewerAndStoreName('assignedReviewer')
        }
        ManageReviewDialogPage.selectStatus(status)
        ManageReviewDialogPage.save()
        cy.get(ManageReviewDialogPage.content).should('not.exist')
    }

    beforeEach(() => {
        const suffix = Date.now()
        CreateMeasurePage.CreateMeasureAPI(
            `RegularReviewReadyFHIR${suffix}`,
            `RegularReviewReadyFHIRLib${suffix}`,
            SupportedModels.qiCore6,
            undefined,
            0
        )
        CreateMeasurePage.CreateMeasureAPI(
            `RegularReviewInProgressFHIR${suffix}`,
            `RegularReviewInProgressFHIRLib${suffix}`,
            SupportedModels.qiCore6,
            undefined,
            1
        )
        CreateMeasurePage.CreateMeasureAPI(
            `RegularReviewCompleteQDM${suffix}`,
            `RegularReviewCompleteQDMLib${suffix}`,
            SupportedModels.QDM,
            undefined,
            2
        )
        CreateMeasurePage.CreateMeasureAPI(
            `RegularReviewAssignedInProgressFHIR${suffix}`,
            `RegularReviewAssignedInProgressFHIRLib${suffix}`,
            SupportedModels.qiCore6,
            undefined,
            3
        )
        TestData.requestMeasureReview('READY_FOR_REVIEW', '', 0).its('status').should('eq', 201)
        TestData.requestMeasureReview('IN_PROGRESS', '', 1).its('status').should('eq', 201)
        TestData.requestMeasureReview('COMPLETE', '', 2).its('status').should('eq', 201)
        return TestData.readMeasureId(2).then((measureId) => {
            return TestData.requestSharePermissions('measure', 'GRANT', measureId, OktaLogin.getUser(true))
                .its('status')
                .should('eq', 200)
        })
    })

    afterEach(() => {
        return OktaLogin.releaseReviewer()
            .then(() => {
                return Utilities.deleteMeasure(undefined, undefined, false, false, 0)
            })
            .then(() => {
                return Utilities.deleteMeasure(undefined, undefined, false, false, 1)
            })
            .then(() => {
                return Utilities.deleteMeasure(undefined, undefined, false, false, 2)
            })
            .then(() => {
                return Utilities.deleteMeasure(undefined, undefined, false, false, 3)
            })
    })

    it('removes Ready from an owned FHIR measure without confirmation', () => {
        OktaLogin.Login()
        MeasuresPage.selectMeasureForReview(0)
        MeasuresPage.openReviewDialog()
        ReviewDialogPage.assertExistingReviewState()
        ReviewDialogPage.markAsNotReady()
        TestData.readMeasureId(0).then((measureId) => {
            cy.intercept('PUT', `/api/measures/${measureId}/review`).as('clearReadyReview')
            ReviewDialogPage.save()
            cy.wait('@clearReadyReview').its('response.statusCode').should('eq', 200)
        })
        cy.contains('[role="dialog"]', 'Are you sure?').should('not.exist')
        ReviewDialogPage.assertSaveSuccess()
    })

    it('removes an unassigned In Progress owned FHIR measure after confirmation', () => {
        OktaLogin.Login()
        MeasuresPage.selectMeasureForReview(1)
        MeasuresPage.openReviewDialog()
        ReviewDialogPage.assertExistingReviewState()
        ReviewDialogPage.markAsNotReady()
        TestData.readMeasureId(1).then((measureId) => {
            cy.intercept('PUT', `/api/measures/${measureId}/review`).as('clearUnassignedInProgressReview')
            ReviewDialogPage.save()
            ReviewDialogPage.assertRemovalConfirmation('In Progress')
            ReviewDialogPage.continueRemovalConfirmation()
            cy.wait('@clearUnassignedInProgressReview').its('response.statusCode').should('eq', 200)
        })
        ReviewDialogPage.assertSaveSuccess()
    })

    it('keeps an assigned In Progress owned FHIR measure in review when the regular user cancels removal', () => {
        markMeasureReadyAsRegularUser(3)
        setMeasureStatusAsReviewer(3, 'In Progress', true)

        OktaLogin.Login()
        MeasuresPage.selectMeasureForReview(3)
        MeasuresPage.openReviewDialog()
        ReviewDialogPage.assertExistingReviewState()
        ReviewDialogPage.markAsNotReady()
        ReviewDialogPage.save()
        ReviewDialogPage.assertRemovalConfirmation('In Progress')
        ReviewDialogPage.cancelRemovalConfirmation()
        ReviewDialogPage.closeWithCancel()
        TestData.readMeasureId(3).then((measureId) => {
            TestData.requestWithAccessToken<{ status: string }>({
                method: 'GET',
                url: `/api/measures/${measureId}/review`
            }).then((response) => {
                expect(response.status).to.eq(200)
                expect(response.body.status).to.eq('IN_PROGRESS')
            })
        })
    })

    it('clears a Complete shared QDM measure review and its reviewer assignment', () => {
        OktaLogin.ReviewerLogin()
        MeasuresPage.openAllReviewsTab()
        MeasuresPage.selectMeasureForReview(2)
        MeasuresPage.openReviewDialog()
        ManageReviewDialogPage.selectFirstReviewerAndStoreName('assignedReviewer')
        ManageReviewDialogPage.save()
        cy.get(ManageReviewDialogPage.content).should('not.exist')

        OktaLogin.AltLogin()
        cy.get(MeasuresPage.sharedMeasures).filter(':visible').first().click()
        MeasuresPage.selectMeasureForReview(2)
        MeasuresPage.openReviewDialog()
        ReviewDialogPage.assertExistingReviewState()
        ReviewDialogPage.markAsNotReady()

        TestData.readMeasureId(2).then((measureId) => {
            cy.intercept('PUT', `/api/measures/${measureId}/review`).as('clearReviewStatus')
            ReviewDialogPage.save()
            ReviewDialogPage.assertRemovalConfirmation('Complete')
            ReviewDialogPage.continueRemovalConfirmation()
            cy.wait('@clearReviewStatus').then(({ request, response }) => {
                expect(response?.statusCode).to.eq(200)
                expect(request.body).to.include({ status: 'NOT_READY_FOR_REVIEW' })
            })

            TestData.requestWithAccessToken<{ reviewers: Array<{ displayName: string }> }>({
                method: 'GET',
                url: `/api/measures/${measureId}/review`
            }).then((response) => {
                expect(response.status).to.eq(200)
                cy.get<string>('@assignedReviewer').then((assignedReviewer) => {
                    expect(response.body.reviewers ?? [], 'cleared reviewers').not.to.deep.include({
                        displayName: assignedReviewer
                    })
                })
            })
        })

        MeasuresPage.assertMeasureReviewStatus(2, '-')
        MeasuresPage.openMeasureDetailsFromCurrentList(2)
        EditMeasurePage.actionCenter(EditMeasureActions.viewHistory)
        cy.get(MeasuresPage.userActionRow).should('contain.text', 'NOT_READY_FOR_REVIEW')
        cy.get(MeasuresPage.harpIdRow).should('contain.text', OktaLogin.getUser(true))
        cy.get(MeasuresPage.additionalActionContent).should('have.text', '-')
    })
})
