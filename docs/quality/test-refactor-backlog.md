# MADiE Cypress Quality Backlog

Last updated: 2026-12-11

Stable automation rules live in `docs/quality/cypress-automation-guidelines.md`. This file tracks only current priorities, blockers, audit signal, and concise completion evidence.

## How to Use This Backlog

- Work on one bounded item at a time.
- Reuse existing helpers before adding abstractions.
- A slice is complete only when behavior is preserved, focused validation passes, static checks pass, and documentation is evaluated.
- After each completed slice, reassess priority instead of automatically taking the next nearby file.
- Record durable decisions and material audit changes, not run-by-run narration.

## Active Priority

### P1 — Regression Recovery: Library List and Intercept Readiness

Goal: restore reliable CI signal for broad Cypress 16 regression clusters before
making individual consumer changes.

Current focus order:

1. Stabilize CQL Library list entry and render readiness. The current full
   regression shows the library table unavailable across creation, validation,
   version/draft, transfer, sharing, history, editor, and comparison specs.
   Recent TEST reports cover creation, validation, version/draft, transfer,
   sharing, editor, and list sorting; comparison (1/1) and a focused name
   search (1/1) also passed headless on 2026-10-26. The broad failure is not
   reproduced by these consumers. Run the remaining unverified list/history
   specs as a targeted CI group before changing the shared helper.
2. Replace response-dependent list assertions where Cypress 16 reports an
   intercepted request with no response object. Keep request-query assertions
   explicit, and use a destination or rendered-list condition for readiness.
   The representative CQL Library sort (3/3), Measure sort (4/4), and Admin
   library search (2/2) specs passed headless in TEST on 2026-10-26; the
   missing-response condition did not reproduce in this batch. Require a
   failing artifact before changing their response assertions.
3. Batch current Admin tooltip copy changes only after confirming their exact
   accessible labels. Keep action enablement and permission assertions
   independent from label text. The no-selection Measure actions (2/2),
   selected/unselected Measure action transition (1/1), and active Library
   delete action (1/1) passed headless in TEST on 2026-10-26. No copy change
   is indicated by these representative runs; require a failing artifact for
   any remaining tooltip variant.
4. Triage uncaught service/setup errors before their downstream specs are
   changed; hook or setup failures can cascade into misleading UI failures.

Work boundaries:

- Do not add fixed waits, retries, or relaxed error assertions to recover the
  library-list cluster.
- Do not change an expected product-validation error to `CQL Contains Errors`
  without proving the saved CQL and export contract.
- Validate each shared-path change with focused representative consumers before
  launching another full regression.

### P2 — UI Reliability Debt

Goal: replace unstable navigation, waits, forced interactions, and UI-heavy setup without hiding product failures.

Current focus order:

1. Run the Cypress 16.4.0 smoke collection in CI at the existing three-worker parallelism; retain runner artifacts for every worker.
2. As part of staged-CI tag inventory, define and report a compact `@smoke`
   collection by release criticality rather than the current `Smoke Tests`
   directory. Keep every non-smoke test in its required `@ui` or `@service`
   regression lane. Require new user-facing feature work to record whether an
   existing smoke workflow covers its release-critical path, a focused
   `@smoke` addition is needed, or regression-only coverage is appropriate.
3. Audit custom Cypress commands and lifecycle hooks that queue login, retry, cleanup, or release work. Return the final chain before migrating more consumers.
4. Verify CI collection for specs that produce no runner output before treating them as test failures.
5. Audit repeated full `OktaLogin.Login()` paths for `SessionLogin()` eligibility, excluding scenarios that intentionally switch users or exercise UI logout.
6. Replace unconditional alternate-user allocation in `cypress/support/e2e.ts` with an explicit, compatible alt-user requirement contract. The support hook currently claims both a primary and alternate account for every spec run, although the audited export specs do not use an alternate account and 92 files do. This creates avoidable pool contention and makes headed reruns more likely to receive a different available account after a failed run releases its locks.
7. Instrument the 100–162 second login/edit/editor startup floor seen in `TestCaseJSON_TerminologyTests.cy.ts`.
8. Establish an incremental `strictNullChecks` migration. The baseline command reports existing nullability and Cypress chain-subject errors across shared helpers and legacy specs, so do not enable it as a blocking suite-wide gate yet. Fix strict diagnostics in touched files, measure the baseline, and introduce a non-blocking report before defining a ratcheted CI gate.

