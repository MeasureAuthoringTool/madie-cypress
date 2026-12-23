# Smoke coverage inventory and migration plan

Status: ten `@smoke` tests across nine specs are tagged, the 39 former smoke-folder specs are relocated, and package/staged smoke scripts select by tag. The first TEST run had eight passes and two failures. All ten cases remain in the initial smoke selection as requested; full staged CI proof remains outstanding. This complements `staged-cypress-ci-tagging-scope.md`.

## Inventory and scope

The `cypress/e2e` tree has 346 `.cy.ts` specs and 1,576 syntactic `it`/`specify` call sites, including skipped and generated titles. Counts are static, not executed test counts.

| Area | Specs | Test call sites |
| --- | ---: | ---: |
| Services | 43 | 265 |
| WebInterface/Smoke Tests | 39 | 64 |
| WebInterface/Measure | 89 | 447 |
| WebInterface/Test Cases | 75 | 263 |
| WebInterface/CQL Library | 24 | 109 |
| WebInterface/Reviewer Functionality | 41 | 227 |
| WebInterface/Admin | 20 | 122 |
| WebInterface/508 | 14 | 76 |
| WebInterface/Session | 1 | 3 |

The former path based smoke selection included all 64 call sites. Eight belong to a skipped `CreateCompositeMeasure` suite, leaving at most 56 runnable cases before other runtime filtering. All 39 former folder specs use `@ui` suite tags. The selected `@smoke` tags are **test level**, especially in files with multiple cases. No TEST execution result or runtime is implied by this inventory.

## Proposed compact smoke selection

These are the initial selected cases. The tag manifest finds ten tests across nine specs. The other tests remain in full regression. Full staged CI runs selected smoke tests in its Smoke phase and excludes them from the later UI phase.

| Capability | Candidate test | Why |
| --- | --- | --- |
| Authenticated session | `Session/SessionPersistence.cy.ts`: `records initial authenticated activity in local storage`, pending a check that its assertion is the desired session health signal | Folder `LoginPageLayout` checks page furniture, not authenticated product access. |
| QI-Core measure creation | `Smoke Tests/CreateNewMeasure.cy.ts`: `Create QI Core 6.0.0 Measure` | Basic entry and navigation. |
| QDM measure creation | Same file: `Create QDM Measure` | Different supported model; retain only if both models are release gates. |
| CQL save | `Smoke Tests/SaveCQL.cy.ts`: sole test | Editor persistence is a core path. |
| Library creation | `Smoke Tests/CreateCQLLibrary.cy.ts`: QI-Core creation case | Core library path; add QDM case only if QDM library availability needs its own release gate. |
| Test case editing | `Smoke Tests/CreateUpdateTestCaseQICORE600.cy.ts`: sole test | Basic test-case persistence. |
| QI-Core execution | `Smoke Tests/QICORE 6.0.0 End To End Measure and Test Cases/ProportionEpisode.cy.ts`: sole test | Retained in smoke by request. The first TEST run stopped this test after about three minutes. A proposed replacement, `CohortEpisodeEncounter600`, failed a focused run because Execute stayed disabled and was not tagged. |
| QDM execution | `Smoke Tests/QDM  End To End Measure/ProportionPatient.cy.ts`: sole test | Retained in smoke by request. The first TEST run failed waiting for the HCPCS code-system option. |
| QI-Core export | `Smoke Tests/Export/QICoreMeasureExport.cy.ts`: `Validate the zip file Export is downloaded for QI-Core Measure` | Verifies the user can produce an export. |
| QDM export | `Smoke Tests/Export/QDMMeasureExport.cy.ts`: `Validate the zip file Export is downloaded for QDM Measure` | Distinct model if release critical. |

This is at most ten UI tests before timing and overlap review. Sharing has no suitable current smoke folder case: inspect `Measure/MeasureSharingAndUnsharing/MeasureSharing.cy.ts` and `CQL Library/CQL Library Sharing And Unsharing/CQLLibrarySharing.cy.ts` for one existing stable happy path before adding a smoke tag. Do not add a new test solely to fill a category. Service health may warrant a separate `@service` + `@smoke` candidate, but it must be selected and reported in its serial service lane.

## Relocation from `Smoke Tests`

The existing specs were moved to the matching domain folders without changing assertions or setup. For mixed files, the selected test's `@smoke` tag remains after the file move. Names below are relative to the former `Smoke Tests/` path.

