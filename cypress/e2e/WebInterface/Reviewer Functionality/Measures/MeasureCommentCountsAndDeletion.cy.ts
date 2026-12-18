import { CommentsFlyoutPanelPage } from '../../../../Shared/CommentsFlyoutPanelPage'
import { CreateMeasurePage, SupportedModels } from '../../../../Shared/CreateMeasurePage'
import { MeasuresPage } from '../../../../Shared/MeasuresPage'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { TestData } from '../../../../Shared/TestData'
import { Utilities } from '../../../../Shared/Utilities'

// MAT-10239 / MAT-10465: Enable after Commenting is available in TEST.
describe.skip('Measure comment counts and retained reply threads', { tags: ['@ui', '@reviewer'] }, () => {
    let fhirMeasureName = ''
    let qdmMeasureName = ''

    beforeEach(() => {
        const suffix = Date.now()
        fhirMeasureName = `MeasureCommentCountsFHIR${suffix}`
        qdmMeasureName = `MeasureCommentCountsQDM${suffix}`
        CreateMeasurePage.CreateMeasureAPI(
            fhirMeasureName,
            `MeasureCommentCountsFHIRLibrary${suffix}`,
            SupportedModels.qiCore6,
            undefined,
            0
        )
        CreateMeasurePage.CreateMeasureAPI(
            qdmMeasureName,
            `MeasureCommentCountsQDMLibrary${suffix}`,
            SupportedModels.QDM,
            undefined,
            1
        )
        TestData.requestMeasureReview('READY_FOR_REVIEW', '', 0).its('status').should('eq', 201)
        TestData.requestMeasureReview('READY_FOR_REVIEW', '', 1).its('status').should('eq', 201)
    })

    afterEach(() => {
        return Utilities.deleteMeasure(undefined, undefined, false, false, 0).then(() => {
            return Utilities.deleteMeasure(undefined, undefined, false, false, 1)
        })
    })

    const openComments = (measureName: string, measureNumber: number): void => {
        OktaLogin.SessionLogin()
        cy.get(MeasuresPage.ownedMeasures).filter(':visible').first().click()
        MeasuresPage.searchForMeasureByName(measureName)
        MeasuresPage.openMeasureDetailsFromCurrentList(measureNumber)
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
            openComments(fhirMeasureName, 0)
            CommentsFlyoutPanelPage.assertTotalCommentCount(1)
            CommentsFlyoutPanelPage.assertMainSectionCommentCount('General', 1)
            const mainSections = ['Details', 'CQL Editor', 'Population Criteria', 'Test Cases']
            mainSections.forEach((section) => {
                CommentsFlyoutPanelPage.assertMainSectionCommentCount(section, 0)
            })
        })

        it('updates FHIR measure totals and section counts when a comment is added', () => {
            const comment = 'FHIR measure counted comment'
            openComments(fhirMeasureName, 0)
            addComment(comment)
            CommentsFlyoutPanelPage.assertTotalCommentCount(2)
            CommentsFlyoutPanelPage.assertMainSectionCommentCount('Details', 1)
            CommentsFlyoutPanelPage.assertSubSectionCommentCount('Name, Version & ID', 1)
            CommentsFlyoutPanelPage.assertReplyCountAbsent(comment)
        })

        it('increments FHIR measure totals and section counts when a reply is added', () => {
            const comment = 'FHIR measure comment with reply'
            const reply = 'FHIR measure counted reply'
            openComments(fhirMeasureName, 0)
            addComment(comment)
            CommentsFlyoutPanelPage.saveReply(comment, reply)
            CommentsFlyoutPanelPage.assertTotalCommentCount(3)
            CommentsFlyoutPanelPage.assertMainSectionCommentCount('Details', 2)
            CommentsFlyoutPanelPage.assertSubSectionCommentCount('Name, Version & ID', 2)
            CommentsFlyoutPanelPage.assertRepliesAreCollapsible(comment, [reply])
        })

        it('decrements FHIR measure totals and section counts when a reply is deleted', () => {
            const comment = 'FHIR measure comment before reply deletion'
            const reply = 'FHIR measure reply to delete'
            openComments(fhirMeasureName, 0)
            addComment(comment)
            CommentsFlyoutPanelPage.saveReply(comment, reply)
            CommentsFlyoutPanelPage.confirmCommentDelete(reply, 'reply')
            CommentsFlyoutPanelPage.assertTotalCommentCount(2)
            CommentsFlyoutPanelPage.assertMainSectionCommentCount('Details', 1)
            CommentsFlyoutPanelPage.assertSubSectionCommentCount('Name, Version & ID', 1)
        })

        it('decrements FHIR measure totals and section counts when a comment is deleted', () => {
            const comment = 'FHIR measure comment to delete'
            openComments(fhirMeasureName, 0)
            addComment(comment)
            CommentsFlyoutPanelPage.confirmCommentDelete(comment)
            CommentsFlyoutPanelPage.assertTotalCommentCount(1)
            CommentsFlyoutPanelPage.assertMainSectionCommentCount('Details', 0)
        })

        it('counts a comment and reply for a QDM measure', () => {
            const comment = 'QDM measure counted comment'
            const reply = 'QDM measure counted reply'
            openComments(qdmMeasureName, 1)
            addComment(comment)
            CommentsFlyoutPanelPage.saveReply(comment, reply)
            CommentsFlyoutPanelPage.assertTotalCommentCount(3)
            CommentsFlyoutPanelPage.assertMainSectionCommentCount('Details', 2)
            CommentsFlyoutPanelPage.assertSubSectionCommentCount('Name, Version & ID', 2)
        })
    })

    // MAT-10465
    describe('deleting comments with replies', () => {
        const assertDeletedParentRetainsReply = (measureName: string, measureNumber: number, model: string): void => {
            const comment = `${model} measure parent comment`
            const reply = `${model} measure retained reply`
            openComments(measureName, measureNumber)
            addComment(comment)
            CommentsFlyoutPanelPage.saveReply(comment, reply)
            TestData.getAccountDisplayName(OktaLogin.getUser(false)).then((author) => {
                CommentsFlyoutPanelPage.confirmCommentDeleteWithReplies(comment, reply, author)
            })
            CommentsFlyoutPanelPage.assertCurrentSubSection('Name, Version & ID')
        }

        it('replaces a deleted FHIR measure parent comment while retaining its reply', () => {
            assertDeletedParentRetainsReply(fhirMeasureName, 0, 'FHIR')
        })

        it('replaces a deleted QDM measure parent comment while retaining its reply', () => {
            assertDeletedParentRetainsReply(qdmMeasureName, 1, 'QDM')
        })
    })
})
