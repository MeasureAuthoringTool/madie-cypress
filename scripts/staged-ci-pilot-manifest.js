const phases = [
  {
    name: 'service',
    tags: '@service',
    workers: 1,
    specs: [
      'cypress/e2e/Services/Admin/AdminTransferLibrary.cy.ts',
      'cypress/e2e/Services/Admin/AdminTransferMeasure.cy.ts',
      'cypress/e2e/Services/Admin/AdminUserService.cy.ts',
      'cypress/e2e/Services/Admin/CorrectExpectedValues.cy.ts',
      'cypress/e2e/Services/Admin/UpdateQDMCodeSystem.cy.ts',
      'cypress/e2e/Services/CQL Builder lookups/QDM CQL Builder Lookups.cy.ts',
      'cypress/e2e/Services/CQL Builder lookups/QI Core CQL Builder Lookups.cy.ts',
      'cypress/e2e/Services/Measure Service/MeasureLockValidations.cy.ts'
    ]
  },
  {
    name: 'ui',
    tags: '@ui+-@reviewer+-@exclusive',
    workers: 3,
    specs: [
      'cypress/e2e/WebInterface/Smoke Tests/LoginPageLayout.cy.ts',
      'cypress/e2e/WebInterface/Smoke Tests/DeleteMeasure.cy.ts',
      'cypress/e2e/WebInterface/Smoke Tests/SaveCQL.cy.ts',
      'cypress/e2e/WebInterface/Admin/Library/AdminUserProfileLibrarySearch.cy.ts'
    ]
  },
  {
    name: 'constrained-ui',
    tags: '@ui+@reviewer',
    workers: 1,
    specs: [
      'cypress/e2e/WebInterface/Reviewer Functionality/Libraries/LibraryMyReviews.cy.ts'
    ]
  }
]

module.exports = { phases, allSpecs: phases.flatMap(phase => phase.specs) }
