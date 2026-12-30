# MADiE Cypress Automation Guidelines

Last updated: 2026-12-11

This document contains stable automation rules. Current priorities, audit counts, proof status, and blockers belong in `docs/quality/test-refactor-backlog.md`.

## Decision Order

When rules compete, use this order:

1. Reliability
2. Test isolation
3. Helper reuse
4. Readability
5. Speed
6. Minimal code change

Add guidance only when it is supported by committed code, focused validation, audit output, or a team decision.

## Test Boundaries

- Service specs under `cypress/e2e/Services/` should set up and verify service behavior through APIs.
- UI specs under `cypress/e2e/WebInterface/` should reserve the browser for rendering, navigation, permissions, editor behavior, and user interaction.
- Complete API-supported measure, group, library, and test-case setup before UI login. Prefer one login and one continuous UI session.
- When a UI scenario needs valid, translated measure CQL only as setup, use `TestData.saveMeasureCql(...)` or `TestData.saveCurrentMeasureCql(...)` with `TestData.expectSavedMeasureCql(...)` before browser interaction. Visit and save through the CQL Editor only when the scenario verifies editor behavior or its visible validation.
- Page objects own UI interaction. `TestData` and domain request helpers own tokens, fixture paths, IDs, and service setup.
- Keep negative authorization, validation, and error assertions explicit when setup moves to APIs.
- Before adding a UI route intercept for an API transition, search `cypress/e2e/Services/` and the domain request helpers for existing API-contract coverage. Reuse that coverage as the API source of truth. Add or extend a service spec only when the endpoint's success, validation, authorization, or payload contract is otherwise uncovered; a UI synchronization intercept alone does not require duplicate service coverage.
- For feature-flagged contracts, keep current coverage active and add new coverage alongside it. Put persistence and payload checks in service specs first.
- When asserting FHIR extensions, locate the extension by its `url` before checking its value. Extension array order is not a service contract and can change when a new extension is emitted.

## Reviewer Account Isolation

- Use `OktaLogin.ReviewerLogin()` only for reviewer-role UI coverage. It reserves an available reviewer account (`harpUser2` / `MadieTestUser1` or reviewer-only `harpUser4` / `test.MadieUser5`, configured by `TEST_USERNAME4`) through the shared user lock, so parallel specs cannot share its session.
- When author-side setup must grant access to the dynamically allocated reviewer, call `OktaLogin.reserveReviewer()` before that setup, grant access to `OktaLogin.getReviewerUser()`, then call `OktaLogin.ReviewerLogin()` to use the same reserved account.
- Reviewer specs must call `OktaLogin.releaseReviewer()` in `afterEach`. If reviewer tests wait for the user lock or time out, first check whether another primary-user spec is using `harpUser2` or a prior run left its lock file marked.
- Do not remove `harpUser2` from the primary user pool unless CI concurrency and replacement-account capacity have been reviewed. Keep additional reviewer-only accounts out of that pool and add them to the reviewer allocator instead.
- Lock files are tracked to define the available account slots, not to retain runtime state. Before committing, ensure every entry in `userLock.json` and `altUserLock.json` is `false`; never commit a lock marked `true`.
- Split large specs by behavior only after shared setup and data helpers are stable.

## Test Data and API Helpers

