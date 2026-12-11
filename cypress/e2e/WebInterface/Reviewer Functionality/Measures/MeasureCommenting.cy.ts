import { CommentsFlyoutPanelPage } from '../../../../Shared/CommentsFlyoutPanelPage'
import { CreateMeasurePage, SupportedModels } from '../../../../Shared/CreateMeasurePage'
import { ManageReviewDialogPage } from '../../../../Shared/ManageReviewDialogPage'
import { MeasuresPage } from '../../../../Shared/MeasuresPage'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { TestData } from '../../../../Shared/TestData'
import { Utilities } from '../../../../Shared/Utilities'

// MAT-10233 / MAT-10235 / MAT-10236 / MAT-10413 / MAT-10421 / MAT-10456 / MAT-10470 / MAT-10483:
// Enable after Commenting is available in TEST.
describe.skip('Measure commenting', { tags: ['@ui', '@reviewer'] }, () => {
    let readyMeasureName = ''
    let readyQdmMeasureName = ''
    let notReadyMeasureName = ''

    beforeEach(() => {
        const suffix = Date.now()
        readyMeasureName = `MeasureCommentsReady${suffix}`
        readyQdmMeasureName = `MeasureCommentsReadyQDM${suffix}`
        notReadyMeasureName = `MeasureCommentsNotReady${suffix}`
        CreateMeasurePage.CreateMeasureAPI(
            readyMeasureName,
            `MeasureCommentsReadyLibrary${suffix}`,
            SupportedModels.qiCore6,
            undefined,
            0
        )
        CreateMeasurePage.CreateMeasureAPI(
            readyQdmMeasureName,
            `MeasureCommentsReadyQDMLibrary${suffix}`,
            SupportedModels.QDM,
            undefined,
            1
        )
        CreateMeasurePage.CreateMeasureAPI(
            notReadyMeasureName,
            `MeasureCommentsNotReadyLibrary${suffix}`,
            SupportedModels.QDM,
            undefined,
            2
        )
        TestData.requestMeasureReview('READY_FOR_REVIEW', '', 0).its('status').should('eq', 201)
        TestData.requestMeasureReview('READY_FOR_REVIEW', '', 1).its('status').should('eq', 201)
    })

    afterEach(() => {
        return OktaLogin.releaseReviewer().then(() => {
            return Utilities.deleteMeasure(undefined, undefined, false, false, 0).then(() => {
                return Utilities.deleteMeasure(undefined, undefined, false, false, 1).then(() => {
                    return Utilities.deleteMeasure(undefined, undefined, false, false, 2)
                })
            })
        })
    })

    const openOwnedMeasure = (measureName: string, measureNumber: number): void => {
        OktaLogin.SessionLogin()
        cy.get(MeasuresPage.ownedMeasures).filter(':visible').first().click()
        MeasuresPage.searchForMeasureByName(measureName)
        MeasuresPage.openMeasureDetailsFromCurrentList(measureNumber)
    }

    const openAssignedMeasureComments = (): void => {
        OktaLogin.ReviewerLogin()
        MeasuresPage.openAllReviewsTab()
        MeasuresPage.searchForMeasureByName(readyMeasureName)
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
        MeasuresPage.searchForMeasureByName(readyMeasureName)
        MeasuresPage.openMeasureFromCurrentListWithExpectedAction('View')
        CommentsFlyoutPanelPage.open()
    }

    it('shows Comments for an owner when the measure is Ready for Review', () => {
        openOwnedMeasure(readyMeasureName, 0)
        CommentsFlyoutPanelPage.assertLinkVisible()
    })

    it('does not show Comments for an owner when the measure is not in review', () => {
        openOwnedMeasure(notReadyMeasureName, 2)
        CommentsFlyoutPanelPage.assertLinkAbsent()
    })

    it('shows the active Details subsection and the initial Ready for Review event', () => {
        openOwnedMeasure(readyMeasureName, 0)
        CommentsFlyoutPanelPage.open()
        CommentsFlyoutPanelPage.assertPanel(
            ['General', 'Details', 'CQL Editor', 'Population Criteria', 'Test Cases'],
            'Name, Version & ID'
        )
        CommentsFlyoutPanelPage.assertCurrentSubSection('Name, Version & ID')
        CommentsFlyoutPanelPage.toggleCurrentSubSection('Name, Version & ID')
        CommentsFlyoutPanelPage.assertReadyForReviewComment('Measure')
    })

    // MAT-10236
    describe('comment lifecycle', () => {
        const openReadyComments = (): void => {
            openOwnedMeasure(readyMeasureName, 0)
            CommentsFlyoutPanelPage.open()
        }

        const createComment = (comment: string): void => {
            CommentsFlyoutPanelPage.enterComment(comment)
            CommentsFlyoutPanelPage.addComment(comment)
            CommentsFlyoutPanelPage.assertComment(comment)
        }

        it('clears an unsaved comment and disables the composer controls when Cancel is selected', () => {
            openReadyComments()
            CommentsFlyoutPanelPage.enterComment('Measure comment to discard')
            CommentsFlyoutPanelPage.cancelComment('Measure comment to discard')
        })

        it('adds a comment with author and timestamp details to the active sub-section', () => {
            openReadyComments()
            createComment('Measure comment to add')
        })

        it('keeps the original comment text when an edit is cancelled', () => {
            const comment = 'Measure comment to keep'
            openReadyComments()
            createComment(comment)
            CommentsFlyoutPanelPage.cancelCommentEdit(comment, 'Discarded measure edit')
        })

        it('updates the comment text and displays the edited indicator after Save', () => {
            const comment = 'Measure comment to update'
            openReadyComments()
            createComment(comment)
            CommentsFlyoutPanelPage.saveCommentEdit(comment, 'Updated measure comment')
        })

        it('keeps the comment visible when deletion is cancelled', () => {
            const comment = 'Measure comment to retain'
            openReadyComments()
            createComment(comment)
            CommentsFlyoutPanelPage.cancelCommentDelete(comment)
        })

        it('removes the comment and displays the deletion toast after deletion is confirmed', () => {
            const comment = 'Measure comment to delete'
            openReadyComments()
            createComment(comment)
            CommentsFlyoutPanelPage.confirmCommentDelete(comment)
        })
    })

    // MAT-10456 / MAT-10483
    describe('reply threads', () => {
        const openCommentForReply = (comment: string): void => {
            openOwnedMeasure(readyMeasureName, 0)
            CommentsFlyoutPanelPage.open()
            CommentsFlyoutPanelPage.enterComment(comment)
            CommentsFlyoutPanelPage.addComment(comment)
        }

        const openQdmCommentForReply = (comment: string): void => {
            openOwnedMeasure(readyQdmMeasureName, 1)
            CommentsFlyoutPanelPage.open()
            CommentsFlyoutPanelPage.enterComment(comment)
            CommentsFlyoutPanelPage.addComment(comment)
        }

        const openAssignedCommentForReply = (comment: string): void => {
            openAssignedMeasureComments()
            CommentsFlyoutPanelPage.enterComment(comment)
            CommentsFlyoutPanelPage.addComment(comment)
        }

        it('closes the reply composer without saving a reply when Cancel is selected', () => {
            openCommentForReply('Measure comment for a cancelled reply')
            CommentsFlyoutPanelPage.cancelReply('Measure comment for a cancelled reply')
        })

        it('saves a reply beneath its parent comment', () => {
            openCommentForReply('Measure comment for a reply')
            CommentsFlyoutPanelPage.saveReply('Measure comment for a reply', 'Saved measure reply')
        })

        it('saves a reply beneath its parent comment for a QDM measure', () => {
            openQdmCommentForReply('QDM measure comment for a reply')
            CommentsFlyoutPanelPage.saveReply('QDM measure comment for a reply', 'Saved QDM measure reply')
        })

        it('saves a reply beneath its parent comment as an assigned reviewer', () => {
            openAssignedCommentForReply('Assigned reviewer measure comment for a reply')
            CommentsFlyoutPanelPage.saveReply(
                'Assigned reviewer measure comment for a reply',
                'Saved assigned reviewer measure reply'
            )
        })

        it('hides and re-displays every reply when the reply-count chip is toggled', () => {
            const comment = 'Measure comment with collapsible replies'
            const replies = ['First measure reply', 'Second measure reply']
            openCommentForReply(comment)
            replies.forEach((reply) => CommentsFlyoutPanelPage.saveReply(comment, reply))
            CommentsFlyoutPanelPage.assertRepliesAreCollapsible(comment, replies)
        })

        it('hides and re-displays every reply for a QDM measure when the reply-count chip is toggled', () => {
            const comment = 'QDM measure comment with collapsible replies'
            const replies = ['First QDM measure reply', 'Second QDM measure reply']
            openQdmCommentForReply(comment)
            replies.forEach((reply) => CommentsFlyoutPanelPage.saveReply(comment, reply))
            CommentsFlyoutPanelPage.assertRepliesAreCollapsible(comment, replies)
        })

        it('hides and re-displays every reply for an assigned reviewer when the reply-count chip is toggled', () => {
            const comment = 'Assigned reviewer measure comment with collapsible replies'
            const replies = ['First assigned reviewer measure reply', 'Second assigned reviewer measure reply']
            openAssignedCommentForReply(comment)
            replies.forEach((reply) => CommentsFlyoutPanelPage.saveReply(comment, reply))
            CommentsFlyoutPanelPage.assertRepliesAreCollapsible(comment, replies)
        })
    })

    // MAT-10470
    describe('sub-section expansion', () => {
        it('closes the Details sub-section when the General Review sub-section opens', () => {
            openOwnedMeasure(readyMeasureName, 0)
            CommentsFlyoutPanelPage.open()
            CommentsFlyoutPanelPage.assertSingleSubSectionExpansion(
                'Details',
                'Name, Version & ID',
                'General',
                'Review'
            )
        })

    })

    it('closes the measure Comments flyout with its close control', () => {
        openOwnedMeasure(readyMeasureName, 0)
        CommentsFlyoutPanelPage.open()
        CommentsFlyoutPanelPage.close()
    })

    it('closes the measure Comments flyout when its backdrop is clicked', () => {
        openOwnedMeasure(readyMeasureName, 0)
        CommentsFlyoutPanelPage.open()
        CommentsFlyoutPanelPage.closeWithBackdrop()
    })
})
