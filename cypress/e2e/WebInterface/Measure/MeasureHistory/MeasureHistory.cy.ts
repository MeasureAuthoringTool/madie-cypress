import { CreateMeasureOptions, CreateMeasurePage } from '../../../../Shared/CreateMeasurePage'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { MeasuresPage } from '../../../../Shared/MeasuresPage'
import { EditMeasureActions, EditMeasurePage } from '../../../../Shared/EditMeasurePage'
import { Utilities } from '../../../../Shared/Utilities'
import { CQLEditorPage } from '../../../../Shared/CQLEditorPage'
import { LandingPage } from '../../../../Shared/LandingPage'
import { MeasureCQL } from '../../../../Shared/MeasureCQL'
import { MeasureGroupPage } from '../../../../Shared/MeasureGroupPage'
import { TestCasesPage } from '../../../../Shared/TestCasesPage'
import { Header } from '../../../../Shared/Header'
import { TestCaseJson } from '../../../../Shared/TestCaseJson'
import { TestData } from '../../../../Shared/TestData'
const { deleteDownloadsFolderBeforeAll, deleteDownloadsFolderBeforeEach } = require('cypress-delete-downloads-folder')

const measureName = 'MeasureHistory'
const cqlLibraryName = 'MeasureHistoryLib'
const measureCQL = MeasureCQL.returnBooleanPatientBasedQDM_CQL
const measureCQLPFTests = MeasureCQL.CQL_Populations
const qdmManifestTestCQL = MeasureCQL.qdmCQLManifestTest
const qiCoreMeasureCQL = MeasureCQL.SBTEST_CQL
const testCaseJson = TestCaseJson.TestCaseJson_CohortPatientBoolean_PASS
const testCaseTitle = 'Title for Auto Test'
const testCaseDescription = 'DENOMFail'
const testCaseSeries = 'SBTestSeries'
const zipPath = 'cypress/downloads/eCQMTitle4QICore-v0.0.000-FHIR-TestCases.zip'
const measureData: CreateMeasureOptions = {}
let harpUser = ''
let harpUserALT = ''
let harpUserALTDisplay = ''

measureData.measureScoring = 'Cohort'
measureData.patientBasis = 'true'
measureData.measureCql = measureCQL

