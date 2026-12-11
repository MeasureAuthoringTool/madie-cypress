import { CommentsFlyoutPanelPage } from '../../../../Shared/CommentsFlyoutPanelPage'
import { CQLLibrariesPage } from '../../../../Shared/CQLLibrariesPage'
import { CQLLibraryPage } from '../../../../Shared/CQLLibraryPage'
import { SupportedModels } from '../../../../Shared/CreateMeasurePage'
import { ManageReviewDialogPage } from '../../../../Shared/ManageReviewDialogPage'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { TestData } from '../../../../Shared/TestData'
import { Utilities } from '../../../../Shared/Utilities'

// MAT-10303 / MAT-10419 / MAT-10418 / MAT-10422 / MAT-10467 / MAT-10468 / MAT-10470 / MAT-10483:
// Enable after Commenting is available in TEST.
describe.skip('Library commenting', { tags: ['@ui', '@reviewer'] }, () => {
    let readyLibraryName = ''
    let readyQdmLibraryName = ''
    let notReadyLibraryName = ''

    beforeEach(() => {
        const suffix = Date.now()
        readyLibraryName = `LibraryCommentsReady${suffix}`
        readyQdmLibraryName = `LibraryCommentsReadyQDM${suffix}`
        notReadyLibraryName = `LibraryCommentsNotReady${suffix}`
        CQLLibraryPage.createLibraryAPI(readyLibraryName, SupportedModels.FHIR, { libraryNumber: 0 })
        CQLLibraryPage.createLibraryAPI(readyQdmLibraryName, SupportedModels.QDM, { libraryNumber: 1 })
        CQLLibraryPage.createLibraryAPI(notReadyLibraryName, SupportedModels.QDM, { libraryNumber: 2 })
        TestData.requestCqlLibraryReview('READY_FOR_REVIEW', '', 0).its('status').should('eq', 201)
        TestData.requestCqlLibraryReview('READY_FOR_REVIEW', '', 1).its('status').should('eq', 201)
    })

    afterEach(() => {
        return OktaLogin.releaseReviewer().then(() => {
            return Utilities.deleteLibrary(undefined, false, 0).then(() => {
                return Utilities.deleteLibrary(undefined, false, 1).then(() => {
                    return Utilities.deleteLibrary(undefined, false, 2)
                })
            })
        })
    })

    const openOwnedLibrary = (libraryName: string, libraryNumber: number): void => {
        OktaLogin.SessionLogin()
        CQLLibrariesPage.openLibrariesList()
        CQLLibrariesPage.searchForLibraryByName(libraryName)
        CQLLibrariesPage.openLibraryDetailsFromCurrentList(libraryNumber)
    }

    const openAssignedLibraryComments = (): void => {
        OktaLogin.ReviewerLogin()
        CQLLibrariesPage.openLibrariesList()
        CQLLibrariesPage.openAllReviewsTab()
        CQLLibrariesPage.searchForLibraryByName(readyLibraryName)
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
        CQLLibrariesPage.searchForLibraryByName(readyLibraryName)
        CQLLibrariesPage.openLibraryFromCurrentListWithExpectedAction('View')
        CommentsFlyoutPanelPage.open()
    }

    it('shows Comments for an owner when the library is Ready for Review', () => {
        openOwnedLibrary(readyLibraryName, 0)
        CommentsFlyoutPanelPage.assertLinkVisible()
    })

    it('does not show Comments for an owner when the library is not in review', () => {
        openOwnedLibrary(notReadyLibraryName, 2)
        CommentsFlyoutPanelPage.assertLinkAbsent()
    })

    it('shows the active Library subsection and the initial Ready for Review event', () => {
        openOwnedLibrary(readyLibraryName, 0)
        CommentsFlyoutPanelPage.open()
        CommentsFlyoutPanelPage.assertPanel(['General', 'Library'], 'Library')
        CommentsFlyoutPanelPage.assertCurrentSubSection('Library')
        CommentsFlyoutPanelPage.toggleCurrentSubSection('Library')
        CommentsFlyoutPanelPage.assertReadyForReviewComment('Library')
    })

    // MAT-10467
    describe('comment lifecycle', () => {
        const openReadyComments = (): void => {
            openOwnedLibrary(readyLibraryName, 0)
            CommentsFlyoutPanelPage.open()
        }

        const createComment = (comment: string): void => {
            CommentsFlyoutPanelPage.enterComment(comment)
            CommentsFlyoutPanelPage.addComment(comment)
            CommentsFlyoutPanelPage.assertComment(comment)
        }

        it('clears an unsaved comment and disables the composer controls when Cancel is selected', () => {
            openReadyComments()
            CommentsFlyoutPanelPage.enterComment('Library comment to discard')
            CommentsFlyoutPanelPage.cancelComment('Library comment to discard')
        })

        it('adds a comment with author and timestamp details to the active sub-section', () => {
            openReadyComments()
            createComment('Library comment to add')
        })

        it('keeps the original comment text when an edit is cancelled', () => {
            const comment = 'Library comment to keep'
            openReadyComments()
            createComment(comment)
            CommentsFlyoutPanelPage.cancelCommentEdit(comment, 'Discarded library edit')
        })

        it('updates the comment text and displays the edited indicator after Save', () => {
            const comment = 'Library comment to update'
            openReadyComments()
            createComment(comment)
            CommentsFlyoutPanelPage.saveCommentEdit(comment, 'Updated library comment')
        })

        it('keeps the comment visible when deletion is cancelled', () => {
            const comment = 'Library comment to retain'
            openReadyComments()
            createComment(comment)
            CommentsFlyoutPanelPage.cancelCommentDelete(comment)
        })

        it('removes the comment and displays the deletion toast after deletion is confirmed', () => {
            const comment = 'Library comment to delete'
            openReadyComments()
            createComment(comment)
            CommentsFlyoutPanelPage.confirmCommentDelete(comment)
        })
    })

    // MAT-10468 / MAT-10483
    describe('reply threads', () => {
        const openCommentForReply = (comment: string): void => {
            openOwnedLibrary(readyLibraryName, 0)
            CommentsFlyoutPanelPage.open()
            CommentsFlyoutPanelPage.enterComment(comment)
            CommentsFlyoutPanelPage.addComment(comment)
        }

        const openQdmCommentForReply = (comment: string): void => {
            openOwnedLibrary(readyQdmLibraryName, 1)
            CommentsFlyoutPanelPage.open()
            CommentsFlyoutPanelPage.enterComment(comment)
            CommentsFlyoutPanelPage.addComment(comment)
        }

        const openAssignedCommentForReply = (comment: string): void => {
            openAssignedLibraryComments()
            CommentsFlyoutPanelPage.enterComment(comment)
            CommentsFlyoutPanelPage.addComment(comment)
        }

        it('closes the reply composer without saving a reply when Cancel is selected', () => {
            openCommentForReply('Library comment for a cancelled reply')
            CommentsFlyoutPanelPage.cancelReply('Library comment for a cancelled reply')
        })

        it('saves a reply beneath its parent comment', () => {
            openCommentForReply('Library comment for a reply')
            CommentsFlyoutPanelPage.saveReply('Library comment for a reply', 'Saved library reply')
        })

        it('saves a reply beneath its parent comment for a QDM library', () => {
            openQdmCommentForReply('QDM library comment for a reply')
            CommentsFlyoutPanelPage.saveReply('QDM library comment for a reply', 'Saved QDM library reply')
        })

        it('saves a reply beneath its parent comment as an assigned reviewer', () => {
            openAssignedCommentForReply('Assigned reviewer library comment for a reply')
            CommentsFlyoutPanelPage.saveReply(
                'Assigned reviewer library comment for a reply',
                'Saved assigned reviewer library reply'
            )
        })

        it('hides and re-displays every reply when the reply-count chip is toggled', () => {
            const comment = 'Library comment with collapsible replies'
            const replies = ['First library reply', 'Second library reply']
            openCommentForReply(comment)
            replies.forEach((reply) => CommentsFlyoutPanelPage.saveReply(comment, reply))
            CommentsFlyoutPanelPage.assertRepliesAreCollapsible(comment, replies)
        })

        it('hides and re-displays every reply for a QDM library when the reply-count chip is toggled', () => {
            const comment = 'QDM library comment with collapsible replies'
            const replies = ['First QDM library reply', 'Second QDM library reply']
            openQdmCommentForReply(comment)
            replies.forEach((reply) => CommentsFlyoutPanelPage.saveReply(comment, reply))
            CommentsFlyoutPanelPage.assertRepliesAreCollapsible(comment, replies)
        })

        it('hides and re-displays every reply for an assigned reviewer when the reply-count chip is toggled', () => {
            const comment = 'Assigned reviewer library comment with collapsible replies'
            const replies = ['First assigned reviewer library reply', 'Second assigned reviewer library reply']
            openAssignedCommentForReply(comment)
            replies.forEach((reply) => CommentsFlyoutPanelPage.saveReply(comment, reply))
            CommentsFlyoutPanelPage.assertRepliesAreCollapsible(comment, replies)
        })
    })

    // MAT-10470
    describe('sub-section expansion', () => {
        it('closes the Library sub-section when the General Review sub-section opens', () => {
            openOwnedLibrary(readyLibraryName, 0)
            CommentsFlyoutPanelPage.open()
            CommentsFlyoutPanelPage.assertSingleSubSectionExpansion('Library', 'Library', 'General', 'Review')
        })

    })

    it('closes the library Comments flyout with its close control', () => {
        openOwnedLibrary(readyLibraryName, 0)
        CommentsFlyoutPanelPage.open()
        CommentsFlyoutPanelPage.close()
    })

    it('closes the library Comments flyout when its backdrop is clicked', () => {
        openOwnedLibrary(readyLibraryName, 0)
        CommentsFlyoutPanelPage.open()
        CommentsFlyoutPanelPage.closeWithBackdrop()
    })
})
