# Confluence CI Reporting SOP

Paste this procedure into an `/expand` macro at the bottom of the CI reporting page.

## One-time setup

1. Attach `ci-history.csv` and `test-history.json` to the Confluence page through **More actions (...) > Attachments**.
2. Insert a **Table from CSV** macro that uses `ci-history.csv`.
3. Insert two **Chart from Table** macros based on that CSV table:
   - **Pass Rate Stability**: `Date` on the X axis; `ServicePassRate`, `UIPassRate`, and `OverallPassRate` as series.
   - **Runtime & Flakiness**: `Date` on the X axis; `DurationMin` and `Retries` as series.
4. Insert a **Table from JSON** macro that uses `test-history.json`. Its flat fields are `build`, `date`, `lane`, `spec`, `test`, `status`, `attempts`, `durationSec`, and `error`.
5. Add **Table Filter** controls to the JSON table for `lane` and `status`.
6. Create **Pivot Table** views from the JSON table:
   - **Repeat Offenders**: filter `status = Failed`; rows `test` then `spec`; values Count of `build`; retain `lane` and `error` as displayed fields.
   - **Flakiness**: filter `status = Flaky`; rows `test` then `spec`; values Count of `build`; retain `lane`.
   - **Slow Specs**: filter `status = SlowSpec`; rows `spec`; values Average and Maximum of `durationSec`; retain `lane`.

## Per-build update

1. Download `run-row.csv`, `run-test-rows.json`, and `confluence-summary.html` from the Jenkins build artifacts.
2. Download the current `ci-history.csv` and `test-history.json` from the Confluence page attachments.
3. Append line 2 of `run-row.csv` to the bottom of `ci-history.csv`.
4. Append every object from `run-test-rows.json` to the top-level JSON array in `test-history.json`. Keep valid JSON: add commas between objects, do not add a trailing comma, and preserve the opening `[` and closing `]`.
5. Re-upload `ci-history.csv` and `test-history.json` with exactly the same filenames so their macros keep working.
6. Open `confluence-summary.html` in a browser, copy its rendered content into the page's **Latest Run Summary** section, and publish the Confluence page.

## Troubleshooting

- Hard-refresh the browser with `Ctrl+Shift+R` if a replaced attachment appears stale.
- Avoid duplicate attachment names such as `ci-history (1).csv` or `test-history (1).json`; the macros point to the exact original filename.
- Keep `DurationMin` numeric in the CSV for charting; `Duration` is the human-readable `H:MM:SS` value.
- JSON must remain one valid array. A blank trailing line is harmless, but a trailing comma or copied Markdown fence is not.
- The HTML summary intentionally shows only the top 15 failures. Use Jenkins artifacts and the Repeat Offenders pivot for the full failure set.