describe('Measure History - Create, Update, CMS ID, Sharing and Unsharing Actions', { tags: '@ui' }, () => {
    beforeEach('Create Measure and Set Access Token', () => {
        measureData.ecqmTitle = measureName + Date.now()
        measureData.cqlLibraryName = cqlLibraryName + Date.now()

        harpUser = OktaLogin.getUser(false)
        harpUserALT = OktaLogin.getUser(true)
        TestData.getAccountDisplayName(harpUserALT).then((displayName) => {
            harpUserALTDisplay = `${displayName} (${harpUserALT})`
        })

        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI(measureData)
        OktaLogin.SessionLogin()
    })

    afterEach('Log out and Clean up', () => {
        OktaLogin.UILogout()
        Utilities.deleteMeasure()
    })

    it('Verify that Measure Create and Update actions are recorded in Measure History', () => {
        //Update CQL so the history records a real measure update.
        return TestData.saveMeasureCql(`${measureCQL}\n`).then(TestData.expectSavedMeasureCql).then(() => {
            MeasuresPage.actionCenter('edit')
            EditMeasurePage.actionCenter(EditMeasureActions.viewHistory)
            cy.get('[data-testid="measure-history-cell-1_actionType"]').should('contain.text', 'CREATED')
            cy.get('[data-testid="measure-history-cell-1_performedBy"]').should('contain.text', harpUser)
            cy.get(MeasuresPage.userActionRow).should('contain.text', 'UPDATED')
            cy.get(MeasuresPage.harpIdRow).should('contain.text', harpUser)
        })

    })

    it('Verify that Create and Delete CMS ID actions are recorded in Measure History', () => {
        //Generate CMS ID
        MeasuresPage.actionCenter('edit')
        cy.get(EditMeasurePage.generateCmsIdButton).should('exist')
        cy.get(EditMeasurePage.generateCmsIdButton).should('be.enabled')
        cy.get(EditMeasurePage.cmsIdInput).should('not.exist')
        cy.get(EditMeasurePage.generateCmsIdButton).click()
        Utilities.waitForElementVisible(EditMeasurePage.cmsIDDialogCancel, 3500)
        Utilities.waitForElementVisible(EditMeasurePage.cmsIDDialogContinue, 3500)
        cy.get(EditMeasurePage.cmsIDDialogContinue).click()
        cy.get(EditMeasurePage.cmsIdInput).should('exist')
        cy.get(EditMeasurePage.cmsIdInput)
            .invoke('val')
            .then((val) => {
                const cmsId = val?.toString().valueOf()
                TestData.writeFixture('cmsId', cmsId!)
                cy.log('CMS ID Generated successfully: ' + cmsId)
            })

        //Go to Measure History and verify that CMS ID generation is recorded
        EditMeasurePage.actionCenter(EditMeasureActions.viewHistory)
        cy.get(MeasuresPage.userActionRow).should('contain.text', 'CREATE_CMSID')
        cy.get(MeasuresPage.harpIdRow).should('contain.text', harpUser)
        cy.get(MeasuresPage.additionalActionRow).should('contain.text', 'Created CMS ID')

        return OktaLogin.UILogout()
            .then(() => {
                //Delete CMS ID with the admin token.
                OktaLogin.setupAdminSession()
                return cy.getCookie('accessToken').should('exist')
            })
            .then(() => {
                return TestData.readMeasureId().then((measureId) => {
                    return TestData.readFixture('cmsId').then((cmsId) => {
                        return TestData.readMeasureSetId().then((measureSetId) => {
                            return TestData.requestWithAccessToken({
                                url: `/api/admin/measures/${measureId}/delete-cms-id?cmsId=${cmsId}`,
                                method: 'DELETE',
                                headers: {
                                    harpId: harpUser
                                }
                            }).then((response) => {
                                expect(response.status).to.eql(200)
                                expect(response.body).to.eql(
                                    `CMS id of ${cmsId} was deleted successfully from measure set with measure set id of ${measureSetId}`
                                )
                            })
                        })
                    })
                })
            })
            .then(() => {
                OktaLogin.setupUserSession(false)
                return OktaLogin.SessionLogin()
            })
            .then(() => {
                return cy.get(LandingPage.myMeasuresTab).should('be.visible')
            })
            .then(() => {
                //Go to Measure History and verify that Delete CMS ID is recorded.
                MeasuresPage.actionCenter('viewHistory')
                cy.get(MeasuresPage.additionalActionRow).should('contain.text', 'Deleted CMS ID ')
            })
    })

    it('Verify that Measure Sharing and Unsharing actions are recorded in Measure History', () => {
        //Share Measure
        MeasuresPage.actionCenter('edit')
        EditMeasurePage.actionCenter(EditMeasureActions.share)
        cy.get(EditMeasurePage.shareOption).click({ force: true })
        cy.get(EditMeasurePage.harpIdInputTextBox).type(harpUserALT)
        cy.get(EditMeasurePage.addBtn).click()

        //Verify that the Harp id is added to the table
        cy.get(EditMeasurePage.sharedUserTable).should('contain.text', harpUserALT)

        cy.get(EditMeasurePage.saveUserBtn).click()
        cy.get(EditMeasurePage.successMessage).should('contain.text', 'The measure(s) were successfully shared')

        cy.get(EditMeasurePage.editMeasureButtonActionBtn).click()

        //Go to Measure History and verify that Measure Sharing is recorded
        EditMeasurePage.actionCenter(EditMeasureActions.viewHistory)
        cy.get(MeasuresPage.userActionRow).should('contain.text', 'SHARED')
        cy.get(MeasuresPage.harpIdRow).should('contain.text', harpUser)
        cy.get(MeasuresPage.additionalActionRow).should('contain.text', 'Shared with - ' + harpUserALTDisplay)

        //Close History popup
        cy.get('[data-testid="measure-history-close-button"]').click()
        cy.get(EditMeasurePage.editMeasureButtonActionBtn).should('be.visible').click()

        //Un Share Measure
        EditMeasurePage.actionCenter(EditMeasureActions.share)
        cy.get(EditMeasurePage.unshareOption).click({ force: true })
        cy.contains(EditMeasurePage.sharedUserTable, harpUserALT)
            .find(EditMeasurePage.unshareCheckBox)
            .should('be.checked')
            .click()
        cy.intercept('PUT', '**/api/measures/unshared').as('unshareMeasure')
        cy.get(EditMeasurePage.saveUserBtn).should('be.enabled').click()
        cy.get(EditMeasurePage.acceptBtn).should('be.visible').click()
        cy.wait('@unshareMeasure').its('response.statusCode').should('eq', 200)

        cy.get(EditMeasurePage.successMessage).should('contain.text', 'The measure(s) were successfully unshared.')
        cy.get(EditMeasurePage.editMeasureButtonActionBtn).click()

        //Go to Measure History and verify that Measure Unsharing is recorded
        EditMeasurePage.actionCenter(EditMeasureActions.viewHistory)
        cy.get(MeasuresPage.userActionRow).should('contain.text', 'UNSHARED')
        cy.get(MeasuresPage.harpIdRow).should('contain.text', harpUser)
        cy.get(MeasuresPage.additionalActionRow).should('contain.text', 'Unshared with - ' + harpUserALTDisplay)
    })
})

