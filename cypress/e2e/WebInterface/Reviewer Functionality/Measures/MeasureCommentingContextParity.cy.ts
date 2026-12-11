import { CommentsFlyoutPanelPage } from '../../../../Shared/CommentsFlyoutPanelPage'
import { CreateMeasurePage, SupportedModels } from '../../../../Shared/CreateMeasurePage'
import { ManageReviewDialogPage } from '../../../../Shared/ManageReviewDialogPage'
import { MeasuresPage } from '../../../../Shared/MeasuresPage'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { ReviewDialogPage } from '../../../../Shared/ReviewDialogPage'
import { TestData } from '../../../../Shared/TestData'
import { Utilities } from '../../../../Shared/Utilities'

// MAT-10413 / MAT-10421 QDM and assigned-reviewer parity. Enable after Commenting is available in TEST.
describe.skip('Measure commenting context parity', { tags: ['@ui', '@reviewer'] }, () => {
    let measureName = ''

    const createMeasure = (model: SupportedModels): void => {
        const suffix = Date.now()
        measureName = `MeasureCommentsContext${suffix}`
        CreateMeasurePage.CreateMeasureAPI(
            measureName,
            `MeasureCommentsContextLibrary${suffix}`,
            model,
            undefined,
            0
        )
    }

    afterEach(() => {
        return OktaLogin.releaseReviewer().then(() => Utilities.deleteMeasure(undefined, undefined, false, false, 0))
    })

    const markReadyAsRegularUser = (): void => {
        OktaLogin.Login()
        MeasuresPage.selectMeasureForReview(0)
        MeasuresPage.openReviewDialog()
        ReviewDialogPage.markAsReady()
        ReviewDialogPage.save()
        ReviewDialogPage.assertSaveSuccess()
    }

    const openOwnedComments = (): void => {
        OktaLogin.SessionLogin()
        cy.get(MeasuresPage.ownedMeasures).filter(':visible').first().click()
        MeasuresPage.searchForMeasureByName(measureName)
        MeasuresPage.openMeasureDetailsFromCurrentList(0)
        CommentsFlyoutPanelPage.open()
    }

    const openAssignedReviewerComments = (): void => {
        OktaLogin.ReviewerLogin()
        MeasuresPage.openAllReviewsTab()
        MeasuresPage.searchForMeasureByName(measureName)
        MeasuresPage.selectMeasureForReview(0)
        MeasuresPage.openReviewDialog()
        cy.then(() => {
            return TestData.getAccountDisplayName(OktaLogin.getReviewerUser()).then((reviewerDisplayName) => {
                ManageReviewDialogPage.selectReviewer(reviewerDisplayName)
                ManageReviewDialogPage.save()
            })
        })
        cy.get(ManageReviewDialogPage.content).should('not.exist')
        MeasuresPage.openMyReviewsTab()
        MeasuresPage.searchForMeasureByName(measureName)
        MeasuresPage.openMeasureFromCurrentListWithExpectedAction('View')
        CommentsFlyoutPanelPage.open()
    }

    const assertReadyEventAsRegularUser = (): void => {
        TestData.getAccountDisplayName(OktaLogin.getUser(false)).then((regularUserDisplayName) => {
            CommentsFlyoutPanelPage.assertReadyForReviewComment('Measure', regularUserDisplayName)
        })
    }

    // MAT-10421
    describe('current sub-section', () => {
        it('shows the active Details sub-section for a QDM measure owner', () => {
            createMeasure(SupportedModels.QDM)
            markReadyAsRegularUser()
            openOwnedComments()
            CommentsFlyoutPanelPage.assertCurrentSubSection('Name, Version & ID')
        })

        it('shows the active Details sub-section for an assigned reviewer', () => {
            createMeasure(SupportedModels.qiCore6)
            markReadyAsRegularUser()
            openAssignedReviewerComments()
            CommentsFlyoutPanelPage.assertCurrentSubSection('Name, Version & ID')
        })
    })

    // MAT-10413
    describe('initial Ready for Review event', () => {
        it('shows the QDM measure Ready event created by the regular user', () => {
            createMeasure(SupportedModels.QDM)
            markReadyAsRegularUser()
            openOwnedComments()
            assertReadyEventAsRegularUser()
        })

        it('retains the regular-user Ready event after a reviewer is assigned', () => {
            createMeasure(SupportedModels.qiCore6)
            markReadyAsRegularUser()
            openAssignedReviewerComments()
            assertReadyEventAsRegularUser()
        })
    })
})