Work boundaries:

- Keep UI tests focused on browser-visible behavior; move eligible setup to APIs before login.
- Convert one repeated interaction bucket at a time.
- Do not combine unrelated export, transfer, highlighting, and editor refactors.
- Do not add retries or weaker assertions for known product defects.
- Keep the shared `EditMeasurePage` version-modal delay until the application exposes a committed version-type readiness signal. DEV validation proved that a generated version value and a visible/enabled confirmation input do not reliably enable Continue; migrate direct consumers independently only when their concrete readiness contract is proven.
- Do not perform a suite-wide mechanical conversion. Migrate one repeated interaction bucket at a time, starting with consumers already covered by a shared helper.
- Do not change the allocation default globally until alt-user consumers have an explicit opt-in path and representative multi-user, reviewer, and primary-only specs prove their allocation and release behavior.

## Recently Completed

- Removed the unused `serviceConfig` feature-flag capture from full login and retry navigation after confirming it had no active TypeScript consumer. The focused Admin Measure Change Version suite passed in under nine minutes after the change.
- Completed the MAT-10241 Monaco follow-up. The residual direct Measure CQL typing, Ace diagnostic assertions, Ace-named Test Case JSON interfaces, and CQL Library empty-document validation path now use the shared Monaco and semantic validation contracts. A current repository audit finds no active Ace selector or instance assumptions and no consumers of retired full-document CQL helpers; `MeasureGroupPage.loadTestCaseExecutionCql()` remains on its proven Monaco path.

## Cypress 16 Conversion Scope

The Cypress 16.1.0 compatibility baseline is complete: clean installation, binary verification, compile, focused helper consumers, and static quality checks pass. The remaining suite work is a reliability migration, not a framework migration.

| Batch | Scope | Completion evidence | Do not include |
| --- | --- | --- | --- |
| A — Lifecycle ownership | Custom commands and hooks that queue login, logout, retry navigation, cleanup, or user-lock tasks. | Each changed command returns its final chain; one focused lifecycle consumer passes. | Broad authentication redesign or new retries. |
| B — Test Case readiness | Specs bypassing `TestCasesPage` save, execution, list, Expected/Actual, and status helpers. | Focused save/run/list flow proves response completion and named-row status. | Product-result expectation changes. |
| C — UI interaction debt | Repeated forced interactions and fixed waits in shared helpers, import, highlighting, and editor clusters. | Replace one repeated reason with a selector/readiness helper and validate a consumer. | One-off force-clicks intentionally targeting native controls. |
| D — Service setup tail | Repeated fixture-path and access-token plumbing in service/admin specs. | Existing `TestData` or request helper replaces a repeated pattern; service test remains API-focused. | Moving UI rendering assertions into service tests. |
| E — Account/session efficiency | UI specs that repeatedly perform full login but do not validate authentication or switch users; unconditional alt-account allocation in global support. | Explicit `SessionLogin()` eligibility review; an opt-in alternate-account contract; focused primary-only, multi-user, reviewer, and parallel-lock coverage. | Reviewer, permission, multi-user, and logout scenarios; a global default flip before consumer migration. |

Sequence batches by independent CI failures and shared-helper consumer count. Commit and validate each batch separately; do not treat a passing manual run as proof for unrelated specs.

## Deferred or Blocked

