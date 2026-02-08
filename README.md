# Catawiki QA Assignment — Playwright + TypeScript (POM)

A focused UI test automation assignment demonstrating Playwright best practices against the Catawiki public website.

---

## Quick Start

### Prerequisites

- **nvm (macOS/Linux):** https://github.com/nvm-sh/nvm
  - macOS (Homebrew): `brew install nvm`
- **nvm-windows (Windows):** https://github.com/coreybutler/nvm-windows

### Setup

macOS / Linux:

````
bash source setup.sh```
````

Windows (PowerShell or Command Prompt):

```
bat setup.bat
```

### Run

```
bash npm test
```

### Results

```
bash npx playwright show-report
```

**Time:** < 5 minutes (network speed dependent)

---

## Assignment Overview

This project implements the Catawiki QA assignment requirements:

1. Search for **"train"**
2. Click the **second** lot in the results
3. Extract: **lot name**, **favorites/watchers**, **current bid**
4. **Console log** the extracted values
5. Include **at least 3 diverse test scenarios**

Main implementation:

- **Smoke tests:** `tests/ui/smoke/`
- Primary spec: `tests/ui/smoke/catawiki-search-lot-details.spec.ts`

---

## Test Approach & Architecture

- **Page Object Model (POM):** keeps locators and UI actions centralized so tests stay readable and easy to update.
- **Fixtures:** provides consistent test setup (cookie consent) and typed test-data injection across tests.
- **TypeScript (strict mode):** reduces runtime mistakes and improves refactoring confidence.
- **Organization philosophy:** the `smoke/` suite is the assignment’s “source of truth”; other folders are examples and extensions.

---

## Project Structure

```

text src/ pages/ Page Objects (POM) tests/ baseTest.ts Playwright base fixture (consentedPage) fixtures/ consentedPage.fixture.ts Cookie consent handler test-data.ts Typed fixtures for scenarios and keywords config/test-data/ search-keywords.json Pure data (no logic) ui/ smoke/ Main assignment implementation regression/ Additional functional coverage (examples) experimental/ Variant approaches (examples) API/ performance.spec.ts Example non-functional sampling
```

Note: **`tests/ui/smoke/` contains the actual assignment implementation.** Other folders are provided as examples/placeholders for a more realistic project layout.

---

## Running Tests

Run everything:

```
bash npm test
```

Run the main assignment (smoke) suite:

```
bash npx playwright test tests/ui/smoke
```

Run by tag:

```

bash npx playwright test --grep @smoke npx playwright test --grep @regression npx playwright test --grep @edge-cases npx playwright test --grep @negative
```

Run a single spec:

```

bash npx playwright test tests/ui/smoke/catawiki-search-lot-details.spec.ts
```

Debug mode (Playwright Inspector):

```

bash npx playwright test --debug
```

Expected console output includes extracted lot details:

```

text === Lot Details === Name: Favorites: Current Bid: ===================
```

---

## Viewing Results

Console output:

- Printed during the run (includes extracted lot details).

HTML report:

```

bash npx playwright show-report
```

Artifacts:

- HTML report: `playwright-report/`
- Test artifacts (screenshots/traces, depending on config): `test-results/`

---

## Test Organization & Tags

- `@smoke` — main assignment implementation (`tests/ui/smoke/`)
- `@regression`, `@edge-cases`, `@negative` — additional coverage examples

Run smoke tests:

```
bash npx playwright test --grep @smoke
```

---

## Troubleshooting

### “Access denied” or the site behaves differently

The public site may behave differently in headless mode. Prefer headed runs:

```

bash npx playwright test --headed
```

### Cookie banner blocks interactions

Cookie consent is handled via:

- `tests/fixtures/consentedPage.fixture.ts`

### Missing Playwright browsers

```

bash npx playwright install
```

### Commands are not found

Use `npx` to run local tools:

```

bash npx playwright --version npx tsc --version npx eslint --version
```

---

## Assignment Completion

Implemented:

- ✅ Search for **"train"**
- ✅ Open the **second** lot in the results
- ✅ Extract and log **lot name**, **favorites/watchers**, **current bid**
- ✅ Minimum 3+ diverse scenarios
- ✅ Cookie consent handled via fixture

Coverage summary:

- Smoke tests cover the end-to-end assignment flow.
- Additional suites provide examples for broader coverage.

---

## Development Approach

This project was built with **AI-assisted development** and deliberate review cycles.

- **CCC directives:** the `ccc-*.md` documents act as a lightweight “standards system” to keep architecture and test patterns consistent.
- **Prompting strategy:** persona + task + constraints, then iterative refinement based on linting, reliability, and readability.
- **Intent:** the value is in the structure, trade-offs, and correctness—not in pretending everything was handwritten.

---

## Future Improvements

- **Mobile testing:** responsive validation and device-specific flows.
- **Cross-browser and cloud testing:** BrowserStack, TestMu, or similar platforms for broader coverage and real-device execution.
- **Browser version testing:** validate `current` and `current-1` browser versions.
- **Additional scenarios:** accessibility checks, visual regression, deeper API validation, and more negative paths.

---

## Notes for Reviewers

Start here:

````

bash npx playwright test tests/ui/smoke/catawiki-search-lot-details.spec.ts```

Key files:
- `tests/ui/smoke/catawiki-search-lot-details.spec.ts`
- `src/pages/` (Page Objects)
- `tests/baseTest.ts` and `tests/fixtures/` (fixtures and test data)
````
