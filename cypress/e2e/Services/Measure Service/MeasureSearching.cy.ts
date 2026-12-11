import { CreateMeasurePage } from "../../../Shared/CreateMeasurePage"
import { TestData } from "../../../Shared/TestData"
import { Utilities } from "../../../Shared/Utilities"

type MeasureSearchResponse = {
    content: Array<{ id?: string }>
}

let measureName = 'TestMeasure' + Date.now()
let cqlLibraryName = 'TestCql' + Date.now()

describe('Measure List Page Searching', { tags: '@service' }, () => {

    beforeEach('Create Measure', () => {

        CreateMeasurePage.CreateQICoreMeasureAPI(measureName, cqlLibraryName)
    })

    afterEach('Clean up', () => {

        Utilities.deleteMeasure(measureName, cqlLibraryName)

    })

    it('Measure List Page Searching', () => {

        TestData.requestWithAccessToken<MeasureSearchResponse>({
            url: '/api/measures/searches?query=' + measureName,
            method: 'PUT'
        }).then((response) => {
            expect(response.status).to.eql(200)
            expect(response.body).to.not.be.null
            expect(response.body.content).to.be.a('array')
            expect(response.body.content).to.not.be.empty
            expect(response.body.content[0].id).to.be.exist
        })
    })
})
