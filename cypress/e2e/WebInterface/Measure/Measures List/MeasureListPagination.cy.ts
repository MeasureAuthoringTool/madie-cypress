import { OktaLogin } from "../../../../Shared/OktaLogin"
import { MeasuresPage } from "../../../../Shared/MeasuresPage"
import { TestData } from "../../../../Shared/TestData"
import { v4 as uuidv4 } from 'uuid'

type CreatedMeasure = {
    id: string
    measureName: string
    cqlLibraryName: string
}

const createdMeasures: CreatedMeasure[] = []
const now = require('dayjs')
let mpStartDate = now().subtract('1', 'year').format('YYYY-MM-DD')
let mpEndDate = now().format('YYYY-MM-DD')
let harpUser = ''

describe('Measure List Pagination', { tags: '@ui' }, () => {

    before('Create Measures and Login', () => {

        let fileContents = ''
        TestData.setupUserScope()

        return TestData.readVersionId().then((versionId) => {
            return cy.wrap<number[]>([...Array(16).keys()]).each((i) => {
                const index = Number(i)
                const measureName = `TestMeasure${index}${Date.now()}`
                const cqlLibraryName = `TestLibrary${index}${Date.now()}`

                return TestData.requestMeasure({
                    measureName,
                    cqlLibraryName,
                    model: 'QI-Core v4.1.1',
                    ecqmTitle: 'eCQMTitle',
                    versionId,
                    measureSetId: uuidv4(),
                    measurementPeriodStart: mpStartDate,
                    measurementPeriodEnd: mpEndDate
                }).then((response) => {
                    expect(response.status).to.eql(201)
                    expect(response.body.id).to.be.exist
                    createdMeasures.push({ id: response.body.id, measureName, cqlLibraryName })
                    fileContents = `${fileContents}${response.body.id},`
                    TestData.writeFixture('measureId', fileContents)
                    TestData.writeFixture('versionId', response.body.versionId)
                    TestData.writeFixture('measureSetId', response.body.measureSetId)
                })
            })
        }).then(() => OktaLogin.SessionLogin())
    })

    after('Cleanup Measures and Logout', () => {

        harpUser = TestData.setupUserScope()

        return TestData.readFixture('measureId').then((fileContents) => {
            return TestData.readVersionId().then((versionId) => {
                return TestData.readMeasureSetId().then((measureSetId) => {
                    return cy.wrap<string[]>(fileContents.split(',').filter(Boolean)).each((id) => {
                        const measureId = String(id)
                        cy.log('ID is : ' + measureId)
                        const createdMeasure = createdMeasures.find((measure) => measure.id === measureId)

                        if (!createdMeasure) {
                            throw new Error(`Created measure context was not found for ${measureId}`)
                        }

                        return TestData.requestWithAccessToken({
                                url: '/api/measures/' + measureId,
                                method: 'PUT',
                                body: {
                                    "id": measureId,
                                    "measureName": createdMeasure.measureName,
                                    "cqlLibraryName": `${createdMeasure.cqlLibraryName}1`,
                                    "model": 'QI-Core v4.1.1',
                                    "versionId": versionId,
                                    "measureSetId": measureSetId,
                                    "cql": "",
                                    "reviewMetaData": {
                                        "approvalDate": null,
                                        "lastReviewDate": null
                                    },
                                    "measureSet": {
                                        "id": "68ac804018f2135a1f3a17d3",
                                        "cmsId": null,
                                        "measureSetId": "db336d58-3f9c-407f-88f6-890cec960a83",
                                        "owner": harpUser,
                                        "acls": null
                                    },
                                    "ecqmTitle": "ecqmTitle",
                                    "createdBy": harpUser,
                                    "measurementPeriodStart": mpStartDate + "T00:00:00.000Z",
                                    "measurementPeriodEnd": mpEndDate + "T00:00:00.000Z",
                                    "testCaseConfiguration": {
                                        "id": null,
                                        "sdeIncluded": null
                                    },
                                    "scoring": null,
                                    "baseConfigurationTypes": null,
                                    "patientBasis": true,
                                    "rateAggregation": null,
                                    "improvementNotation": null,
                                    "improvementNotationDescription": null,

                                    "active": false,
                                    "measureLock": null,
                                    "hasLockedTestCases": false
                                }

                        }).then((response) => {
                            expect(response.status).to.eql(200)
                            cy.log("Measure deleted successfully.")
                        })
                })
            })
        })
    })
    })

    it('Verify Pagination', () => {

        //Verify URL before clicking on Next button
        cy.url().should('not.include', 'page=2')
        //Click on Next Button
        cy.get(MeasuresPage.paginationNextButton).click({ force: true })
        //Verify if Next Page loaded
        cy.url().should('include', 'page=2')

        //Click on Previous Button
        cy.get(MeasuresPage.paginationPreviousButton).click()
        //Verify if Previous Page loaded
        cy.url().should('include', 'page=1')

        //Verify pagination limit before change
        cy.get(MeasuresPage.paginationLimitSelect).should('contain', '10')
        cy.get(MeasuresPage.paginationLimitSelect).click()
        //Change pagination limit to 25
        cy.get(MeasuresPage.paginationLimitEquals25).click({ force: true })
        //Verify pagination limit after change
        cy.get(MeasuresPage.paginationLimitSelect).should('contain', '25')
    })
})