- On Cypress 16+, read secrets only through `cy.env()` and keep them inside Cypress command-chain support code. Use `Cypress.expose()` only for public configuration or non-secret per-spec state such as allocated account-slot names; never expose credentials, tokens, passwords, or API keys.
- Never log or assert a raw token, cookie value, API key, or password. Disable Cypress command logging for credential-bearing authentication requests and cookie writes, and assert only non-sensitive presence or status conditions.
- Initialize shared secret configuration from a root support hook before specs use authentication, `Environment`, or API helpers. Keep authentication configuration lazy so support-file imports do not access secrets before that hook runs.
- Use owner-aware `TestData` helpers for `selectedUser` and `selectedAltUser`.
- Put setup in `beforeEach` only when every test in the suite requires it. Create scenario-specific records in the test or a named scenario helper so visibility, layout, and negative tests do not pay for unrelated data setup.
- Prefer `fixturePath`, `readFixture`, `writeFixture`, `readMeasureId`, `readCqlLibraryId`, `readTestCaseId`, and related helpers over hand-built fixture paths.
- Prefer `withAccessToken`, `requestWithAccessToken`, and domain request helpers over inline cookie or token plumbing.
- Custom Cypress commands that enqueue authentication or API work must return their final Cypress chain. Returning `void` allows later setup requests to run before authentication has completed.
- `before`, `beforeEach`, `afterEach`, and `after` hooks that invoke Cypress commands must return the final Cypress chain. This is especially important for login, logout, navigation retries, cleanup, and user-release tasks; otherwise Cypress can close the hook while queued work continues into the next test or after global teardown.
- Default ordinary same-user UI scenarios to `OktaLogin.SessionLogin()`. It caches the browser session and removes repeated external Okta transitions. Use full `OktaLogin.Login()` only when the scenario tests authentication, switches users or roles, uses reviewer login, or invokes `UILogout()` in its teardown.
- When a scenario edits a measure as its owner and then opens it as a shared user, release the owner's measure lock through `TestData.requestMeasureLock('DELETE')` in the owner API session before switching accounts. UI logout alone may leave an In-Use modal that blocks the shared user's navigation; assert the unlock response before proceeding.
- Every suite that creates mutable data must have an explicit cleanup owner and lifecycle path. Pair API or UI creation with the existing owner-aware cleanup helper in `afterEach` or `after`; do not leave an empty cleanup hook. Cleanup must return its final Cypress chain and log a non-success response rather than silently ignoring orphaned test data. A temporary debugging run may intentionally retain data, but that exception must stay local and must not be committed.
- For test-case execution UI coverage, wait for the save or execution response before asserting highlighting or status. When returning to the list, wait for `GET /api/measures/{measureId}/test-cases` and assert the named test-case row instead of a generic visual-status selector. When updating several controlled Expected/Actual inputs, reassert previously entered values after each update and validate the save payload before execution.
- Test-case JSON validation is asynchronous. Treat `Pending` and `Validating` as in-progress states; do not report an HAPI outcome as a completed validation failure until the validation status is terminal. Keep polling the refreshed test-case list, then report diagnostics for a completed invalid result.
- Use `TestData.getAccountDisplayName(harpId)` for UI text that includes a display name and HARP ID.
- Generate unique names inside retryable hooks such as `beforeEach`; spec-load names can collide when Cypress retries setup.

Reuse these established paths before adding request code:

- Measures: `requestMeasure`, `readMeasure`, `requestMeasureById`, `updateMeasure`, `updateCurrentMeasure`.
- CQL: `saveMeasureCql`, `saveCurrentMeasureCql`, `expectSavedMeasureCql`, `translateFhirCql`, `translateQdmCql`.
- Lifecycle: `requestMeasureBundle`, `requestMeasureExport`, `requestMeasureDraft`, `requestDraftStatus`, `versionMeasure`, `requestAdminMeasureDelete`, `requestMeasureDeleteAction`.
- Groups and test cases: `requestMeasureGroup`, `requestMeasureGroupById`, `requestMeasureGroupStratification`, `requestMeasureTestCase`, `requestMeasureTestCaseList`, `requestTestCaseImports`.
- CQL libraries: `requestCqlLibrary`, `readCqlLibrary`, `requestCqlLibraryById`, `updateCqlLibrary`, `updateCurrentCqlLibrary`, `searchCqlLibraries`, `versionCqlLibrary`, `draftCqlLibrary`, `requestVersionedCqlLibrary`.

## Selectors and Row Targeting