describe('Measure History - Version and Draft actions', { tags: '@ui' }, () => {
    beforeEach('Create Measure and Set Access Token', () => {
        measureData.ecqmTitle = measureName + 'Version' + Date.now()
        measureData.cqlLibraryName = cqlLibraryName + 'Version' + Date.now()

        harpUser = OktaLogin.getUser(false)
        harpUserALT = OktaLogin.getUser(true)

        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI(measureData)
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        MeasureGroupPage.CreateCohortMeasureGroupAPI(false, false, 'Initial Population')
        OktaLogin.SessionLogin()
        MeasuresPage.actionCenter('edit')
    })

    afterEach('Log out and Clean up', () => {
        OktaLogin.UILogout()
        Utilities.deleteVersionedMeasure(measureData.ecqmTitle, measureData.cqlLibraryName)
    })

    it('Verify that Measure Version and Draft actions are recorded in Measure History', () => {
        //Create Measure Version
        EditMeasurePage.actionCenter(EditMeasureActions.version)

        Utilities.waitForElementToNotExist(TestCasesPage.successMsg, 60000)
        cy.get(EditMeasurePage.editMeasureButtonActionBtn).click()

        //Go to Measure History and verify that Measure Version action is recorded
        EditMeasurePage.actionCenter(EditMeasureActions.viewHistory)
        cy.get('[data-testid="measure-history-header"]').should(
            'contain.text',
            measureData.ecqmTitle + '(Version 1.0.000)'
        )
        cy.get(MeasuresPage.userActionRow).should('contain.text', 'VERSIONED_MAJOR')
        cy.get(MeasuresPage.harpIdRow).should('contain.text', harpUser)
        cy.get(MeasuresPage.additionalActionRow).should('contain.text', 'Versioned to 1.0.000')

        //Close History popup
        cy.get('[data-testid="measure-history-close-button"]').click()
        cy.get(EditMeasurePage.editMeasureButtonActionBtn).should('be.visible').click()

        //Draft Measure
        cy.intercept('POST', '**/api/measures/*/draft').as('createMeasureDraft')
        EditMeasurePage.actionCenter(EditMeasureActions.draft)
        cy.wait('@createMeasureDraft').then(({ response }) => {
            expect(response?.statusCode).to.eq(201)
            expect(response?.body.id).to.be.a('string')

            return cy
                .get(Header.mainMadiePageButton)
                .should('be.visible')
                .click()
                .then(() => {
                    return cy
                        .get(MeasuresPage.getMeasureActionSelector(response!.body.id))
                        .should('be.visible')
                        .and('have.text', 'Edit')
                        .click()
                })
        })

        //Go to Measure History and verify that Measure Draft action is recorded
        EditMeasurePage.actionCenter(EditMeasureActions.viewHistory)
        cy.get('[data-testid="measure-history-header"]').should(
            'contain.text',
            measureData.ecqmTitle + '(Version 1.0.000)Draft'
        )
        cy.get(MeasuresPage.userActionRow).should('contain.text', 'DRAFTED')
        cy.get(MeasuresPage.harpIdRow).should('contain.text', harpUser)
        cy.get(MeasuresPage.additionalActionRow).should('contain.text', 'Draft created from version 1.0.000')
    })
})

