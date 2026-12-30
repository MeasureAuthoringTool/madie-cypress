import { CommentsFlyoutPanelPage } from '../../../../Shared/CommentsFlyoutPanelPage'
import { CQLLibrariesPage } from '../../../../Shared/CQLLibrariesPage'
import { CQLLibraryPage } from '../../../../Shared/CQLLibraryPage'
import { SupportedModels } from '../../../../Shared/CreateMeasurePage'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { TestData } from '../../../../Shared/TestData'
import { Utilities } from '../../../../Shared/Utilities'

// MAT-10239 / MAT-10469: Enable after Commenting is available in TEST.
describe.skip('Library comment counts and retained reply threads', { tags: ['@ui', '@reviewer'] }, () => {
    let fhirLibraryName = ''
    let qdmLibraryName = ''

    beforeEach(() => {
        const suffix = Date.now()
        fhirLibraryName = `LibraryCommentCountsFHIR${suffix}`
        qdmLibraryName = `LibraryCommentCountsQDM${suffix}`
        CQLLibraryPage.createLibraryAPI(fhirLibraryName, SupportedModels.FHIR, { libraryNumber: 0 })
        CQLLibraryPage.createLibraryAPI(qdmLibraryName, SupportedModels.QDM, { libraryNumber: 1 })
        TestData.requestCqlLibraryReview('READY_FOR_REVIEW', '', 0).its('status').should('eq', 201)
        TestData.requestCqlLibraryReview('READY_FOR_REVIEW', '', 1).its('status').should('eq', 201)
    })

    afterEach(() => {
        return Utilities.deleteLibrary(undefined, false, 0).then(() => Utilities.deleteLibrary(undefined, false, 1))
    })

    const openComments = (libraryName: string, libraryNumber: number): void => {
        OktaLogin.SessionLogin()
        CQLLibrariesPage.openLibrariesList()
        CQLLibrariesPage.searchForLibraryByName(libraryName)
        CQLLibrariesPage.openLibraryDetailsFromCurrentList(libraryNumber)
        CommentsFlyoutPanelPage.open()
    }

    const addComment = (comment: string): void => {
        CommentsFlyoutPanelPage.enterComment(comment)
        CommentsFlyoutPanelPage.addComment(comment)
        CommentsFlyoutPanelPage.assertComment(comment)
    }

    // MAT-10239
    describe('comment counts', () => {
        it('shows the initial Ready for Review note in the total and General section count', () => {
            openComments(fhirLibraryName, 0)
            CommentsFlyoutPanelPage.assertTotalCommentCount(1)
            CommentsFlyoutPanelPage.assertMainSectionCommentCount('General', 1)
            const mainSections = ['Library']
            mainSections.forEach((section) => {
                CommentsFlyoutPanelPage.assertMainSectionCommentCount(section, 0)
            })
        })

        it('updates FHIR library totals and section counts when a comment is added', () => {
            const comment = 'FHIR library counted comment'
            openComments(fhirLibraryName, 0)
            addComment(comment)
            CommentsFlyoutPanelPage.assertTotalCommentCount(2)
            CommentsFlyoutPanelPage.assertMainSectionCommentCount('Library', 1)
            CommentsFlyoutPanelPage.assertSubSectionCommentCount('Library', 1)
            CommentsFlyoutPanelPage.assertReplyCountAbsent(comment)
        })

        it('increments FHIR library totals and section counts when a reply is added', () => {
            const comment = 'FHIR library comment with reply'
            const reply = 'FHIR library counted reply'
            openComments(fhirLibraryName, 0)
            addComment(comment)
            CommentsFlyoutPanelPage.saveReply(comment, reply)
            CommentsFlyoutPanelPage.assertTotalCommentCount(3)
            CommentsFlyoutPanelPage.assertMainSectionCommentCount('Library', 2)
            CommentsFlyoutPanelPage.assertSubSectionCommentCount('Library', 2)
            CommentsFlyoutPanelPage.assertRepliesAreCollapsible(comment, [reply])
        })

        it('decrements FHIR library totals and section counts when a reply is deleted', () => {
            const comment = 'FHIR library comment before reply deletion'
            const reply = 'FHIR library reply to delete'
            openComments(fhirLibraryName, 0)
            addComment(comment)
            CommentsFlyoutPanelPage.saveReply(comment, reply)
            CommentsFlyoutPanelPage.confirmCommentDelete(reply, 'reply')
            CommentsFlyoutPanelPage.assertTotalCommentCount(2)
            CommentsFlyoutPanelPage.assertMainSectionCommentCount('Library', 1)
            CommentsFlyoutPanelPage.assertSubSectionCommentCount('Library', 1)
        })

        it('decrements FHIR library totals and section counts when a comment is deleted', () => {
            const comment = 'FHIR library comment to delete'
            openComments(fhirLibraryName, 0)
            addComment(comment)
            CommentsFlyoutPanelPage.confirmCommentDelete(comment)
            CommentsFlyoutPanelPage.assertTotalCommentCount(1)
            CommentsFlyoutPanelPage.assertMainSectionCommentCount('Library', 0)
        })

        it('counts a comment and reply for a QDM library', () => {
            const comment = 'QDM library counted comment'
            const reply = 'QDM library counted reply'
            openComments(qdmLibraryName, 1)
            addComment(comment)
            CommentsFlyoutPanelPage.saveReply(comment, reply)
            CommentsFlyoutPanelPage.assertTotalCommentCount(3)
            CommentsFlyoutPanelPage.assertMainSectionCommentCount('Library', 2)
            CommentsFlyoutPanelPage.assertSubSectionCommentCount('Library', 2)
        })
    })

    // MAT-10469
    describe('deleting comments with replies', () => {
        const assertDeletedParentRetainsReply = (libraryName: string, libraryNumber: number, model: string): void => {
            const comment = `${model} library parent comment`
            const reply = `${model} library retained reply`
            openComments(libraryName, libraryNumber)
            addComment(comment)
            CommentsFlyoutPanelPage.saveReply(comment, reply)
            TestData.getAccountDisplayName(OktaLogin.getUser(false)).then((author) => {
                CommentsFlyoutPanelPage.confirmCommentDeleteWithReplies(comment, reply, author)
            })
            CommentsFlyoutPanelPage.assertCurrentSubSection('Library')
        }

        it('replaces a deleted FHIR library parent comment while retaining its reply', () => {
            assertDeletedParentRetainsReply(fhirLibraryName, 0, 'FHIR')
        })

        it('replaces a deleted QDM library parent comment while retaining its reply', () => {
            assertDeletedParentRetainsReply(qdmLibraryName, 1, 'QDM')
        })
    })
})