- Prefer selectors in this order: `data-testid`, accessible role/name, stable text, stable container plus child, then CSS class.
- Put reusable selectors in the relevant page object. Inline selectors are acceptable for one-off assertions.
- Reuse `UmlsHeader` for UMLS header interactions and `UmlsConnection.ensureConnected()` for UMLS connection setup or cleanup. Accessibility specs should keep semantic assertions and scan policy in the spec. A disconnected-menu scenario may use the UI to disconnect temporarily, but must restore the API connection in `afterEach`.
- For rich-text fields, type into the editable `*-rich-text-editor-content` element, not its outer wrapper. Wrapper text can appear correct even when the value submitted by Save is empty; verify the saved value after the form reloads.
- Select created rows by stored ID, generated name, title, or case number tied to the scenario. Do not rely on row index or table order.
- For autocomplete or multi-select options, target the exact displayed value or a dedicated `data-testid`; do not select `first()` or `last()` unless the scenario specifically validates ordering.
- When a control's visible label and stable DOM value differ, keep that normalization in the existing domain helper. For example, QDM code-system selection accepts `LOINC` while the rendered option may identify itself as `http://loinc.org`; consumers must use `QDMElements` rather than duplicate option selectors.
- Account for pagination and submitted search state before assuming a created row is visible.
- On paginated library lists, submit the generated library name with `CQLLibrariesPage.searchForLibraryByName(...)` before selecting or opening its row; pair the filtered UI row with the stored library ID when an action targets that library.
- Do not assert `be.enabled` on non-form containers such as MUI SpeedDial roots or anchor-backed tabs. Target the actual button or use `aria-disabled`.
- For MUI SpeedDial action centers, scope child actions to their parent container and scroll the main trigger before opening it. Do not scroll a child action after opening the menu; that interaction can collapse the SpeedDial.
- Measure exports launched from the list or edit action centers open the Export Measure dialog. Use `MeasuresPage.openExportDialog()`, `selectExportOption(...)`, and `submitExport()`; assert the selected radio state.
- Do not assert export preparation with generated MUI class names. Register `MeasuresPage.interceptExportRequest()` before submit, verify the export response with `waitForExportRequest(...)`, then assert the existing completion icon and success message.
- Human Readable exports use their own modal. Use `EditMeasurePage.assertHumanReadableExportOptions()` and `selectHumanReadableExportOption(...)`; verify neither radio is selected and Export is disabled before selection, rather than treating it as the standard Export Measure dialog.
- Keep recurring test-case Action Center tooltip selectors and accessible-label assertions in `TestCasesPage`; specs should call the named helper rather than duplicate the UI copy contract.

## Navigation and Readiness

- A selected tab is not proof that its content rendered. Pass a destination readiness selector whenever the next command depends on tab content.
- Use the Measure and Library list Filter By helpers instead of raw dropdown interactions. The Measure helper scrolls and re-queries the control because a fixed ancestor can otherwise cover it.
- When a library scenario does not validate header navigation, enter the Libraries workspace through `CQLLibrariesPage.openLibrariesList()`; it visits `/cql-libraries` and waits for the library list to render.
- Use the shared native activation paths for Test Cases, Details, JSON, Expected/Actual, and return navigation. Cypress actionability scrolling can shift split views or leave stale content mounted.
- When a tab can already be selected, make activation idempotent: assert it is available, then native-click only when `aria-selected` is not `true`. Clicking an active tab can remount its panel and detach Cypress's subject.
- Use `EditMeasurePage.openPopulationCriteriaTab(...)` after CQL saves or route updates, with a concrete Population Criteria control as readiness.
- When opening a versioned measure in View mode, configure action helpers not to expect edit-only CQL content.
- After route-changing actions, verify the intended page content, not only the URL. MADiE can update the route before React remounts the destination.
- After saves, wait for a settled condition such as a disabled Save button or completed request. A success toast alone may precede the final rerender.
- A completed list request does not guarantee React has rendered its response. When comparing table rows with that response, put the DOM comparison in a retryable `.should(...)` callback rather than a one-time `.then(...)` callback.
- Name route aliases for the domain transition or rendered state they synchronize (for example, `measureListRefreshForExport`), not an implementation assumption such as `reload`. Pair measure-list aliases with `MeasuresPage.waitForMeasureListRefresh(...)`.
- For UI route synchronization, use a relative `RouteMatcher` with the exact HTTP method and stable pathname. Prefer `pathname: '/api/measures/*/version'` for dynamic resource IDs over an environment-specific absolute URL or a broad regular expression; use query matching only when the scenario verifies a query parameter.
- After editing test-case elements, use `TestCasesPage.saveTestCaseAndWait()` before opening Expected/Actual or another panel that depends on the saved test-case state.
- When a transient success toast can obstruct the next UI action, use `Toasts.clearToast(selector, expectedText)` to verify its message and settle the toast; automatic dismissal is also a settled state.