describe('Measure History - Associate Measure and Export Measure actions', { tags: '@ui' }, () => {
    const qdmMeasure: CreateMeasureOptions = {
        measureScoring: 'Proportion',
        patientBasis: 'false',
        measureCql: qdmManifestTestCQL,
        mpStartDate: '2025-01-01',
        mpEndDate: '2025-12-31'
    }

    beforeEach('Create Measure', () => {
        const timestamp = Date.now()
        qdmMeasure.ecqmTitle = 'AssociateMeasureHistoryQDM' + timestamp
        qdmMeasure.cqlLibraryName = 'AssociateMeasureHistoryQDMLib' + timestamp
        const qiCoreMeasureName = 'AssociateMeasureHistoryQiCore' + timestamp
        const qiCoreCqlLibraryName = 'AssociateMeasureHistoryQiCoreLib' + timestamp

        harpUser = OktaLogin.setupUserSession(false)
        harpUserALT = OktaLogin.getUser(true)

        //Create New QDM Measure
        //0
        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI(qdmMeasure)
        MeasureGroupPage.CreateProportionMeasureGroupAPI(
            0,
            false,
            'Initial Population',
            '',
            'Denominator Exceptions',
            'Numerator',
            '',
            'Denominator'
        )
        TestData.saveCurrentMeasureCql(0).then(TestData.expectSavedMeasureCql)

        //Create new QI Core measure
        //1
        CreateMeasurePage.CreateQICoreMeasureAPI(qiCoreMeasureName, qiCoreCqlLibraryName, measureCQLPFTests, 1)
        MeasureGroupPage.CreateProportionMeasureGroupAPI(
            1,
            false,
            'Initial Population',
            '',
            '',
            'Initial Population',
            '',
            'Initial Population',
            'boolean'
        )

        OktaLogin.SessionLogin()
        MeasuresPage.actionCenter('edit')

        MeasuresPage.actionCenter('edit', 1)
        return cy.get(Header.mainMadiePageButton).click()
    })

    afterEach('Log out and Clean up', () => {
        return OktaLogin.UILogout()
            .then(() => Utilities.deleteMeasure())
            .then(() => Utilities.deleteMeasure(undefined, undefined, false, false, 1))
    })

    it('Verify that Associate Measure actions are recorded in Measure History', () => {
        MeasuresPage.actionCenter('edit')
        cy.get(EditMeasurePage.generateCmsIdButton).click()
        Utilities.waitForElementVisible(EditMeasurePage.cmsIDDialogCancel, 3500)
        Utilities.waitForElementVisible(EditMeasurePage.cmsIDDialogContinue, 3500)
        cy.get(EditMeasurePage.cmsIDDialogCancel).click()
        cy.get(EditMeasurePage.cmsIdInput).should('not.exist')
        cy.get(EditMeasurePage.generateCmsIdButton).click()
        Utilities.waitForElementVisible(EditMeasurePage.cmsIDDialogCancel, 3500)
        Utilities.waitForElementVisible(EditMeasurePage.cmsIDDialogContinue, 3500)
        cy.get(EditMeasurePage.cmsIDDialogContinue).click()
        cy.get(Header.mainMadiePageButton).click()

        OktaLogin.UILogout()
        TestData.readMeasureId().then((qdmMeasureId) => {
            TestData.readMeasureId(1).then((qiCoreMeasureId) => {
                TestData.requestWithAccessToken({
                    failOnStatusCode: false,
                    url: `/api/measures/cms-id-association?qiCoreMeasureId=${qiCoreMeasureId}&qdmMeasureId=${qdmMeasureId}&copyMetaData=true`,
                    method: 'PUT',
                    body: {}
                }).then((response) => {
                    expect(response.status).to.eql(200)
                    cy.log('CMS ID was associated.')
                })
            })
        })

        OktaLogin.SessionLogin()
        MeasuresPage.actionCenter('edit', 1)
        //Go to Measure History and verify that Associate Measure action is recorded
        EditMeasurePage.actionCenter(EditMeasureActions.viewHistory)
        cy.get(MeasuresPage.userActionRow).should('contain.text', 'ASSOCIATED')
        cy.get(MeasuresPage.harpIdRow).should('contain.text', harpUser)
    })

    it('Verify that Export Measure actions are recorded in Measure History', () => {
        MeasuresPage.actionCenter('export')
        cy.verifyDownload('eCQMTitle4QDM-v0.0.000-QDM.zip', { timeout: 5500 })

        MeasuresPage.actionCenter('viewhistory')

        cy.get('[data-testid="measure-history-header"]').should(
            'contain.text',
            qdmMeasure.ecqmTitle + '(Version 0.0.000)Draft'
        )
        cy.get(MeasuresPage.userActionRow).should('contain.text', 'EXPORTED_MEASURE')
        cy.get(MeasuresPage.harpIdRow).should('contain.text', harpUser)
        cy.get(MeasuresPage.additionalActionRow).should('contain.text', 'Executable Export')
    })
})

