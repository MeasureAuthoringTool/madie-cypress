import { OktaLogin } from '../../../../Shared/OktaLogin'
import { CreateMeasurePage } from '../../../../Shared/CreateMeasurePage'
import { MeasuresPage } from '../../../../Shared/MeasuresPage'
import { CQLEditorPage } from '../../../../Shared/CQLEditorPage'
import { Utilities } from '../../../../Shared/Utilities'
import { TestData } from '../../../../Shared/TestData'

let measureName = ''
let cqlLibraryName = ''
let measureSequence = 0

const renamedMappedCodeSystem = 'Renamed Act Code System'
const unsupportedCodeSystem = 'Unmapped Code System'
const mappedCodeSystemUrl = 'http://terminology.hl7.org/CodeSystem/v3-ActCode'
const unsupportedCodeSystemUrl = 'http://example.org/fhir/CodeSystem/not-supported'

const cql = [
    "library CodeSystemMappingByUrl version '0.0.000'",
    '',
    "using QICore version '6.0.0'",
    '',
    "include FHIRHelpers version '4.4.000' called FHIRHelpers",
    '',
    'codesystem "' + renamedMappedCodeSystem + '": \'' + mappedCodeSystemUrl + "'",
    'codesystem "' + unsupportedCodeSystem + '": \'' + unsupportedCodeSystemUrl + "'",
    '',
    'context Patient',
    '',
    'define "Initial Population":',
    '  true'
].join('\n')

describe('Code system mapping validation by URL', { tags: '@ui' }, () => {
    beforeEach('Create measure and login', () => {
        const suffix = Date.now().toString() + (++measureSequence).toString()
        measureName = 'CodeSystemMappingUrl' + suffix
        cqlLibraryName = 'CodeSystemMappingUrlLib' + suffix

        CreateMeasurePage.CreateQICoreMeasureAPI(measureName, cqlLibraryName)
        return OktaLogin.SessionLogin()
    })

    afterEach('Clean up measure', () => {
        return Utilities.deleteMeasure()
    })

    it('validates every unused declaration by URL, not by its CQL name', () => {
        MeasuresPage.actionCenter('edit')
        CQLEditorPage.openMonacoCqlEditor(30000, false)
        CQLEditorPage.replaceMonacoCqlDocument(cql)
        CQLEditorPage.saveMonacoCql({ waitForDisabled: true })

        cy.get(CQLEditorPage.errorMsg)
            .should('contain.text', 'MADiE does not support the code system, "' + unsupportedCodeSystem + '".')
            .and('contain.text', 'Please contact the help desk if you need to use this code system.')
            .and('not.contain.text', renamedMappedCodeSystem)

        TestData.readMeasure().then(({ status, body }) => {
            expect(status).to.eq(200)
            expect(body.cql).to.include('codesystem "' + renamedMappedCodeSystem + '": \'' + mappedCodeSystemUrl + "'")
            expect(body.cql).to.include(
                'codesystem "' + unsupportedCodeSystem + '": \'' + unsupportedCodeSystemUrl + "'"
            )
        })
    })
})