| Area | Status | Next action |
| --- | --- | --- |
| `ElementTable.cy.ts` | Deferred by team; React action transition can detach or close without opening the editor. | Resume only when explicitly prioritized; diagnose destination transition. |
| `CQLLibraryTransfer.cy.ts` | Inactive alt-user responses plus slow UI switching. | Resolve account state before session-flow changes. |
| `Measure.cy.ts` special-character validation | Service returns `500` instead of expected `400`. | Product/service follow-up. |
| `QDMRunExecuteTC.cy.ts` non-owner path | Previously reached VSAC `401`. | Recheck environment/session dependency independently. |
| Locking follow-up | Okta auth failures prevented helper-path validation. | Rerun after authentication stabilizes. |
| `BooleanAndNonBooleanExpectedValues.cy.ts`, `ExecutionAndCoverageValidations.cy.ts` | No runner output in a reported run. | Verify spec collection and runner artifacts first. |
| `EditMeasureActionCenterAccessibility.cy.ts` (MAT-10348) | DEV full run found conflicting outer SpeedDial and nested focusable-button names for Review, View Human Readable, and Share/Unshare. | Resolve the product defects in `docs/bugs/MAT-10348-defect-report.md`, then re-enable the defect-linked accessible-name and focus-order assertions. |

## Next Architecture Targets

### Section 508 POC

The POC currently covers the UMLS header, Measure List action center, Edit
Measure action center, and Edit Measure Details. Add one bounded, reusable
workflow at a time to reach the six-to-eight representative-state target.

1. **MAT-10559 — Layout and navigation:** verify landmarks, skip navigation,
   keyboard focus order, and accessible navigation/menu behavior.
2. **MAT-10351 / MAT-10564 — Population Criteria:** cover tab navigation,
   expanded and collapsed content, validation, and scoped accessibility scans.
3. **MAT-10354–MAT-10358 / MAT-10565–MAT-10566 — Test Case workflow:** cover
   one representative journey across the action center, collapsed sidebar,
   Available and Added tabs, pagination, and builder keyboard interaction.
4. **MAT-10561 — Create Measure dialog:** verify its accessible name, initial
   focus, focus trap, Escape behavior, validation, and focus return.

Defer MAT-10562 (Edit Measure Page) unless an acceptance criterion is not
already covered by the Edit Details or Edit Action Center specs. Treat
MAT-10560 as list/search/table coverage beyond the existing Measure List
action-center checks. Schedule CQL tickets MAT-10350 and MAT-10563 after these
higher-risk workflows. MAT-10530 is final evidence and triage work, not a
separate Cypress feature spec. Keep reviewer-role coverage DEV-targeted and
skipped in TEST until reviewer functionality is promoted there.

### UI reliability

- **MAT-10896 — Invalid Patient `meta.profile` in the Added tab:** After the product fix is available, add a negative UI test using a dedicated malformed test-case bundle. Start from a valid QI-Core bundle, change only the Patient resource's `meta.profile` from an array to a string, save/import the test case, and open its Added tab. Verify the page stays usable and shows the product-defined validation feedback instead of throwing `entryProfiles.map is not a function`; confirm the JSON can still be opened and corrected. Keep `TestCaseJson_Valid` valid and confirm the exact feedback contract with the ticket before asserting its text.
- Remaining raw numeric Expected/Actual consumers and legacy openings without concrete readiness selectors.
- Replace remaining `QiCore6Cql.cqlCMS1017` consumers with the self-contained ratio/encounter fixture or refreshed VSAC OIDs. TEST returns `400` for every VSAC value set declared by the legacy fixture; the focused ratio encounter smoke scenario now passes with the self-contained fixture.
- Remaining forced interactions in `TestCasesPage.ts`, import validation, highlighting, and editor flows.
- Remaining export specs with repeated unzip/download setup.
- `OktaLogin.ts` fixed waits and shared authentication readiness.
- Global `uncaught:exception` suppression in `cypress/support/e2e.ts`.
- Skipped tests requiring an owner, ticket, or removal decision.

### Service tail

