import { CQLEditorPage } from '../../../../Shared/CQLEditorPage'
import { CreateMeasurePage } from '../../../../Shared/CreateMeasurePage'
import { MeasuresPage } from '../../../../Shared/MeasuresPage'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { TestData } from '../../../../Shared/TestData'
import { Utilities } from '../../../../Shared/Utilities'

// MAT-10765: 62 value sets exceed the default VSAC connection-pool size of 50.
const measureName = `LargeValueSetMeasure${Date.now()}`
const cqlLibraryName = `LargeValueSetLibrary${Date.now()}`
const cqlFixture = 'cypress/fixtures/LargeValueSetCql.txt'
const valueSetCount = 62

describe('Large value-set CQL save', { tags: '@ui' }, () => {
    beforeEach('Create a QI-Core measure and log in', () => {
        CreateMeasurePage.CreateQICoreMeasureAPI(measureName, cqlLibraryName)
        OktaLogin.SessionLogin()
    })

    afterEach('Clean up', () => {
        return Utilities.deleteMeasure()
    })

    it('saves CQL containing more value sets than the VSAC connection-pool size', () => {
        MeasuresPage.actionCenter('edit')
        CQLEditorPage.openMonacoCqlEditor(30000, false)
        CQLEditorPage.replaceMonacoCqlDocumentFromFile(cqlFixture)
        CQLEditorPage.saveMonacoCql({ successTimeout: 120000, waitForDisabled: true })

        TestData.readMeasure().then((response) => {
            expect(response.status).to.eql(200)
            const savedCql = response.body.cql as string
            const savedValueSets = savedCql.match(/^valueset /gm) ?? []

            expect(savedValueSets, 'persisted value-set declarations').to.have.length(valueSetCount)
            expect(savedCql).to.include('valueset "White Blood Cells Count Lab Test"')
            expect(JSON.stringify(response.body.errors ?? []), 'persisted VSAC errors').not.to.include('status code 500')
        })
    })
})
