import { CommentsFlyoutPanelPage } from '../../../../Shared/CommentsFlyoutPanelPage'
import { CQLLibrariesPage } from '../../../../Shared/CQLLibrariesPage'
import { CQLLibraryPage } from '../../../../Shared/CQLLibraryPage'
import { SupportedModels } from '../../../../Shared/CreateMeasurePage'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { TestData } from '../../../../Shared/TestData'
import { Utilities } from '../../../../Shared/Utilities'

// MAT-10467 / MAT-10470 QDM and shared-editor parity. Enable after Commenting is available in TEST.
describe.skip('Library commenting parity', { tags: ['@ui', '@reviewer'] }, () => {
    let libraryName = ''

    beforeEach(() => {
        libraryName = `LibraryCommentsParityQDM${Date.now()}`
        CQLLibraryPage.createLibraryAPI(libraryName, SupportedModels.QDM, { libraryNumber: 0 })
        TestData.requestCqlLibraryReview('READY_FOR_REVIEW', '', 0).its('status').should('eq', 201)
        return TestData.readCqlLibraryId(0).then((libraryId) => {
            return TestData.requestSharePermissions('library', 'GRANT', libraryId, OktaLogin.getUser(true))
                .its('status')
                .should('eq', 200)
        })
    })

    afterEach(() => Utilities.deleteLibrary(undefined, false, 0))

    const openOwnedComments = (): void => {
        OktaLogin.SessionLogin()
        CQLLibrariesPage.openLibrariesList()
        CQLLibrariesPage.searchForLibraryByName(libraryName)
        CQLLibrariesPage.openLibraryDetailsFromCurrentList(0)
        CommentsFlyoutPanelPage.open()
    }

    const openSharedEditorComments = (): void => {
        OktaLogin.AltLogin()
        CQLLibrariesPage.openLibrariesList()
        cy.get(CQLLibraryPage.sharedLibrariesTab).filter(':visible').first().click()
        CQLLibrariesPage.searchForLibraryByName(libraryName)
        CQLLibrariesPage.openLibraryDetailsFromCurrentList(0)
        CommentsFlyoutPanelPage.open()
    }

    const assertCommentLifecycle = (openComments: () => void, actor: string): void => {
        it(`adds a QDM comment as ${actor}`, () => {
            const comment = `QDM comment added by ${actor}`
            openComments()
            CommentsFlyoutPanelPage.enterComment(comment)
            CommentsFlyoutPanelPage.addComment(comment)
            CommentsFlyoutPanelPage.assertComment(comment)
        })

        it(`updates a QDM comment as ${actor}`, () => {
            const comment = `QDM comment edited by ${actor}`
            openComments()
            CommentsFlyoutPanelPage.enterComment(comment)
            CommentsFlyoutPanelPage.addComment(comment)
            CommentsFlyoutPanelPage.saveCommentEdit(comment, `Updated ${comment}`)
        })

        it(`deletes a QDM comment as ${actor}`, () => {
            const comment = `QDM comment deleted by ${actor}`
            openComments()
            CommentsFlyoutPanelPage.enterComment(comment)
            CommentsFlyoutPanelPage.addComment(comment)
            CommentsFlyoutPanelPage.confirmCommentDelete(comment)
        })
    }

    describe('QDM comment lifecycle', () => {
        assertCommentLifecycle(openOwnedComments, 'the owner')
        assertCommentLifecycle(openSharedEditorComments, 'a shared editor')
    })

    describe('QDM sub-section expansion', () => {
        it('closes the QDM Library sub-section when the General Review sub-section opens', () => {
            openOwnedComments()
            CommentsFlyoutPanelPage.assertSingleSubSectionExpansion('Library', 'Library', 'General', 'Review')
        })
    })
})
