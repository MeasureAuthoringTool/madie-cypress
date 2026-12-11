import { OktaLogin } from '../../../../Shared/OktaLogin'
import { CreateMeasurePage, CreateMeasureOptions } from '../../../../Shared/CreateMeasurePage'
import { MeasuresPage } from '../../../../Shared/MeasuresPage'
import { EditMeasurePage } from '../../../../Shared/EditMeasurePage'
import { Utilities } from '../../../../Shared/Utilities'
import { CQLEditorPage } from '../../../../Shared/CQLEditorPage'
import { TestCasesPage } from '../../../../Shared/TestCasesPage'
import { MeasureCQL } from '../../../../Shared/MeasureCQL'
import { MeasureGroupPage } from '../../../../Shared/MeasureGroupPage'
import { MonacoEditor } from '../../../../Shared/MonacoEditor'
import { TestData } from '../../../../Shared/TestData'

const qdmManifestTestCQL = MeasureCQL.qdmCQLManifestTest
let measureName = ''
let measureQDMManifestName = ''
let cqlLibraryName = ''
let measureSequence = 0

const measureData: CreateMeasureOptions = {}

describe('Validating that the valueset version is removed and message appears, once user attempts to save CQL whom has a valueset version listed', { tags: '@ui' }, () => {
    beforeEach('Create Measure', () => {
        const suffix = Date.now().toString() + (++measureSequence).toString()
        measureName = 'ProportionPatient' + suffix
        measureQDMManifestName = 'QDMManifestTest' + suffix
        cqlLibraryName = 'ProportionPatient' + suffix
        measureData.ecqmTitle = measureQDMManifestName
        measureData.cqlLibraryName = cqlLibraryName
        measureData.measureScoring = 'Proportion'
        measureData.patientBasis = 'false'
        measureData.measureCql = qdmManifestTestCQL
        measureData.mpStartDate = '2025-01-01'
        measureData.mpEndDate = '2025-12-31'

        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI(measureData)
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
        TestCasesPage.CreateQDMTestCaseAPI('QDMManifestTC', 'QDMManifestTCGroup', 'QDMManifestTC', '', false, false)
        TestData.saveMeasureCql(qdmManifestTestCQL).then(TestData.expectSavedMeasureCql)
        OktaLogin.SessionLogin()
        MeasuresPage.actionCenter('edit')
        return cy.get(EditMeasurePage.cqlEditorTab).should('be.visible')
    })

    afterEach('Clean up', () => {
        return Utilities.deleteMeasure()
    })

    it('removes only the trailing valueset version and preserves version text in the valueset name', () => {
        CQLEditorPage.openMonacoCqlEditor()
        const valueSetName = 'Adolescent version screening assessment'
        const versionedValueSet =
            'valueset "' +
            valueSetName +
            "\":  'urn:oid:2.16.840.1.113762.1.4.1260.162' version 'urn:hl7:version:20240307'"
        TestData.readMeasure().then(({ status, body }) => {
            expect(status).to.eq(200)
            expect(body.cql.trimStart(), 'saved CQL begins with a library declaration').to.match(/^library /)
            expect(body.cql.match(/^context Patient\r?$/gm) ?? [], 'Patient context declarations').to.have.length(1)

            const updatedCql = body.cql.replace(/^context Patient\r?$/m, `${versionedValueSet}\ncontext Patient`)
            MonacoEditor.replaceDocument(EditMeasurePage.monacoCqlEditor, updatedCql)
            // CDP replacement updates Monaco's text but requires a native edit
            // event before the editor marks the document as changed.
            MonacoEditor.append(EditMeasurePage.monacoCqlEditor, '')
        })

        cy.intercept('PUT', /\/api\/measures\/[^/?]+(?:\?.*)?$/).as('saveVersionedValueSet')
        cy.get(EditMeasurePage.cqlEditorSaveButton).should('be.enabled').click()
        cy.wait('@saveVersionedValueSet').its('response.statusCode').should('eq', 200)
        Utilities.waitForElementVisible(CQLEditorPage.saveAlertMessage, 35000)
        cy.get(CQLEditorPage.saveAlertMessage)
            .find('[data-testid="library-warning"]')
            .should(($warning) => {
                expect($warning.text().replace(/\s+/g, ' ').trim()).to.match(
                    /^MADiE does not currently support use of value set version directly in (?:CQL|measures) at this time\. Your value set versions have been removed\. Please use the relevant manifest for value set expansion for testing\.$/
                )
            })

        //confirm that the CQL does not include the version
        MonacoEditor.assertRenderedText(EditMeasurePage.monacoCqlEditor, valueSetName)
        MonacoEditor.assertRenderedTextDoesNotContain(
            EditMeasurePage.monacoCqlEditor,
            "version 'urn:hl7:version:20240307'"
        )
        TestData.readMeasure().then(({ status, body }) => {
            expect(status).to.eq(200)
            expect(body.cql).to.include('valueset "' + valueSetName + "\":  'urn:oid:2.16.840.1.113762.1.4.1260.162'")
            expect(body.cql).not.to.include("version 'urn:hl7:version:20240307'")
        })
    })

    it('leaves a valueset declaration unchanged when it has no trailing version', () => {
        CQLEditorPage.openMonacoCqlEditor()
        const valueSetDeclaration = 'valueset "Unversioned value set": \'urn:oid:2.16.840.1.113762.1.4.1260.162\''
        TestData.readMeasure().then(({ status, body }) => {
            expect(status).to.eq(200)
            const updatedCql = body.cql.replace(/^context Patient\r?$/m, valueSetDeclaration + '\ncontext Patient')
            MonacoEditor.replaceDocument(EditMeasurePage.monacoCqlEditor, updatedCql)
            MonacoEditor.append(EditMeasurePage.monacoCqlEditor, '')
        })

        cy.intercept('PUT', /\/api\/measures\/[^/?]+(?:\?.*)?$/).as('saveUnversionedValueSet')
        cy.get(EditMeasurePage.cqlEditorSaveButton).should('be.enabled').click()
        cy.wait('@saveUnversionedValueSet').its('response.statusCode').should('eq', 200)
        cy.get(CQLEditorPage.saveAlertMessage).find('[data-testid="library-warning"]').should('not.exist')

        MonacoEditor.assertRenderedText(EditMeasurePage.monacoCqlEditor, valueSetDeclaration)
        TestData.readMeasure().then(({ status, body }) => {
            expect(status).to.eq(200)
            expect(body.cql).to.include(valueSetDeclaration)
        })
    })
})