| Destination | Files | Treatment |
| --- | --- | --- |
| `Measure/CreateMeasure/` | `CreateNewMeasure`, `CreateCompositeMeasure` | Tag only selected QI-Core/QDM creation cases; composite tab, help, builder, JSON, and read-only cases are regression. |
| `Measure/EditMeasure/` and `Measure/QI Core CQL Editor/` | `EditMeasure`, `SaveCQL` | Tag CQL save; edit-name and tab-focus checks are regression. |
| `Measure/VersionAndDraftMeasure/` | `MeasureVersion` | All three cases are regression. Review the two identically titled QDM cases separately. |
| `Measure/` | `DeleteMeasure` | Owner deletion and non-owner authorization are regression. |
| `CQL Library/` | `CreateCQLLibrary`, `EditCQLLibrary`, `DeleteCQLLibrary` | Tag selected create case; edit and both delete entry points are regression. |
| `Test Cases/QI-CORE Test Case/` | `CreateUpdateTestCaseQICORE600`, `DeleteTestCase` | Tag create/update case; single and bulk delete are regression. |
| `Measure/QI Core Measure Export/` | `Export/QICoreMeasureExport`, `Export/ProportionPatientQicoreProfileTypes` | Tag only download success; unzip, file types, profile types, and pre/post version HR content are regression. |
| `Measure/QDMMeasureExport/` | `Export/QDMMeasureExport` | Tag only download success; HR content is regression. |
| `Test Cases/QDM Test Case/Test Case Export/` | `Export/QRDATestCaseExport` | QRDA success, disabled button, and non-owner cases remain regression pending release-criticality review. |
| `Session/` | `LoginPageLayout` | Header, help/footer links, and footer content are regression. |
| `Test Cases/Composite Test Case/` | Composite test-case cases from `CreateCompositeMeasure` if the suite is split | Split only when it improves ownership; keep setup helpers shared. |

All seven `QDM  End To End Measure/` specs should move to `Test Cases/QDM Test Case/Execution/`. Keep `ProportionPatient` as the candidate; `CV_ListQDMPositiveEncounterPerformed_WithMOAndStratification`, `Cohort_ListQDMPositiveEncounterPerformed`, `MeasureWithNegationRationale`, `Proportion_ListQDMPositiveProcedurePerformed`, `Ratio_EncounterPerformed_multipleCriterias_WithMO`, and `Ratio_ListQDMPositiveEncounterPerformed_WithMO` are scoring, data, stratification, or negation variants for regression.

All sixteen `QICORE 6.0.0 End To End Measure and Test Cases/` specs should move to `Test Cases/QI-CORE Test Case/Execution/`. Keep `ProportionEpisode` as the candidate. Move `CVEncounterWithMOandStrat600`, `CVEpisodeWithMO600`, `CVPatientWithMO600`, `CVPatientWithStratification`, `CohortEncounter600`, `CohortEpisodeEncounter600`, `CohortEpisodeWithStratification`, `CohortPatientBoolean600`, `CohortPatientWithStratification600`, `ProportionBoolean600`, `RatioEncounterSingleIPWithMOs600`, `RatioEpisodeTwoIPsWithMOs600`, `RatioPatientSingleIPNoMOwithDRC`, `RatioPatientTwoIPsWithMOs600`, and `RatioPatientTwoIPsWithMOsUsingSameFunction600` as regression-only variants. Preserve both cases in the two ratio patient files.

The `CohortEncounter600` and `CohortEpisodeEncounter600` files have the same suite and test title despite different filenames. `ProportionBoolean600` and `ProportionEpisode` also share a test title. `MeasureVersion` contains two QDM tests with the same title. The comparisons below show why those title collisions do not establish duplicate coverage.

### Assertion-level duplicate review

The following pairs were compared at the test body and setup level. **No test is approved for deletion from this review.** Identical command bodies often run against different models, roles, or fixtures. A test should be removed only if another retained test covers the same input category, actor, action, and observable result.

| Pair | What is the same | Distinct coverage and decision |
| --- | --- | --- |
| `CohortEncounter600` / `CohortEpisodeEncounter600` | Same suite/title and expected value, run, execute, pass sequence. | First uses explicit encounter CQL, 2026 measurement period, `TestCaseJson.fromCMS529IPP`, and `PopulationBasis.encounter`; second uses `CQMCommon` inpatient encounter CQL, 2012/13 period, and `TestCaseJson.CohortEpisodeEncounter_PASS`. **Keep both pending proof** that one fixture subsumes the other. Rename the first to describe encounter basis. |
| `ProportionBoolean600` / `ProportionEpisode` | Same title only. | Boolean case imports a five-case ZIP, checks 100% and 85% coverage, versions the measure, then checks the result again. Episode case creates a JSON test case, edits expected IP/DENOM/NUMER values, and executes encounter-basis CQL. **Keep both; rename the boolean case.** The earlier smoke shortlist should prefer a measured, stable execution case after comparing runtime and dependencies. |
| Two QDM tests in `MeasureVersion` | Test command bodies are text-identical, including version and read-only assertions. | One fixture is patient-based boolean QDM; the other is a CMS measure with a large included library and encounter basis. **Keep both input categories** if the large-library regression is intentional. Extract the repeated read-only assertion sequence only if it removes useful duplication; rename both test titles. |
| `Test Cases/MinimizeAlerts` owner / non-owner cases | Test bodies are text-identical. | The second suite switches to an alternate user. **Keep both role outcomes**; a shared action/assertion helper is possible. |
| QDM / QI-Core test-case validation pairs | Several title, description, and group-length test bodies are text-identical. | Setup creates different models and uses their distinct test-case paths. **Keep both model outcomes** unless product requirements establish a single shared validation contract. |
| QDM / QI-Core CQL function, parameter, and value-set tests | Several individual command bodies are text-identical. | Different CQL models, fixtures, and editors are used. **Keep both model outcomes**; reuse domain action helpers where practical. |
| Admin QDM owned Human Readable / shared QI-Core Human Readable | Both click the Human Readable action and assert the popup. | Different model and ownership context. **Keep both** if both admin contexts are required; consider combining with adjacent action tests only after checking isolation and report clarity. |
| QDM / QI-Core test-case Copy To and action-center pairs | Several bodies are text-identical. | Setup is model-specific, and some action cases distinguish owner from non-owner. **Keep distinct model/role coverage.** |

