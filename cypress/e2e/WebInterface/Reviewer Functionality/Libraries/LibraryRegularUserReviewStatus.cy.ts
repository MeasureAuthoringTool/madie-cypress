import { CQLLibrariesPage } from '../../../../Shared/CQLLibrariesPage'
import { CQLLibraryPage, EditLibraryActions } from '../../../../Shared/CQLLibraryPage'
import { SupportedModels } from '../../../../Shared/CreateMeasurePage'
import { ManageReviewDialogPage } from '../../../../Shared/ManageReviewDialogPage'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { ReviewDialogPage } from '../../../../Shared/ReviewDialogPage'
import { TestData } from '../../../../Shared/TestData'
import { Utilities } from '../../../../Shared/Utilities'

// MAT-10417: Complete DEV validation before enabling when LibraryReviewStatus is available in TEST.
describe.skip('Regular user clears library review status', { tags: ['@ui', '@reviewer'] }, () => {
    const markLibraryReadyAsRegularUser = (libraryNumber: number): void => {
        OktaLogin.Login()
        CQLLibrariesPage.openLibrariesList()
        CQLLibrariesPage.selectLibraryRow(libraryNumber)
        CQLLibrariesPage.openReviewDialog()
        ReviewDialogPage.markAsReady()
        ReviewDialogPage.save()
        ReviewDialogPage.assertSaveSuccess()
    }

    const setLibraryInProgressAsReviewer = (libraryNumber: number): void => {
        OktaLogin.ReviewerLogin()
        CQLLibrariesPage.openLibrariesList()
        CQLLibrariesPage.openAllReviewsTab()
        CQLLibrariesPage.openLibraryDetailsById(libraryNumber)
        CQLLibraryPage.openReviewDialog()
        ManageReviewDialogPage.selectFirstReviewerAndStoreName('assignedReviewer')
        ManageReviewDialogPage.selectStatus('In Progress')
        ManageReviewDialogPage.save()
        cy.get(ManageReviewDialogPage.content).should('not.exist')
    }

    const assignReviewerToCompleteLibrary = (libraryNumber: number): void => {
        OktaLogin.ReviewerLogin()
        CQLLibrariesPage.openLibrariesList()
        CQLLibrariesPage.openAllReviewsTab()
        CQLLibrariesPage.openLibraryDetailsById(libraryNumber)
        CQLLibraryPage.openReviewDialog()
        ManageReviewDialogPage.selectFirstReviewerAndStoreName('assignedReviewer')
        ManageReviewDialogPage.save()
        cy.get(ManageReviewDialogPage.content).should('not.exist')
        TestData.readCqlLibraryId(libraryNumber).then((libraryId) => {
            TestData.requestWithAccessToken<{ reviewers: string[] }>({
                method: 'GET',
                url: `/api/cql-libraries/${libraryId}/review`
            }).then((response) => {
                expect(response.status).to.eq(200)
                expect(response.body.reviewers, 'assigned reviewers before removal').to.have.length.at.least(1)
                cy.wrap(response.body.reviewers[0], { log: false }).as('persistedReviewerId')
            })
        })
    }

    beforeEach(() => {
        const suffix = Date.now()
        CQLLibraryPage.createLibraryAPI(`RegularLibraryReadyFHIR${suffix}`, SupportedModels.FHIR, { libraryNumber: 0 })
        CQLLibraryPage.createLibraryAPI(`RegularLibraryInProgressFHIR${suffix}`, SupportedModels.FHIR, { libraryNumber: 1 })
        CQLLibraryPage.createLibraryAPI(`RegularLibraryCompleteQDM${suffix}`, SupportedModels.QDM, { libraryNumber: 2 })
        CQLLibraryPage.createLibraryAPI(`RegularLibraryAssignedInProgressFHIR${suffix}`, SupportedModels.FHIR, {
            libraryNumber: 3
        })
        TestData.requestCqlLibraryReview('READY_FOR_REVIEW', '', 0).its('status').should('eq', 201)
        TestData.requestCqlLibraryReview('IN_PROGRESS', '', 1).its('status').should('eq', 201)
        TestData.requestCqlLibraryReview('COMPLETE', '', 2).its('status').should('eq', 201)
        return TestData.readCqlLibraryId(2).then((libraryId) => {
            return TestData.requestSharePermissions('library', 'GRANT', libraryId, OktaLogin.getUser(true))
                .its('status')
                .should('eq', 200)
        })
    })

    afterEach(() => {
        return OktaLogin.releaseReviewer()
            .then(() => Utilities.deleteLibrary(undefined, false, 0))
            .then(() => Utilities.deleteLibrary(undefined, false, 1))
            .then(() => Utilities.deleteLibrary(undefined, false, 2))
            .then(() => Utilities.deleteLibrary(undefined, false, 3))
    })

    it('removes Ready from an owned FHIR library without confirmation', () => {
        OktaLogin.Login()
        CQLLibrariesPage.openLibrariesList()
        CQLLibrariesPage.selectLibraryRow(0)
        CQLLibrariesPage.openReviewDialog()
        ReviewDialogPage.assertExistingReviewState()
        ReviewDialogPage.markAsNotReady()
        TestData.readCqlLibraryId(0).then((libraryId) => {
            cy.intercept('PUT', `/api/cql-libraries/${libraryId}/review`).as('clearReadyReview')
            ReviewDialogPage.save()
            cy.wait('@clearReadyReview').its('response.statusCode').should('eq', 200)
        })
        cy.contains('[role="dialog"]', 'Are you sure?').should('not.exist')
        ReviewDialogPage.assertSaveSuccess()
    })

    it('removes an unassigned In Progress owned FHIR library after confirmation', () => {
        OktaLogin.Login()
        CQLLibrariesPage.openLibrariesList()
        CQLLibrariesPage.selectLibraryRow(1)
        CQLLibrariesPage.openReviewDialog()
        ReviewDialogPage.assertExistingReviewState()
        ReviewDialogPage.markAsNotReady()
        TestData.readCqlLibraryId(1).then((libraryId) => {
            cy.intercept('PUT', `/api/cql-libraries/${libraryId}/review`).as('clearInProgressReview')
            ReviewDialogPage.save()
            ReviewDialogPage.assertRemovalConfirmation('In Progress', 'library')
            ReviewDialogPage.continueRemovalConfirmation()
            cy.wait('@clearInProgressReview').its('response.statusCode').should('eq', 200)
        })
        ReviewDialogPage.assertSaveSuccess()
    })

    it('keeps an assigned In Progress FHIR library in review when the regular user cancels removal', () => {
        markLibraryReadyAsRegularUser(3)
        setLibraryInProgressAsReviewer(3)

        OktaLogin.Login()
        CQLLibrariesPage.openLibrariesList()
        CQLLibrariesPage.selectLibraryRow(3)
        CQLLibrariesPage.openReviewDialog()
        ReviewDialogPage.assertExistingReviewState()
        ReviewDialogPage.markAsNotReady()
        ReviewDialogPage.save()
        ReviewDialogPage.assertRemovalConfirmation('In Progress', 'library')
        ReviewDialogPage.cancelRemovalConfirmation()
        ReviewDialogPage.closeWithCancel()
        TestData.readCqlLibraryId(3).then((libraryId) => {
            TestData.requestWithAccessToken<{ status: string }>({
                method: 'GET',
                url: `/api/cql-libraries/${libraryId}/review`
            }).then((response) => {
                expect(response.status).to.eq(200)
                expect(response.body.status).to.eq('IN_PROGRESS')
            })
        })
    })

    it('clears a Complete shared QDM library review and its reviewer assignment', () => {
        assignReviewerToCompleteLibrary(2)

        OktaLogin.AltLogin()
        CQLLibrariesPage.openLibrariesList()
        cy.get(CQLLibraryPage.sharedLibrariesTab).filter(':visible').first().click()
        CQLLibrariesPage.selectLibraryRow(2)
        CQLLibrariesPage.openReviewDialog()
        ReviewDialogPage.assertExistingReviewState()
        ReviewDialogPage.markAsNotReady()

        TestData.readCqlLibraryId(2).then((libraryId) => {
            cy.intercept('PUT', `/api/cql-libraries/${libraryId}/review`).as('clearReviewStatus')
            ReviewDialogPage.save()
            ReviewDialogPage.assertRemovalConfirmation('Complete', 'library')
            ReviewDialogPage.continueRemovalConfirmation()
            cy.wait('@clearReviewStatus').then(({ request, response }) => {
                expect(response?.statusCode).to.eq(200)
                expect(request.body).to.include({ status: 'NOT_READY_FOR_REVIEW' })
            })

            TestData.requestWithAccessToken<{ reviewers: string[]; status: string }>({
                method: 'GET',
                url: `/api/cql-libraries/${libraryId}/review`
            }).then((response) => {
                expect(response.status).to.eq(200)
                expect(response.body.status).to.eq('NOT_READY_FOR_REVIEW')
                cy.get<string>('@persistedReviewerId').then((reviewerId) => {
                    expect(response.body.reviewers ?? [], 'cleared reviewers').not.to.include(reviewerId)
                })
            })
        })

        CQLLibrariesPage.openLibraryDetailsFromCurrentList(2)
        CQLLibraryPage.actionCenter(EditLibraryActions.viewHistory)
        cy.get(CQLLibraryPage.libraryHistoryActionType(0)).should('contain.text', 'NOT_READY_FOR_REVIEW')
        cy.get(CQLLibraryPage.libraryHistoryPerformedBy(0)).should('contain.text', OktaLogin.getUser(true))
        cy.get(CQLLibraryPage.libraryHistoryAdditionalInfo(0)).should('have.text', '-')
    })
})
