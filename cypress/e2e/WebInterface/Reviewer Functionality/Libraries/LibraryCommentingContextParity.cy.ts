import { CommentsFlyoutPanelPage } from '../../../../Shared/CommentsFlyoutPanelPage'
import { CQLLibrariesPage } from '../../../../Shared/CQLLibrariesPage'
import { CQLLibraryPage } from '../../../../Shared/CQLLibraryPage'
import { SupportedModels } from '../../../../Shared/CreateMeasurePage'
import { ManageReviewDialogPage } from '../../../../Shared/ManageReviewDialogPage'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { ReviewDialogPage } from '../../../../Shared/ReviewDialogPage'
import { TestData } from '../../../../Shared/TestData'
import { Utilities } from '../../../../Shared/Utilities'

// MAT-10418 / MAT-10422 QDM and assigned-reviewer parity. Enable after Commenting is available in TEST.
describe.skip('Library commenting context parity', { tags: ['@ui', '@reviewer'] }, () => {
    let libraryName = ''

    const createLibrary = (model: SupportedModels): void => {
        libraryName = `LibraryCommentsContext${Date.now()}`
        CQLLibraryPage.createLibraryAPI(libraryName, model, { libraryNumber: 0 })
    }

    afterEach(() => {
        return OktaLogin.releaseReviewer().then(() => Utilities.deleteLibrary(undefined, false, 0))
    })

    const markReadyAsRegularUser = (): void => {
        OktaLogin.Login()
        CQLLibrariesPage.openLibrariesList()
        CQLLibrariesPage.selectLibraryRow(0)
        CQLLibrariesPage.openReviewDialog()
        ReviewDialogPage.markAsReady()
        ReviewDialogPage.save()
        ReviewDialogPage.assertSaveSuccess()
    }

    const openOwnedComments = (): void => {
        OktaLogin.SessionLogin()
        CQLLibrariesPage.openLibrariesList()
        CQLLibrariesPage.searchForLibraryByName(libraryName)
        CQLLibrariesPage.openLibraryDetailsFromCurrentList(0)
        CommentsFlyoutPanelPage.open()
    }

    const openAssignedReviewerComments = (): void => {
        OktaLogin.ReviewerLogin()
        CQLLibrariesPage.openLibrariesList()
        CQLLibrariesPage.openAllReviewsTab()
        CQLLibrariesPage.searchForLibraryByName(libraryName)
        CQLLibrariesPage.selectLibraryRow(0)
        CQLLibrariesPage.openReviewDialog()
        cy.then(() => {
            return TestData.getAccountDisplayName(OktaLogin.getReviewerUser()).then((reviewerDisplayName) => {
                ManageReviewDialogPage.selectReviewer(reviewerDisplayName)
                ManageReviewDialogPage.save()
            })
        })
        cy.get(ManageReviewDialogPage.content).should('not.exist')
        CQLLibrariesPage.openMyReviewsTab()
        CQLLibrariesPage.searchForLibraryByName(libraryName)
        CQLLibrariesPage.openLibraryFromCurrentListWithExpectedAction('View')
        CommentsFlyoutPanelPage.open()
    }

    const assertReadyEventAsRegularUser = (): void => {
        TestData.getAccountDisplayName(OktaLogin.getUser(false)).then((regularUserDisplayName) => {
            CommentsFlyoutPanelPage.assertReadyForReviewComment('Library', regularUserDisplayName)
        })
    }

    // MAT-10422
    describe('current sub-section', () => {
        it('shows the active Library sub-section for a QDM library owner', () => {
            createLibrary(SupportedModels.QDM)
            markReadyAsRegularUser()
            openOwnedComments()
            CommentsFlyoutPanelPage.assertCurrentSubSection('Library')
        })

        it('shows the active Library sub-section for an assigned reviewer', () => {
            createLibrary(SupportedModels.FHIR)
            markReadyAsRegularUser()
            openAssignedReviewerComments()
            CommentsFlyoutPanelPage.assertCurrentSubSection('Library')
        })
    })

    // MAT-10418
    describe('initial Ready for Review event', () => {
        it('shows the QDM library Ready event created by the regular user', () => {
            createLibrary(SupportedModels.QDM)
            markReadyAsRegularUser()
            openOwnedComments()
            assertReadyEventAsRegularUser()
        })

        it('retains the regular-user Ready event after a reviewer is assigned', () => {
            createLibrary(SupportedModels.FHIR)
            markReadyAsRegularUser()
            openAssignedReviewerComments()
            assertReadyEventAsRegularUser()
        })
    })
})