- `DeleteTest-Case.cy.ts`.
- `CorrectExpectedValues.cy.ts`.
- Assess and migrate the primary UI and service `MeasureBundle` specs from
  QI-Core v4.1.1 to v6.0.0. Preserve UI-to-Bundle persistence checks while
  keeping Bundle API-contract and negative-response coverage in the service
  suite.
- Remaining admin, measure, and test-case specs surfaced by the next audit.
- Transfer-spec overlap after account-state issues are resolved.

## Recently Completed

### Shared infrastructure

- Upgraded Cypress to 16.1.0 and updated configuration, public environment exposure, plugin loading, failed-test selection, and lifecycle command-chain ownership. Clean `npm ci`, binary verification, compile, and focused Cypress validation pass.
- Removed inactive `cypress-axe@1.7.0` and unused `axe-core` because its declared Cypress peer range ends at v15 and blocked clean Cypress 16 installation. Reintroduce accessibility automation only with a Cypress 16-compatible integration.
- Proven QDM code-system option normalization: the shared selector accepts the domain value `LOINC` and the rendered `http://loinc.org` data-testid. Focused cohort, ratio, and CV QDM consumers pass; the former headless code-system blocker is resolved.
- Proven lifecycle chain ownership across navigation retry, login/logout, cleanup, global user release, and QRDA export hooks. Commands must return their terminal Cypress chain to prevent work from executing after teardown.
- Centralized user-scoped fixture, token, ID, cleanup, lock, share, measure-group, test-case, and CQL-library request mechanics through `TestData` and domain helpers.
- Added bounded Cypress worker inactivity handling and CI diagnostics.
- Removed helper-level fixed waits from `CQLEditorPage`, `CQLLibraryPage`, and `MeasureGroupPage` paths covered by focused tests.
- Audited WebInterface full-document Monaco CQL replacement consumers and removed the remaining direct Save clicks in `CQLChanges.cy.ts`, `MeasureButtons.cy.ts`, and `RunAndExecuteTestCaseButtonValidations.cy.ts`. Valid CQL uses the shared settled save path; intentional invalid-CQL flows use the validation-submit path. The changed scenarios passed headless in TEST (2/2 and 4/4 respectively).

### Test-case reliability

- Proven FHIR Expected/Actual stabilization for ratio scenarios with observations. Checkbox flows use the helper to wait for the initial terminology expansion and normalize post-refresh selections; Encounter-basis numeric flows wait for that expansion before entering base expectations and require observation rows before entering their values. When the first numeric write triggers the expansion, the final inputs are cleared and re-entered after it settles. Five focused smoke specs pass.
- Proven native, destination-aware navigation for Test Cases, Details, JSON, Expected/Actual, and Highlighting Results.
- Retested the Ratio Patient measure-observation Expected/Actual assertions after MAT-10284; the product defect is resolved, and both specs now use the shared numeric-entry and Details-tab helpers.
- Proven shared checkbox and numeric-entry helpers across Qi-Core and QDM split-panel and non-panel layouts.
- Proven shared checkbox persistence through save, reopen, and named list-status validation in QDM Expected/Actual flows.
- Stabilized QDM demographics, row checkbox selection, search, SDE navigation, clone/copy, execution, highlighting, validation, and action-center flows.
- Stabilized Qi-Core population values, search, invalid-case navigation, non-owner execution, list coverage, and versioned clone/import flows.
- Corrected invalid-test-case execution expectations: the option permits submission, while an unparseable patient bundle is explicitly rejected with `400` and remains `Invalid`.

### Measure lifecycle and export

- Stabilized draft/version setup, retry-safe unique names, missing-CQL validation, and delete confirmation/toast contracts.
- Proven Qi-Core and QDM negative export paths without using success-only export helpers.
- Stabilized QI-Core and QDM human-readable export assertions: QI-Core accepts either supported representation of absent Copyright/Disclaimer metadata, and QDM rich-text assertions preserve ordered content while ignoring renderer-only whitespace layout.
- Proven versioned QDM export from the same measure edit session after settled CQL save and action-center rerender.
- Proven Population Criteria native activation with destination readiness; the ratio observation product defect remains separate.

