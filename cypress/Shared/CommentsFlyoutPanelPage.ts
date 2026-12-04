export class CommentsFlyoutPanelPage {
    public static readonly commentsLink = '[data-testid="review-comments-link"]'
    public static readonly panel = '[data-testid="comments-flyout"]'
    public static readonly closeButton = '[data-testid="comments-flyout-close"]'
    public static readonly input = '[data-testid="comments-flyout-input-rich-text-editor-content"]'
    public static readonly cancelButton = '[data-testid="comments-flyout-cancel"]'
    public static readonly addButton = '[data-testid="comments-flyout-add"]'
    public static readonly mainSectionSummary = '.comments-flyout-panel-accordion-summary'
    public static readonly subSection = '.comments-flyout-panel-subsection'
    public static readonly subSectionSummary = '.comments-flyout-panel-subsection-summary'
    public static readonly reviewSubSection = '[data-testid="comments-review-subsection"]'
    public static readonly readyForReviewComment = '[data-testid="ready-for-review-comment"]'
    public static readonly readyForReviewAuthor = '[data-testid="ready-for-review-comment-author"]'
    public static readonly readyForReviewDate = '[data-testid="ready-for-review-comment-date"]'
    public static readonly readyForReviewBody = '[data-testid="ready-for-review-comment-body"]'
    private static readonly commentBody = '.comments-flyout-panel-comment-body'
    private static readonly commentEntry = '[data-testid^="comment-"]'
    private static readonly commentThread = '[data-testid^="comment-thread-"]'
    private static readonly richTextContent = '[data-testid$="-rich-text-editor-content"]'
    private static readonly deleteDialog = '.comments-flyout-panel-delete-dialog'
    private static readonly deleteCancelButton = '[data-testid="delete-comment-cancel"]'
    private static readonly deleteConfirmButton = '[data-testid="delete-comment-confirm"]'
    private static readonly flyoutTotalCount = '[data-testid="comments-flyout-total-count"]'
    private static readonly moreActions = '[data-testid^="comment-more-actions-"], [data-testid^="reply-more-actions-"]'

    public static open(): void {
        cy.get(this.commentsLink).should('be.visible').click()
        cy.get(this.panel).should('be.visible')
    }

    public static assertLinkAbsent(): void {
        cy.get(this.commentsLink).should('not.exist')
    }

    public static assertLinkVisible(): void {
        cy.get(this.commentsLink).should('be.visible')
    }

    public static assertTotalCommentCount(total: number): void {
        const countLabel = `Comments (${total})`

        cy.get(this.commentsLink).should('have.text', countLabel)
        cy.get(this.flyoutTotalCount).should('have.text', countLabel)
    }

    public static assertMainSectionCommentCount(name: string, total: number): void {
        cy.get(`[data-testid="section-comment-count-${name}"]`).should('have.text', String(total))
    }

    public static assertSubSectionCommentCount(name: string, total: number): void {
        cy.get(`[data-testid="subsection-comment-count-${name}"]`).should('have.text', String(total))
    }

    public static assertReplyCountAbsent(comment: string): void {
        this.commentCard(comment)
            .closest(this.commentThread)
            .should('exist')
            .find('[data-testid^="comment-replies-count-"]')
            .should('not.exist')
    }

    public static assertPanel(sectionNames: string[], currentSection: string): void {
        cy.get(this.panel)
            .should('be.visible')
            .and('contain.text', 'Comments')
            .and('contain.text', `Add a comment to ${currentSection}`)
            .within(() => {
                sectionNames.forEach((sectionName) => {
                    cy.contains(this.mainSectionSummary, sectionName).should('be.visible')
                })
            })
        cy.get(this.cancelButton).should('be.disabled')
        cy.get(this.addButton).should('be.disabled')
    }

    public static enterComment(comment: string): void {
        cy.get(this.input).should('be.visible').type(comment)
        cy.get(this.cancelButton).should('be.enabled')
        cy.get(this.addButton).should('be.enabled')
    }

    public static cancelComment(comment: string): void {
        cy.get(this.cancelButton).should('be.enabled').click()
        cy.get(this.input).should('not.contain.text', comment)
        cy.get(this.cancelButton).should('be.disabled')
        cy.get(this.addButton).should('be.disabled')
    }

    public static addComment(comment: string): void {
        cy.get(this.addButton).should('be.enabled').click()
        cy.get(this.panel).should('be.visible')
        cy.get(this.input).should('not.contain.text', comment)
        cy.get(this.cancelButton).should('be.disabled')
        cy.get(this.addButton).should('be.disabled')
    }

    private static commentCard(comment: string): Cypress.Chainable<JQuery<HTMLElement>> {
        return cy
            .contains(this.commentBody, comment)
            .should('be.visible')
            .closest(this.commentEntry)
            .should('exist')
    }

    public static assertComment(comment: string): void {
        this.commentCard(comment).within(() => {
            cy.get('.comments-flyout-panel-comment-author').invoke('text').should('match', /\S/)
            cy.get('.comments-flyout-panel-comment-date')
                .invoke('text')
                .should('match', /\w{3}\s+\d{1,2},\s+\d{4}/)
        })
    }

    public static openCommentEditor(comment: string): void {
        this.commentCard(comment).within(() => {
            cy.get('[data-testid^="comment-more-actions-"]').should('be.visible').click()
            cy.get('[aria-label="Edit comment"]').should('be.visible').click()
        })
        cy.get('[data-testid^="comment-editor-"]').find(this.richTextContent).should('be.visible')
    }

    public static cancelCommentEdit(comment: string, draft: string): void {
        this.openCommentEditor(comment)
        cy.get('[data-testid^="comment-editor-"]').find(this.richTextContent).clear().type(draft)
        cy.get('[data-testid^="comment-edit-cancel-"]').should('be.enabled').click()
        this.commentCard(comment).should('contain.text', comment).and('not.contain.text', draft)
    }

    public static saveCommentEdit(comment: string, updatedComment: string): void {
        this.openCommentEditor(comment)
        cy.get('[data-testid^="comment-editor-"]')
            .find(this.richTextContent)
            .clear()
            .type(updatedComment)
        cy.get('[data-testid^="comment-edit-save-"]').should('be.enabled').click()
        this.commentCard(updatedComment).within(() => {
            cy.get('[data-testid^="comment-edited-"]').should('have.text', '(edited)')
        })
    }

    public static openDeleteCommentDialog(comment: string): void {
        let targetType: 'comment' | 'reply' = 'comment'

        this.commentCard(comment).within(() => {
            cy.get(this.moreActions)
                .should('be.visible')
                .then(($moreActions) => {
                    const isReply = $moreActions.attr('data-testid')?.startsWith('reply-more-actions-')
                    targetType = isReply ? 'reply' : 'comment'
                    const deleteAction = isReply
                        ? '[data-testid^="reply-delete-"]'
                        : '[data-testid^="comment-delete-"]'

                    cy.wrap($moreActions).click()
                    cy.get(deleteAction).should('be.visible').click()
                })
        })
        cy.get(this.deleteDialog)
            .should('be.visible')
            .and(($dialog) => expect($dialog).to.contain(`Delete this ${targetType}?`))
            .and('contain.text', 'This action cannot be undone.')
    }

    public static cancelCommentDelete(comment: string): void {
        this.openDeleteCommentDialog(comment)
        cy.get(this.deleteCancelButton).should('be.enabled').click()
        cy.get(this.deleteDialog).should('not.exist')
        this.commentCard(comment).should('contain.text', comment)
    }

    public static confirmCommentDelete(comment: string, entity: 'comment' | 'reply' = 'comment'): void {
        this.openDeleteCommentDialog(comment)
        cy.get(this.deleteConfirmButton).should('be.enabled').click()
        cy.get(this.deleteDialog).should('not.exist')
        cy.contains(this.commentBody, comment).should('not.exist')
        cy.contains('[role="alert"]', `${entity === 'reply' ? 'Reply' : 'Comment'} has been deleted`).should('be.visible')
    }

    public static confirmCommentDeleteWithReplies(
        comment: string,
        reply: string,
        expectedAuthor: string
    ): void {
        this.openDeleteCommentDialog(comment)
        cy.get(this.deleteConfirmButton).should('be.enabled').click()
        cy.get(this.deleteDialog).should('not.exist')
        cy.contains('[role="alert"]', 'Comment has been deleted').should('be.visible')

        cy.contains(this.commentBody, reply)
            .should('be.visible')
            .closest(this.commentThread)
            .should('exist')
            .within(() => {
                cy.contains(this.commentBody, comment).should('not.exist')
                cy.contains(this.commentBody, 'This comment has been deleted')
                    .closest(this.commentEntry)
                    .within(() => {
                        cy.get('.comments-flyout-panel-comment-author').should('have.text', expectedAuthor)
                        cy.get('.comments-flyout-panel-comment-date')
                            .invoke('text')
                            .should('match', /\w{3}\s+\d{1,2},\s+\d{4}/)
                        cy.get('[data-testid^="comment-edited-"]').should('not.exist')
                        cy.get('[data-testid^="comment-more-actions-"]').should('not.exist')
                        cy.get('[data-testid^="comment-reply-"]').should('be.visible')
                    })
            })
    }

    public static openReplyComposer(comment: string): void {
        this.commentCard(comment)
            .closest(this.commentThread)
            .should('exist')
            .within(() => {
            cy.get('[data-testid^="comment-reply-"]').should('be.visible').click()
            cy.get('[data-testid^="reply-composer-"]').should('be.visible')
            })
        cy.get('[data-testid^="reply-save-"]').should('be.disabled')
    }

    public static cancelReply(comment: string): void {
        this.openReplyComposer(comment)
        cy.get('[data-testid^="reply-cancel-"]').should('be.enabled').click()
        cy.get('[data-testid^="reply-composer-"]').should('not.exist')
    }

    public static saveReply(comment: string, reply: string): void {
        this.openReplyComposer(comment)
        cy.get('[data-testid^="reply-input-"]').find(this.richTextContent).should('be.visible').type(reply)
        cy.get('[data-testid^="reply-save-"]').should('be.enabled').click()
        this.commentCard(comment).closest(this.commentThread).contains(this.commentBody, reply).should('be.visible')
    }

    public static assertRepliesAreCollapsible(comment: string, replies: string[]): void {
        this.commentCard(comment)
            .closest(this.commentThread)
            .should('exist')
            .within(() => {
                cy.get('[data-testid^="comment-replies-count-"]')
                    .should('have.attr', 'aria-expanded', 'true')
                    .and('contain.text', `${replies.length} ${replies.length === 1 ? 'Reply' : 'Replies'}`)
                    .click()
                    .should('have.attr', 'aria-expanded', 'false')
                replies.forEach((reply) => cy.contains(this.commentBody, reply).should('not.exist'))
                cy.get('[data-testid^="comment-replies-count-"]')
                    .click()
                    .should('have.attr', 'aria-expanded', 'true')
                replies.forEach((reply) => cy.contains(this.commentBody, reply).should('be.visible'))
            })
    }

    public static assertCurrentSubSection(name: string): void {
        cy.contains(this.subSectionSummary, name)
            .should('be.visible')
            .closest(this.subSection)
            .should('have.css', 'border-left-width', '3px')
    }

    public static toggleCurrentSubSection(name: string): void {
        cy.contains(this.subSectionSummary, name)
            .should('be.visible')
            .then(($summary) => {
                if ($summary.attr('aria-expanded') !== 'true') {
                    cy.wrap($summary).click()
                }
            })
            .should('have.attr', 'aria-expanded', 'true')
            .click()
            .should('have.attr', 'aria-expanded', 'false')
            .click()
            .should('have.attr', 'aria-expanded', 'true')
    }

    public static expandMainSection(name: string): void {
        cy.contains(this.mainSectionSummary, name)
            .should('be.visible')
            .then(($summary) => {
                if ($summary.attr('aria-expanded') !== 'true') {
                    cy.wrap($summary).click()
                }
            })
    }

    public static assertSingleSubSectionExpansion(
        currentMainSection: string,
        currentSubSection: string,
        nextMainSection: string,
        nextSubSection: string
    ): void {
        this.expandMainSection(nextMainSection)
        cy.contains(this.subSectionSummary, currentSubSection).should('have.attr', 'aria-expanded', 'true')
        cy.contains(this.subSectionSummary, nextSubSection)
            .should('be.visible')
            .click()
            .should('have.attr', 'aria-expanded', 'true')
        cy.contains(this.subSectionSummary, currentSubSection).should('have.attr', 'aria-expanded', 'false')
        cy.contains(this.mainSectionSummary, currentMainSection).should('have.attr', 'aria-expanded', 'false')
        cy.contains(this.mainSectionSummary, nextMainSection).should('have.attr', 'aria-expanded', 'true')
    }

    public static assertSubSectionReplacement(
        mainSection: string,
        currentSubSection: string,
        nextSubSection: string
    ): void {
        this.expandMainSection(mainSection)
        cy.contains(this.subSectionSummary, currentSubSection).should('have.attr', 'aria-expanded', 'true')
        cy.contains(this.subSectionSummary, nextSubSection)
            .should('be.visible')
            .click()
            .should('have.attr', 'aria-expanded', 'true')
        cy.contains(this.subSectionSummary, currentSubSection).should('have.attr', 'aria-expanded', 'false')
        cy.contains(this.mainSectionSummary, mainSection).should('have.attr', 'aria-expanded', 'true')
    }

    public static assertReadyForReviewComment(entity: 'Measure' | 'Library', expectedAuthor?: string): void {
        this.expandMainSection('General')
        cy.get(this.reviewSubSection)
            .should('be.visible')
            .find(this.subSectionSummary)
            .should('be.visible')
            .then(($summary) => {
                if ($summary.attr('aria-expanded') !== 'true') {
                    cy.wrap($summary).click()
                }
            })
            .should('have.attr', 'aria-expanded', 'true')
        cy.get(this.readyForReviewComment).should('be.visible')
        if (expectedAuthor) {
            cy.get(this.readyForReviewAuthor).should('have.text', expectedAuthor)
        } else {
            cy.get(this.readyForReviewAuthor).invoke('text').should('match', /\S/)
        }
        cy.get(this.readyForReviewDate)
            .invoke('text')
            .then((timestamp) => {
                expect(timestamp.trim(), 'Ready for Review timestamp').to.match(
                    /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2},\s+\d{4},\s+\d{1,2}:\d{2}\s+(AM|PM)$/
                )
            })
        cy.get(this.readyForReviewBody).should('have.text', `${entity} marked as Ready for Review`)
    }

    public static close(): void {
        cy.get(this.closeButton).should('be.visible').click()
        cy.get(this.panel).should('not.exist')
    }

    public static closeWithBackdrop(): void {
        cy.get('.MuiBackdrop-root').should('be.visible').click('topLeft')
        cy.get(this.panel).should('not.exist')
        cy.get('.MuiBackdrop-root').should('not.exist')
    }
}