The exact-body scan also found matching reviewer library/measure comment steps. Those target different entity types, so they are workflow reuse candidates, not duplicate tests. It found a QI-Core/QDM measure-reference discard pair, but the QI-Core suite is skipped; deleting the QDM case would remove the only runnable coverage of that pair.

## Cross-area overlap to review

| Workflow | Current locations | Decision |
| --- | --- | --- |
| Measure create/edit/version/delete | Smoke folder; `Measure/CreateMeasure`, `Measure/EditMeasure`, `Measure/VersionAndDraftMeasure`, and `Services/Measure Service` | Keep UI interaction assertions in domain UI specs and service contracts in service specs. Compare exact assertions before removing any case. |
| Library create/edit/delete | Smoke folder; `CQL Library` validation/delete specs; `Services/CQL Library Service` | Reuse `TestData` setup and domain page objects; preserve UI authorization/dialog behavior and API contract behavior. |
| Test-case execution and export | Smoke end-to-end folders; `Test Cases/.../Execution`, export/import specs; measure service export specs | Retain one representative execution per required model in smoke. Keep population, MO, JSON, artifact content, and API payload variants in regression. |
| QI-Core and QDM paired workflows | End-to-end and export folders | Similar steps are not identical coverage. Share setup/action mechanics only where an existing helper fits; preserve model-specific assertions. |
| Reviewer measure/library and admin measure/library flows | `Reviewer Functionality`, `Admin` | Similar screen mechanics can reuse page objects. Different ownership/role outcomes remain separate tests. Do not promote permission matrices into smoke by default. |

## Migration sequence and gates

1. Establish a baseline manifest of runnable full titles, inherited tags, skips, and spec paths; capture smoke execution time and recent flake history in TEST. Confirm the proposed tests actually assert the capability in the table.
2. Review the title collisions and cross-area pairs above at assertion level. Record `duplicate`, `shared workflow only`, or `distinct contract`; delete or merge only proven duplicate tests in a separate behavior-preserving change.
3. Add `@smoke` at test level to the chosen cases, keeping exactly one lane tag. Add a deterministic tag manifest audit that rejects an untagged or double-lane runnable test and shows the smoke list separately. Include inherited suite tags in the audit.
4. Prove tagged smoke in focused TEST runs, including the selected session, QI-Core, QDM, library, test-case, and export cases. Compare full-title manifest before and after tagging; no regression test may disappear.
5. Change the smoke command and staged CI selector from folder glob to audited tag manifest. Keep every selected smoke test in full staged CI through the Smoke phase, and exclude it from the later UI phase to avoid duplicate execution. Keep constrained reviewer/resource routing intact.
6. Move the 39 smoke-folder specs to domain folders, update named package/Jenkins paths and any fixture-relative paths, and run focused moved specs. Remove the empty folder only after no CI selector or documentation depends on it. Run `npm run compile`, `npm run quality:no-focused-tests`, `npm run ci:staged:tag-audit -- --strict`, and `git diff --check`, followed by the tagged smoke and full staged CI proof.

## Rule for new feature PRs

Every new runnable test gets exactly one lane tag: `@service` for API contract, `@ui` for browser behavior, or `@accessibility` for the dedicated accessibility lane. Add `@admin`, `@reviewer`, `@pair`, or `@exclusive` only when the scenario actually needs that role or resource routing. Tags describe coverage and selection; they do not create account locks.

For each new feature, record in the PR which existing smoke test covers its release-critical path, which single new stable happy-path test needs `@smoke`, or why regression-only coverage is sufficient. Prefer a focused test-level `@smoke` tag over tagging a whole mixed suite. Do not tag validation, negative, permission, matrix, content-detail, or model/data variants unless their failure alone means the release is unusable and no selected smoke case detects it. A new feature can be important without adding a new smoke test.

Review the tag manifest and expected lane before merging. If a smoke candidate depends on shared state, flaky terminology, or a long multi-step workflow, simplify the setup with existing `TestData` and page-object helpers, or choose an already covered representative path. Promote a test only after focused TEST evidence shows stable selection and execution.