## Test Case Split Views

- FHIR R4 Bundle fixtures must use an absolute URI for every `entry.fullUrl`; a bare resource ID fails Bundle validation and prevents reliable test-case execution.
- For full-document replacement in the Test Case JSON Monaco editor when its default Bundle is present, use `MonacoEditor.replaceDocumentAfterNativeClear(...)` through the native-clear option in `TestCasesPage.createTestCase(...)` or `editTestCaseJson(...)`. Focus Monaco's `.native-edit-context`, clear the entire document natively, and verify it is empty before CDP insertion; bracket-only selection can leave a closing brace, while CDP insertion into an active selection can append a second JSON document.
- Use `openExpectedActualTab(...)`, `checkExpectedActualCheckbox(...)`, `uncheckExpectedActualCheckbox(...)`, and `typeExpectedActualValue(...)` instead of raw split-panel interactions.
- Do not pre-assert visibility on clipped Expected/Actual inputs when the shared helper already normalizes the panel.
- Toggle Highlighting Results through the shared Results-header helper; the split-view sash can cover the right-edge icon.
- Keep clear and type contiguous for controlled React inputs that restore prior values between events; assert the final value after re-querying.
- Use `typeExpectedActualValue(...)` for every Expected/Actual text or numeric field. Pass `{ clearFirst: true }` only when replacing an existing value; initially empty controlled inputs must use the helper's default type-only mode to avoid a clearing rerender.
- Use `checkExpectedActualCheckbox(...)` and `uncheckExpectedActualCheckbox(...)` for every Expected/Actual checkbox; do not use raw checkbox commands in the split panel.
- Treat `checkExpectedActualCheckbox(...)` as an idempotent state setter: it preserves an already-checked control and checks only when necessary. Do not assume a new test case begins unchecked.
- Do not make Expected/Actual progress depend on `PUT /api/terminology/value-sets/expansion/fhir`. The request is conditional and may be absent under parallel execution. Use the generic checkbox or numeric helpers, then verify the saved values after reopening Expected/Actual and verify the save/run responses.
- Confirm the rendered control type before selecting the interaction. Encounter-basis flows can render Initial Population, Denominator, and Numerator as numeric text inputs; clear any prepopulated numeric value before typing its final value.
- Use `ensureExpectedActualCheckboxesAfterFhirExpansion(...)` only when an individual flow has independently proven that it requires post-refresh checkbox reconciliation. Pass `false` for its initial-expansion argument when the refresh is optional.

## CQL and Population Criteria