describe('Measure History - Qi Core Export Test case Action', { tags: '@ui' }, () => {
    deleteDownloadsFolderBeforeAll()
    deleteDownloadsFolderBeforeEach()
    let qiCoreMeasureName = ''
    let qiCoreCqlLibraryName = ''

    beforeEach('Create Measure and Set Access Token', () => {
        const timestamp = Date.now()
        qiCoreMeasureName = measureName + timestamp
        qiCoreCqlLibraryName = cqlLibraryName + timestamp
        harpUser = OktaLogin.getUser(false)
        harpUserALT = OktaLogin.getUser(true)

        CreateMeasurePage.CreateQICoreMeasureAPI(qiCoreMeasureName, qiCoreCqlLibraryName, qiCoreMeasureCQL)
        TestCasesPage.CreateTestCaseAPI(testCaseTitle, testCaseSeries, testCaseDescription, testCaseJson)
        OktaLogin.SessionLogin()
    })

    afterEach('Log out and Clean up', () => {
        OktaLogin.UILogout()
        Utilities.deleteMeasure()
    })

    it('Verify that Export Qi Core Test case Action is recorded in Measure History', () => {
        //Export Test Case
        Utilities.waitForElementVisible(Header.cqlLibraryTab, 35000)
        cy.get(Header.cqlLibraryTab).should('be.visible')
        cy.get(Header.cqlLibraryTab).click()

        Utilities.waitForElementVisible(Header.mainMadiePageButton, 35000)
        cy.get(Header.mainMadiePageButton).should('be.visible')
        cy.get(Header.mainMadiePageButton).click()

        MeasuresPage.actionCenter('edit')

        //Navigate to Test Case page
        TestCasesPage.openTestCasesTab(TestCasesPage.actionCenterExport)

        // export
        TestCasesPage.checkTestCase(1)
        cy.get(TestCasesPage.actionCenterExport).click()
        cy.get(TestCasesPage.exportCollectionTypeOption).click()

        cy.readFile(zipPath).should('exist')
        cy.log('Successfully verified zip file export')

        //Go to Measure History and verify that Create and Update actions are recorded
        EditMeasurePage.actionCenter(EditMeasureActions.viewHistory)
        cy.get('[data-testid="measure-history-cell-0_actionType"]').should('contain.text', 'EXPORTED_TESTCASES')
        cy.get('[data-testid="measure-history-cell-0_performedBy"]').should('contain.text', harpUser)
    })
})

describe('Measure History - QDM Export Test case Action', { tags: '@ui' }, () => {
    deleteDownloadsFolderBeforeAll()
    deleteDownloadsFolderBeforeEach()

    beforeEach('Create Measure and Set Access Token', () => {
        harpUser = OktaLogin.getUser(false)
        harpUserALT = OktaLogin.getUser(true)

        const qdmMeasureName = 'QDMTestCaseExportHistory' + Date.now()
        const qdmLibName = 'QDMTestCaseExportHistoryLib' + Date.now()

        const qdmMeasure: CreateMeasureOptions = {
            ecqmTitle: qdmMeasureName,
            cqlLibraryName: qdmLibName,
            measureScoring: 'Proportion',
            patientBasis: 'false',
            measureCql: qdmManifestTestCQL,
            mpStartDate: '2025-01-01',
            mpEndDate: '2025-12-31'
        }

        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI(qdmMeasure)
        TestData.saveCurrentMeasureCql().then(TestData.expectSavedMeasureCql)
        MeasureGroupPage.CreateProportionMeasureGroupAPI(
            0,
            false,
            'Initial Population',
            '',
            'Denominator Exceptions',
            'Numerator',
            '',
            'Denominator'
        )
        TestCasesPage.CreateQDMTestCaseAPI('QDMManifestTC1', 'QDMManifestTCGroup1', 'QDMManifestTC1')

        OktaLogin.SessionLogin()
        Utilities.waitForElementVisible(MeasuresPage.measureListTitles, 45000)
    })

    afterEach('Log out and Clean up', () => {
        OktaLogin.UILogout()
        Utilities.deleteMeasure()
    })

    it('Verify that Export QDM Test case Action is recorded in Measure History', () => {
        MeasuresPage.actionCenter('edit')

        //Navigate to Test Case page
        TestCasesPage.openTestCasesTab(TestCasesPage.executeTestCaseButton)
        Utilities.waitForElementEnabled(TestCasesPage.executeTestCaseButton, 45000)
        cy.get(TestCasesPage.executeTestCaseButton).click()
        Utilities.waitForElementEnabled(TestCasesPage.executeTestCaseButton, 45000)

        // export
        cy.get(TestCasesPage.actionCenterExport).click()
        cy.contains('Excel').click()
        cy.verifyDownload('eCQMTitle4QDM-v0.0.000-QDM-TestCases.xlsx', { timeout: 60000 })

        //Go to Measure History and verify that Export Test cases actions are recorded
        EditMeasurePage.actionCenter(EditMeasureActions.viewHistory)
        cy.get('[data-testid="measure-history-cell-0_actionType"]').should('contain.text', 'EXPORTED_TESTCASES')
        cy.get('[data-testid="measure-history-cell-0_performedBy"]').should('contain.text', harpUser)
    })
})
