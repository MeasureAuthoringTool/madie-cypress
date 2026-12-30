import { CommentsFlyoutPanelPage } from '../../../../Shared/CommentsFlyoutPanelPage'
import { CreateMeasurePage, SupportedModels } from '../../../../Shared/CreateMeasurePage'
import { MeasuresPage } from '../../../../Shared/MeasuresPage'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { TestData } from '../../../../Shared/TestData'
import { Utilities } from '../../../../Shared/Utilities'

// MAT-10236 / MAT-10470 QDM and shared-editor parity. Enable after Commenting is available in TEST.
describe.skip('Measure commenting parity', { tags: ['@ui', '@reviewer'] }, () => {
    let measureName = ''

    beforeEach(() => {
        const suffix = Date.now()
        measureName = `MeasureCommentsParityQDM${suffix}`
        CreateMeasurePage.CreateMeasureAPI(
            measureName,
            `MeasureCommentsParityQDMLibrary${suffix}`,
            SupportedModels.QDM,
            undefined,
            0
        )
        TestData.requestMeasureReview('READY_FOR_REVIEW', '', 0).its('status').should('eq', 201)
        return TestData.readMeasureId(0).then((measureId) => {
            return TestData.requestSharePermissions('measure', 'GRANT', measureId, OktaLogin.getUser(true))
                .its('status')
                .should('eq', 200)
        })
    })

    afterEach(() => Utilities.deleteMeasure(undefined, undefined, false, false, 0))

    const openOwnedComments = (): void => {
        OktaLogin.SessionLogin()
        cy.get(MeasuresPage.ownedMeasures).filter(':visible').first().click()
        MeasuresPage.searchForMeasureByName(measureName)
        MeasuresPage.openMeasureDetailsFromCurrentList(0)
        CommentsFlyoutPanelPage.open()
    }

    const openSharedEditorComments = (): void => {
        OktaLogin.AltLogin()
        cy.get(MeasuresPage.sharedMeasures).filter(':visible').first().click()
        MeasuresPage.searchForMeasureByName(measureName)
        MeasuresPage.openMeasureDetailsFromCurrentList(0)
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
        it('closes the QDM Details sub-section when the General Review sub-section opens', () => {
            openOwnedComments()
            CommentsFlyoutPanelPage.assertSingleSubSectionExpansion(
                'Details',
                'Name, Version & ID',
                'General',
                'Review'
            )
        })
    })
})
