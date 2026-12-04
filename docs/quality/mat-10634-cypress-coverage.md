# MAT 10634 Cypress Coverage

This matrix records the browser-verifiable coverage for coding component value-set expansion. It does not treat Cypress as proof of server logs, VSAC implementation details, VSES implementation details, or compose-rule processing; those contracts belong in the affected service repositories.

| Acceptance area | Cypress scenario | Location | Status |
| --- | --- | --- | --- |
| Non-VSAC preferred binding exposes the expanded codes | Add a QiCore Encounter, select `ActEncounterCode` for `Encounter.class`, and select `AMB`. | `BuilderBasicTestCase.cy.ts` — CQL fallback scenario | Automated |
| Non-required binding failure offers a used CQL value set | Use `Encounter.type`, whose primary expansion is unavailable, then select the used VSAC CQL value set `Encounter Inpatient` and code `183452005`. | `BuilderBasicTestCase.cy.ts` — CQL fallback scenario | Automated |
| Custom Code remains usable after non-required binding failure | Use the same `Encounter.type` failure, select Custom Code, enter a SNOMED CT system and code, save, and validate JSON. | `BuilderBasicTestCase.cy.ts` — Custom Code scenario | Automated |
| Saved test case remains valid | Save each scenario and assert JSON validation is Valid plus the selected coding appears in JSON. | Shared assertion in `BuilderBasicTestCase.cy.ts` | Automated |
| VSAC-domain value set uses VSAC expand | A stable VSAC-bound coding component and request contract are required. | Not yet implemented | Gap |
| Failure message says no codes were found and Custom Code can be used | The story assigns final error copy to MAT-10577. | Not yet implemented | Deferred to MAT-10577 |
| Expansion failure is logged | Server-side log behavior. | Terminology service tests or environment log review | Outside Cypress scope |
| No compose-rule expansion occurs | Service implementation behavior. | Terminology service tests | Outside Cypress scope |
| Required binding failure continues to require Help Desk support | Requires a stable required-binding failure workflow and its validation/help-desk UX. | Not yet implemented | Gap |
| Other coding components use the aligned flow | Requires a component changed by the PR beyond Test Case Builder. | Not yet implemented | Scope-dependent gap |

## Current setup constraint

The CQL editor currently validates declared value sets through VSAC. The fallback scenario therefore uses the established VSAC `Encounter Inpatient` value set. The separate `Encounter.class` flow uses `ActEncounterCode` to retain non-VSAC preferred-binding coverage.
