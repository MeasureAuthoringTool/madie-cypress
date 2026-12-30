import { AdminUserProfilePage } from '../../../../Shared/AdminUserProfilePage'
import { CreateMeasurePage } from '../../../../Shared/CreateMeasurePage'
import { EditMeasurePage } from '../../../../Shared/EditMeasurePage'
import { MeasureCQL } from '../../../../Shared/MeasureCQL'
import { MeasureGroupPage } from '../../../../Shared/MeasureGroupPage'
import { MeasuresPage } from '../../../../Shared/MeasuresPage'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { TestData } from '../../../../Shared/TestData'
import { TestCasesPage } from '../../../../Shared/TestCasesPage'
import { Utilities } from '../../../../Shared/Utilities'

let profileUser = ''
let measureName = ''
let cqlLibraryName = ''

describe('Admin user profile measure actions', { tags: ['@ui', '@admin'] }, () => {
    beforeEach(() => {
        const uniqueSuffix = Date.now()
        measureName = `AdminProfileActions${uniqueSuffix}`
        cqlLibraryName = `AdminProfileActionsLib${uniqueSuffix}`
        profileUser = OktaLogin.getUser(false)
        expect(profileUser, 'measure owner').not.to.be.empty

        const measureCql = MeasureCQL.CQL_For_Cohort
        CreateMeasurePage.CreateQICoreMeasureAPI(measureName, cqlLibraryName, measureCql)
        TestData.saveMeasureCql(`${measureCql}\n`).then((response) => {
            TestData.expectSavedMeasureCql(response)
        })
        MeasureGroupPage.CreateCohortMeasureGroupAPI()

        OktaLogin.AdminLogin()
        AdminUserProfilePage.openUserProfile(profileUser)
        AdminUserProfilePage.openMeasuresTab(MeasuresPage.ownedMeasures)
    })

    afterEach(() => {
        Utilities.deleteMeasure()
    })
    ;[
        { name: 'Owned Measures', selector: MeasuresPage.ownedMeasures },
        { name: 'Shared Measures', selector: MeasuresPage.sharedMeasures }
    ].forEach(({ name, selector }) => {
        it(`disables measure actions when no ${name} are selected`, () => {
            cy.get(selector).click()
            cy.get(selector).should('have.attr', 'aria-selected', 'true')
            cy.get(AdminUserProfilePage.measuresTable).should('be.visible')

            AdminUserProfilePage.assertDisabledAction(
                AdminUserProfilePage.exportButton,
                AdminUserProfilePage.exportTooltip,
                'Select a measure to export'
            )
            AdminUserProfilePage.assertDisabledAction(
                AdminUserProfilePage.humanReadableButton,
                AdminUserProfilePage.humanReadableTooltip,
                'Select a measure to view human readable'
            )
            AdminUserProfilePage.assertDisabledAction(
                AdminUserProfilePage.compareVersionsButton,
                AdminUserProfilePage.compareVersionsTooltip,
                'Select 2 instances within the same measure set to compare measure versions'
            )
            AdminUserProfilePage.assertDisabledAction(
                AdminUserProfilePage.historyButton,
                AdminUserProfilePage.historyTooltip,
                'Select a measure to view history'
            )
        })
    })

    it('opens Human Readable for one selected Owned Measure', () => {
        cy.get(MeasuresPage.ownedMeasures).click()
        AdminUserProfilePage.selectMeasureByName(measureName)

        cy.get(AdminUserProfilePage.humanReadableButton).should('be.enabled').click()
        cy.get(EditMeasurePage.humanReadablePopup).should('be.visible').and('contain.text', 'Human Readable')
    })

    it('opens Measure History for one selected Owned Measure', () => {
        cy.get(MeasuresPage.ownedMeasures).click()
        AdminUserProfilePage.selectMeasureByName(measureName)

        cy.get(AdminUserProfilePage.historyButton).should('be.enabled').click()
        cy.get('[data-testid="measure-history-header"]').should('be.visible')
    })

    it('opens the FHIR export modal with Executable Export selected by default', () => {
        cy.get(MeasuresPage.ownedMeasures).click()
        AdminUserProfilePage.selectMeasureByName(measureName)

        cy.get(AdminUserProfilePage.exportButton).should('be.enabled').click()
        cy.get(MeasuresPage.exportDialog).should('be.visible').and('contain.text', 'Export Measure - FHIR')
        cy.get(MeasuresPage.executableExportOption).find('input').should('be.checked')
        cy.get(MeasuresPage.executableExportOption)
            .should('contain.text', 'includes NPM libraries')
            .and('contain.text', 'ELM JSON/XML data includes applicable info, warning or error messages')
        MeasuresPage.selectExportOption(true)
        cy.get(MeasuresPage.publishableExportOption)
            .should('contain.text', 'excludes NPM libraries')
            .and('contain.text', 'Only includes libraries from MADiE namespace. No libraries from npm are provided')
    })

    it('exports one selected Owned Measure and records the Admin attribution', () => {
        cy.get(MeasuresPage.ownedMeasures).click()
        AdminUserProfilePage.selectMeasureByName(measureName)

        cy.get(AdminUserProfilePage.exportButton).should('be.enabled').click()
        MeasuresPage.selectExportOption()
        const exportRequest = MeasuresPage.interceptExportRequest()
        MeasuresPage.submitExport()
        MeasuresPage.waitForExportRequest(exportRequest, 60000)
        cy.get(MeasuresPage.exportFinishedCheck, { timeout: 60000 }).should('be.visible')
        cy.get(TestCasesPage.successMsg).should('contain.text', 'Measure exported successfully')
        cy.get(TestCasesPage.QDMTcDiscardChangesButton).click()

        cy.get(AdminUserProfilePage.historyButton).should('be.enabled').click()
        cy.get(MeasuresPage.userActionRow).should('contain.text', 'EXPORTED_MEASURE')
        cy.get(MeasuresPage.additionalActionRow).should('contain.text', 'by MADiE Admin')
    })

    it('exports one selected Owned Measure for publishing', () => {
        cy.get(MeasuresPage.ownedMeasures).click()
        AdminUserProfilePage.selectMeasureByName(measureName)

        cy.get(AdminUserProfilePage.exportButton).should('be.enabled').click()
        MeasuresPage.selectExportOption(true)
        const exportRequest = MeasuresPage.interceptExportRequest()
        MeasuresPage.submitExport()
        MeasuresPage.waitForExportRequest(exportRequest, 60000)
        cy.get(MeasuresPage.exportFinishedCheck, { timeout: 60000 }).should('be.visible')
        cy.get(TestCasesPage.successMsg).should('contain.text', 'Measure exported successfully')
    })
})