### Libraries, sharing, and transfer

- Stabilized library comparison, history display names, sharing/drafting, name-based admin transfer, saved-code permissions, and list searching.
- General account display-name lookup now lives in `TestData`.
- Fixed CQL library transferred-user versioning to authenticate as the transferee while reading the original owner fixture; focused TEST coverage passes.
- Migrated CQL Library creation and validation coverage from QI-Core v4.1.1 to US Quality Core v0.5.0, including a valid USQC CQL fixture, model-specific selectors, duplicate-name setup, and name-filtered post-create navigation; the full spec passes.
- Migrated CQL Library transfer coverage from QI-Core v4.1.1 to QI-Core v6.0.0 using the existing QI-Core 6 cohort CQL fixture.
- Migrated CQL Library version, draft, invalid-CQL, and version-comparison UI coverage from QI-Core v4.1.1 to QI-Core v6.0.0; all five lifecycle specs pass. The shared draft-request capture stores the resulting library ID through `TestData` and is proven by both draft and compare consumers.
- Completed the QI-Core v4.1.1 end-to-end smoke migration to QI-Core v6.0.0. The legacy end-to-end folder is retired; focused TEST runs prove the replacement scenarios, including the CV Patient Measure Observation fixture.

## Latest Audit Signal

Command: `npm run quality:no-focused-tests` on 2026-12-11.

| Metric | Count |
| --- | ---: |
| Specs | 345 |
| Spec lines | 75,953 |
| Shared files | 42 |
| Shared lines | 22,996 |
| Support files / lines | 4 / 747 |
| Scripts / lines | 10 / 1,664 |
| Skipped tests | 63 |
| Manual fixture paths | 36 |
| Manual access-token plumbing | 0 |
| Fixed waits | 13 |
| Forced interactions | 128 |
| Unapproved global exception suppression | 0 |

Largest current concentrations:

- `TestCasesPage.ts` and remaining consumers that bypass its navigation/editor helpers.
- `OktaLogin.ts` fixed waits and shared startup latency. The remaining `TestCasesPage`, `TestCaseBuilder`, and `EditMeasurePage` waits are documented intentional exceptions: server-refresh polling, local Builder dirty-state settlement, and the version modal's missing committed readiness state.
- Repeated full `OktaLogin.Login()` calls in UI specs that do not validate authentication or switch users. `DeleteCQLLibrary.cy.ts` confirmed the session-cached path is applicable; audit other candidates individually.
- Import, highlighting, and editor specs with forced interactions.
- Remaining service-tail fixture plumbing.
- The approved temporary global exception handler; it remains excluded from the audit and should be removed only after the product cancellation exception is resolved.

## Completed Priority

### P1 — Shared Helper and Infrastructure Hardening

Status: Done.

Shared helpers now own the reusable fixture naming, authentication, request setup, and common domain mechanics previously duplicated across page objects and specs. Remaining work is consumer migration, UI reliability, and service-tail cleanup.

## Replan and Validation

After each meaningful slice:

1. Run the baseline checks.
2. Run at least one focused spec for every changed shared path.
3. Compare `npm run quality:audit` when counts may have materially changed.
4. Update this backlog only for completed work, new blockers, changed priorities, or material count changes.
5. Commit at a proven boundary.

Baseline:

```bash
npm run compile
npm run quality:no-focused-tests
git diff --check
```

Focused validation should use the environment and spec closest to the changed behavior. For TEST regression proof, include `--env configFile=test`.

## Done Signals

- Test intent is clearer.
- Repeated mechanics moved behind an existing or justified named helper.
- Negative states remain explicit.
- Static checks pass.
- Focused coverage passes or a product/environment blocker is documented with the original assertion preserved.
