import { Utilities } from "../../../Shared/Utilities"
import { CreateMeasurePage, CreateMeasureOptions } from "../../../Shared/CreateMeasurePage"
import { OktaLogin } from "../../../Shared/OktaLogin"
import { MeasureCQL } from "../../../Shared/MeasureCQL"
import { v4 as uuidv4 } from 'uuid'
import { TestData } from "../../../Shared/TestData"

const measureName = 'MeasureGroupService' + Date.now()
const cqlLibraryName = 'MeasureGroupServiceLib' + Date.now()
const measureScoring = 'Cohort'
const booleanPatientBasisQDM_CQL = MeasureCQL.returnBooleanPatientBasedQDM_CQL

const measureData: CreateMeasureOptions = {}

const requestInvalidMeasureGroup = (body: Cypress.RequestBody): Cypress.Chainable<Cypress.Response<{ message: string }>> => {
    return TestData.readMeasureId().then((measureId) => {
        return TestData.requestWithAccessToken<{ message: string }>({
            failOnStatusCode: false,
            url: `/api/measures/${measureId}/groups`,
            method: 'POST',
            body
        })
    })
}

describe('Validations: Population Criteria: Return Types -- Boolean', { tags: '@service' }, () => {

    beforeEach('Create Measure and save CQL, in the UI', () => {

        let randValue = (Math.floor((Math.random() * 2000) + 3))
        let newMeasureName = measureName + randValue + Date.now()
        let newCqlLibraryName = cqlLibraryName + randValue + Date.now()

        OktaLogin.setupUserSession(false)

        measureData.ecqmTitle = newMeasureName
        measureData.cqlLibraryName = newCqlLibraryName
        measureData.measureScoring = measureScoring
        measureData.patientBasis = 'true'
        measureData.measureCql = booleanPatientBasisQDM_CQL

        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI(measureData)

        TestData.saveMeasureCql(`${booleanPatientBasisQDM_CQL}\n`).then((response) => {
            TestData.expectSavedMeasureCql(response)
        })
    })

    afterEach('Clean up', () => {

        return Utilities.deleteMeasure()
    })

    it('Attempt to use a non-boolean population critieria value for a patient basis that expecting boolean', () => {
        requestInvalidMeasureGroup({
                        "scoring": "Cohort",
                        "populationBasis": "true",
                        "populations": [
                            {
                                "id": uuidv4(),
                                "name": "initialPopulation",
                                "definition": "Bilateral Mastectomy Diagnosis",
                                "associationType": null,
                                "description": ""
                            }
                        ],
                        "measureObservations": null,
                        "groupDescription": "",
                        "improvementNotation": "",
                        "rateAggregation": "",
                        "measureGroupTypes": null,
                        "scoringUnit": "",
                        "stratifications": [],
                    }).then((response) => {
            expect(response.status).to.eql(400)
            expect(response.body.message).to.eql('For Patient-based Measures, selected definitions must return a Boolean.')
        })
    })
})

describe('Validations: Population Criteria: Return Types -- Non-Boolean', { tags: '@service' }, () => {

    beforeEach('Create Measure and save CQL, in the UI', () => {

        let randValue = (Math.floor((Math.random() * 2000) + 3))
        let newMeasureName = measureName + randValue + Date.now()
        let newCqlLibraryName = cqlLibraryName + randValue + Date.now()

        OktaLogin.setupUserSession(false)

        measureData.ecqmTitle = newMeasureName
        measureData.cqlLibraryName = newCqlLibraryName
        measureData.measureScoring = measureScoring
        measureData.patientBasis = 'false'
        measureData.measureCql = booleanPatientBasisQDM_CQL

        CreateMeasurePage.CreateQDMMeasureWithBaseConfigurationFieldsAPI(measureData)

        TestData.saveMeasureCql(`${booleanPatientBasisQDM_CQL}\n`).then((response) => {
            TestData.expectSavedMeasureCql(response)
        })
    })

    afterEach('Clean up', () => {

        return Utilities.deleteMeasure()
    })

    it('Attempt to use a boolean population critieria value for a patient basis that expecting non-boolean', () => {
        requestInvalidMeasureGroup({
                        "scoring": "Cohort",
                        "populationBasis": "true",
                        "populations": [
                            {
                                "id": uuidv4(),
                                "name": "initialPopulation",
                                "definition": "Initial Population",
                                "associationType": null,
                                "description": ""
                            }
                        ],
                        "measureObservations": null,
                        "groupDescription": "",
                        "improvementNotation": "",
                        "rateAggregation": "",
                        "measureGroupTypes": null,
                        "scoringUnit": "",
                        "stratifications": [],
                    }).then((response) => {
            expect(response.status).to.eql(400)
            expect(response.body.message).to.eql('For Episode-based Measures, selected definitions must return a list of the same type (Non-Boolean).')
        })
    })
})