describe('Admin user profile unrelated Owned Measure selections', { tags: ['@ui', '@admin'] }, () => {
    let firstMeasureName = ''
    let secondMeasureName = ''
    let firstLibraryName = ''
    let secondLibraryName = ''
    let profileOwner = ''

    beforeEach(() => {
        const uniqueSuffix = Date.now()
        firstMeasureName = `AdminProfileUnrelatedOne${uniqueSuffix}`
        secondMeasureName = `AdminProfileUnrelatedTwo${uniqueSuffix}`
        firstLibraryName = `AdminProfileUnrelatedLibOne${uniqueSuffix}`
        secondLibraryName = `AdminProfileUnrelatedLibTwo${uniqueSuffix}`
        profileOwner = OktaLogin.getUser(false)

        CreateMeasurePage.CreateQICoreMeasureAPI(firstMeasureName, firstLibraryName, MeasureCQL.CQL_For_Cohort, 0)
        CreateMeasurePage.CreateQICoreMeasureAPI(secondMeasureName, secondLibraryName, MeasureCQL.CQL_For_Cohort, 1)

        OktaLogin.AdminLogin()
        AdminUserProfilePage.openUserProfile(profileOwner)
    })

    afterEach(() => {
        Utilities.deleteMeasure(undefined, undefined, false, false, 0)
        Utilities.deleteMeasure(undefined, undefined, false, false, 1)
    })

    it('updates actions when one and then two unrelated measures are selected', () => {
        AdminUserProfilePage.selectMeasureByName(firstMeasureName)

        AdminUserProfilePage.assertEnabledAction(
            AdminUserProfilePage.exportButton,
            AdminUserProfilePage.exportTooltip,
            'Export measure'
        )
        AdminUserProfilePage.assertEnabledAction(
            AdminUserProfilePage.humanReadableButton,
            AdminUserProfilePage.humanReadableTooltip,
            'View human readable'
        )
        AdminUserProfilePage.assertEnabledAction(
            AdminUserProfilePage.historyButton,
            AdminUserProfilePage.historyTooltip,
            'View measure history'
        )

        AdminUserProfilePage.selectMeasureByName(secondMeasureName)

        AdminUserProfilePage.assertDisabledAction(
            AdminUserProfilePage.exportButton,
            AdminUserProfilePage.exportTooltip,
            'Select a measure to export'
        )
        AdminUserProfilePage.assertDisabledAction(
            AdminUserProfilePage.humanReadableButton,
            AdminUserProfilePage.humanReadableTooltip,
            'Select a measure to view human readable'
        )
        AdminUserProfilePage.assertDisabledAction(
            AdminUserProfilePage.historyButton,
            AdminUserProfilePage.historyTooltip,
            'Select a measure to view history'
        )
        AdminUserProfilePage.assertDisabledAction(
            AdminUserProfilePage.compareVersionsButton,
            AdminUserProfilePage.compareVersionsTooltip,
            'Select 2 instances within the same measure set to compare measure versions'
        )
    })
})