- Reuse `CQLEditorPage.saveCql(...)` for legacy Ace measure CQL and `CQLEditorPage.saveMonacoCql(...)` for Monaco measure CQL. Both wait for the normal UI Save settlement when later setup depends on compiled CQL. Use `saveMonacoCql({ appendText })` to append literal CQL before saving, and `replaceMonacoCqlDocument(...)` or `replaceMonacoCqlDocumentFromFile(...)` rather than duplicating the measure editor selector in specs.
- After replacing valid Monaco CQL, use `saveMonacoCql({ appendNewLine: true, waitForDisabled: true })` rather than clicking Save directly. The newline is appended after the replacement, making the editor dirty before the normal save and validation settlement. Keep invalid-CQL scenarios explicit so they can assert their intended error state.
- Parameter Builder's Apply control inserts only a `parameter "name"` declaration. Use `CQLEditorPage.applyParameter(name, type)` to apply first, append the type to that declaration in main Monaco CQL, then save through `save-cql-btn`. Assert the resulting CQL with `MonacoEditor.assertRenderedText(...)`; do not rely on the transient add-toast after the Monaco interaction re-renders the page.
- Saved CQL-builder tab counts are dynamic. Assert that the Saved tab is visible and then re-query it before clicking; assert the table state relevant to the scenario rather than text such as `Saved Codes(1)`. In non-owner UI tests, wait for the rendered table and assert unavailable controls instead of requiring an optional terminology request.
- Keep CQL fixtures as raw valid CQL; never embed Cypress key commands such as `{home}` or `{del}` in fixture content. For full-document replacement in the Ace editor, use `CQLEditorPage.replaceCqlDocumentText(...)`, which verifies the exact editor value and triggers MADiE's dirty-state handling before the normal UI Save.
- For basic Monaco CQL keyboard entry, use `MonacoEditor.type(...)` and `MonacoEditor.replace(...)`. They use `cypress-real-events` native click/key events. For a full CQL fixture where Monaco formatting is the accepted contract, use `MonacoEditor.insertTextFromFile(...)` for a blank document or `MonacoEditor.replaceDocumentFromFile(...)` for existing CQL; both use CDP `Input.insertText` after native focus. Use `MonacoEditor.appendDocumentText(...)` for CQL containing characters unsupported by `realType()`, such as braces. Assert validation message text through the generic-errors test id. Monaco virtualizes off-screen lines, so assert `.squiggly-error` only in a scenario where the marker is rendered; do not require it for every diagnostic. Keep fixtures raw—remove Cypress key commands such as `{home}` rather than inserting them through CDP. Do not use the browser clipboard as a CI contract until a focused test proves exact content and persistence in both headless and headed Chrome. The first headless CDP-granted paste attempt did not insert content; the headed attempt was invalid because manual editor interaction changed its contents.
- When a test needs a complete CQL document containing an unsupported construct, insert the whole document with `MonacoEditor.replaceDocument(...)` in one operation. Do not build it by appending after a save/rerender: the append position can be stale, placing the construct before `library` and producing unrelated parse errors.
- When a newly created measure intentionally has blank CQL, call `CQLEditorPage.openMonacoCqlEditor(timeout, false)` before inserting a fixture; the default readiness check requires nonempty CQL and is appropriate after saving or reopening populated CQL.
- On CQL Library Details, the tab can cover Monaco's top-left click target. Pass `center` as the focus position to `MonacoEditor.insertTextFromFile(...)` or `replaceDocumentFromFile(...)`, then make a native Monaco edit before Save. Confirm the library's saved CQL through `TestData.readCqlLibrary(...)` when the post-save editor surface is empty; a successful details save alone does not prove the CQL was submitted.
- When a scenario only verifies that text remains or is removed from the main CQL document, use `MonacoEditor.assertRenderedText(...)` or `assertRenderedTextDoesNotContain(...)`. Do not exercise Monaco's Find UI or assert its result counter as a proxy for document state.
- Create or update Population Criteria only after valid CQL has settled.
- When API setup creates a measure from raw CQL, call `TestData.saveMeasureCql(...).then(TestData.expectSavedMeasureCql)` before posting a measure group that references CQL definitions. `CreateMeasureAPI` stores the CQL but does not provide translated ELM; posting the group first can produce a server-side `500`.
- Use API group setup when the scenario does not validate the Population Criteria UI itself.
- Keep setup CQL minimal, but preserve the consuming workflow's semantic contract. For QDM Test Case demographics, use the canonical value-set-backed `SDE Ethnicity`, `SDE Payer`, `SDE Race`, and `SDE Sex` definitions; code-backed substitutes can compile but provide the wrong option shape to the UI. For episode-based groups, selected population definitions must return lists of the same non-Boolean QDM type.
- Preserve intentional invalid-CQL UI flows when the test verifies editor error persistence or visible validation behavior.
- For export-only missing/invalid CQL scenarios, seed the measure state through `TestData.readMeasure(...)` and `TestData.updateMeasure(...)`, assert the saved `cql` or `cqlErrors` field, then use the UI to verify export blocking. Do not make export coverage depend on Monaco editing or translator acceptance when editor validation is not the behavior under test.
- In human-readable export assertions, validate generated measure-group and population IDs by their presence and expected format, not legacy placeholder values such as `Group_1`.

## Assertions and Error Handling

- Assert durable UI contracts: stable selectors, meaningful text fragments, request status, and destination state.
- Give each test one principal acceptance criterion. Shared setup may establish multiple prerequisites, but keep independently failing outcomes—such as tab visibility, list contents, exclusions, ordering, columns, and action availability—in separate tests.
- Use shared dialog and toast helpers when the same contract appears in multiple specs.
- Keep product failures visible. Do not weaken assertions to accept an incorrect state.
- Do not add broad `uncaught:exception` suppression. Any tolerated exception must be narrowly scoped and explained.
- Skipped tests require an owner, ticket, or removal decision.

## Waits and Interactions

- Do not add fixed waits. Use route aliases, visible/enabled assertions, save settlement, or purposeful polling.
- For a visible standard control, use Cypress's default `click()`. Do not add `scrollBehavior` as a workaround for viewport movement; first identify the component-specific interaction and reuse its established helper when one exists.
- Use `{ force: true }` only for intentionally hidden/native controls with a documented reason.
- Prefer `step(...)` over ad hoc `cy.log(...)` for reusable helpers or high-value flow narration.

## Refactoring

- Search for an existing helper before creating one.
- Move repeated mechanics behind domain-named helpers; do not abstract one-off code.
- During an editor migration, make small behavior-preserving refactors when they remove duplicate interaction code, obsolete editor selectors, fixture key commands, or missing cleanup. Do not combine unrelated redesigns with the migration.
- Preserve behavior and explicit negative assertions.
- Stop when duplication is reduced and the focused validation passes. Avoid style-only follow-up changes.
- Validate every shared-path change with static checks and at least one focused consumer.

## Quality-Audit Guardrail

- Before completing a created or edited spec, run `npm run quality:audit` and inspect the findings for every touched file.
- A new spec must introduce no quality-audit findings. An edited spec must not add findings, including manual fixture paths, manual access-token plumbing, fixed waits, forced interactions, focused tests, skipped tests, or global exception suppression.
- When an existing finding is in the changed scope, remove it using an established helper when the change is safe and preserves the test's behavior. If it is intentionally retained, document the reason in the code and report it in the change summary.
- Do not add `quality-audit-ignore` comments automatically. Use an inline suppression only when the selector or state is intentionally required, the underlying finding cannot be removed safely, and the comment names the check and gives a specific reason.
- Use a category-specific gate such as `node scripts/quality-audit.js --fail-on "manual access token plumbing"` when eliminating a category. Treat a nonzero result as evidence of remaining debt, not a substitute for focused test validation.

## Validation

Baseline:

```bash
npm run compile
npm run quality:no-focused-tests
git diff --check
```

For every changed TypeScript file, also run the targeted strict-null and
implicit-any check. This prevents new nullability, untyped callback, and Cypress
chain-subject errors without blocking on diagnostics in untouched legacy files:

```bash
npm run typecheck:touched -- cypress/path/to/changed-file.ts
```

Run focused Cypress coverage for each touched shared path. Use `--env configFile=test` for TEST regression proof.

### Cypress Upgrade and CI Baseline

For a Cypress major/minor upgrade, prove installation and runner startup before interpreting test failures:

```bash
npm ci
env -u ELECTRON_RUN_AS_NODE npx cypress verify
npm run compile
npm run quality:no-focused-tests
git diff --check
```

- Do not use `--legacy-peer-deps`, `--force`, or a committed npm configuration that suppresses peer-dependency conflicts to complete an upgrade. Resolve or remove the incompatible direct dependency instead.
- Verify every direct Cypress plugin's declared peer range during the upgrade. If an inactive plugin blocks a clean install, remove it rather than retaining an unsupported dependency solely for commented examples.
- `ELECTRON_RUN_AS_NODE=1` makes the Cypress Electron binary behave as Node and causes misleading `--no-sandbox`/`--smoke-test` verify errors. Clear it for manual verification; the headless project scripts already do so.
- After this baseline, run focused consumers for each changed shared path. Use a full parallel smoke run as CI confirmation, not as the first debugging tool for an unexplained failure.

## Intentional Exceptions

- `QDMMeasureVersion.cy.ts` keeps the invalid-CQL UI save path because it validates CQL error persistence.
- `DeleteCMSID.cy.ts` uses edit mode for CMS ID generation; it is not leftover saved-CQL setup.
