# Implementation Plan: Simple Calculator

## Overview

Build a two-tier web application: a Node.js HTTP server (`server.js`) that handles arithmetic via `POST /calculate` and serves static files, and a thin browser frontend (`public/index.html`, `public/app.js`, `public/style.css`). All arithmetic logic lives server-side. Implementation proceeds bottom-up: project scaffolding → backend core → frontend → property-based and unit tests → integration wiring.

---

## Tasks

- [x] 1. Scaffold project structure and configure dependencies
  - [x] 1.1 Initialize Node.js project and install test dependencies
    - Run `npm init -y` to create `package.json`
    - Install `fast-check` and a test runner (e.g., `jest` or Node's built-in `node:test`) as dev dependencies
    - Add `"test"` script to `package.json`
    - Create top-level directories: `public/`
    - _Requirements: 7.1, 7.5_

- [x] 2. Implement the backend server
  - [x] 2.1 Implement the arithmetic and validation module
    - Create `calculator.js` (or export functions inline in `server.js`) that exposes:
      - `calculate(operand1, operand2, operation)` → returns `{result}` or throws a typed error
      - Validation helpers: `isFiniteNumber(v)`, `isSupportedOperation(op)`
    - Handle all five operations (`+`, `-`, `*`, `/`, `%`)
    - `isSupportedOperation` already includes `%` ✓ — still needed: add `case '%': result = operand1 % operand2; break;` to the `switch` statement in `calculate()`
    - Throw on division by zero, modulo by zero, unsupported operation, non-finite result
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 5.1, 6.1, 7.3_

  - [ ] 2.1b Add modulo-by-zero guard to `server.js`
    - After the existing division-by-zero check (Step 5 in `handleCalculate`), add Step 5b:
      `if (operation === '%' && (operand2 === 0 || Object.is(operand2, -0)))` → return 400 with `"Modulo by zero is not permitted."`
    - Guard must execute **before** `calculate()` is called so the NaN guard never fires first
    - Follow the same pattern as the division-by-zero check directly above it
    - _Requirements: 6.1, 8.3_

  - [ ]* 2.2 Write unit tests for the arithmetic and validation module
    - Test each operation with representative inputs (positive, negative, decimal, zero operands)
    - Test edge cases: `0 + 0`, `0 / 1`, very large numbers, decimal fractions
    - Test each validation failure path: missing `operand1`, non-finite `operand2`, bad operation, division by zero, non-finite result
    - _Requirements: 4.1–4.6, 5.1, 6.1–6.3_

  - [ ]* 2.3 Write property test — Property 1: Arithmetic correctness for all finite operands
    - **Property 1: Arithmetic correctness for all finite operands**
    - Generate arbitrary pairs of finite numbers and a supported operation using `fast-check`
    - Assert the returned `result` matches the mathematically expected value and no error is thrown
    - Minimum 100 iterations
    - **Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5**

  - [ ]* 2.4 Write property test — Property 2: Division or modulo by zero always errors
    - **Property 2: Division by zero or modulo by zero always produces a 400 error**
    - Generate arbitrary finite `operand1`; fix `operand2 = 0` (and `-0`)
    - Run once with `operation = '/'` and once with `operation = '%'`
    - Assert the function throws / returns an error and never returns a finite result for both operations
    - Minimum 100 iterations per operation variant
    - **Validates: Requirements 5.1, 6.1**

  - [ ]* 2.4b Write property test — Property 7: Modulo by zero always produces a 400 error
    - **Property 7: Modulo by zero always produces a 400 error**
    - Generate arbitrary finite `operand1`; fix `operand2 = 0` (and `-0`); fix `operation = '%'`
    - Assert the server returns HTTP 400 with an `error` field — never HTTP 200 — and the guard fires before any computation
    - Minimum 100 iterations
    - **Validates: Requirements 6.1, 8.3**

  - [x] 2.5 Implement `server.js` — HTTP server and routing
    - Create `server.js` using Node.js `http` module (no frameworks)
    - Serve `GET /`, `GET /style.css`, `GET /app.js` from the `public/` directory
    - Implement `POST /calculate`:
      1. Read and parse request body as JSON → 400 on parse failure
      2. Validate `operand1` → 400 if missing/non-finite
      3. Validate `operand2` → 400 if missing/non-finite
      4. Validate `operation` → 400 if unsupported
      5. Check division-by-zero → 400
      6. Call arithmetic logic
      7. Check non-finite result → 400
      8. Return `{result}` with HTTP 200
    - Set `Content-Type: application/json` on every `/calculate` response
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 7.1, 7.2, 7.3, 7.4, 7.5_

  - [ ]* 2.6 Write property test — Property 3: Non-finite inputs always rejected with 400
    - **Property 3: Non-finite inputs are always rejected with 400**
    - Call the handler directly (no live HTTP) with non-finite / non-numeric `operand1` or `operand2` values (`NaN`, `Infinity`, strings, `null`, absent)
    - Assert HTTP 400 and `error` field identifying the correct field name
    - Minimum 100 iterations
    - **Validates: Requirements 6.1, 6.2**

  - [x] 2.7 Write property test — Property 4: Unsupported operations always rejected with 400
    - **Property 4: Unsupported operations are always rejected with 400**
    - Generate arbitrary strings not in `{"+", "-", "*", "/", "%"}`
    - Assert HTTP 400 and `error` field is present
    - Minimum 100 iterations
    - **Validates: Requirements 7.3**

  - [ ]* 2.8 Write property test — Property 5: Valid requests always produce well-formed JSON responses
    - **Property 5: Valid requests always produce well-formed JSON responses**
    - Generate arbitrary (valid and invalid) request payloads
    - Assert every response has `Content-Type: application/json` and the body has exactly one of `result` or `error`, never both and never neither
    - Minimum 100 iterations
    - **Validates: Requirements 7.2, 7.3, 7.4**

- [x] 3. Checkpoint — backend complete
  - Ensure all backend unit tests and property tests pass
  - Ask the user if questions arise before proceeding to the frontend.

- [x] 4. Implement the frontend
  - [x] 4.1 Create `public/index.html`
    - Migrate page to Bootstrap: add Bootstrap 5 CDN `<link>` in `<head>` and Bootstrap JS bundle `<script>` before `</body>`
    - Use Bootstrap layout classes (`container`, `row`, `col`, `mb-3`, `form-label`, `form-control`, `form-select`, `btn btn-primary`) throughout the form
    - Two `<input type="number" class="form-control">` fields for operands (max 15 characters each)
    - One `<select class="form-select">` for operation with options: `+`, `-`, `*`, `/`, `%` and a default empty/disabled option — add `<option value="%">% (Modulo)</option>` after the division option
    - One "Calculate" `<button class="btn btn-primary">` 
    - One result display area (e.g., `<div id="result">`)
    - Both operand fields empty and selector unselected on load
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

  - [x] 4.2 Create `public/style.css`
    - Basic clean layout for the calculator form and result area
    - _Requirements: 1.1_

  - [x] 4.3 Create `public/app.js` — validation and fetch logic
    - Export (or expose) a `validateInputs(operand1, operand2, operation)` function that returns an error string or `null`
    - On button click:
      1. Run `validateInputs`; if error, display it in result area and return (no fetch)
      2. Disable the "Calculate" button
      3. Clear stale result messages
      4. Create `AbortController` with 10-second timeout
      5. `fetch('POST /calculate', ...)` with JSON body `{operand1, operand2, operation}`
      6. On HTTP 200: display `response.result` in result area
      7. On HTTP 400: display `response.error` in result area
      8. On unexpected status: display a generic error message
      9. On network error or timeout: display "Server could not be reached"
      10. Always re-enable the button after the request settles
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 3.1, 3.2, 3.3, 3.4, 3.5_

  - [ ]* 4.4 Write unit tests for `validateInputs`
    - Test: both fields empty, one field empty, non-finite values, no operation selected, multiple invalid fields
    - Test: valid inputs return `null`
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

  - [ ]* 4.5 Write property test — Property 6: Frontend validation prevents sending invalid requests
    - **Property 6: Frontend validation prevents sending invalid requests**
    - Call `validateInputs` directly with generated combinations of blank/non-finite operands and absent operations
    - Assert the function returns a non-empty error string (never `null`) for all invalid combinations
    - Assert valid operands + valid operation always returns `null`
    - Minimum 100 iterations
    - **Validates: Requirements 3.1, 3.2, 3.3, 3.4**

- [x] 5. Checkpoint — frontend complete
  - Ensure all frontend unit tests and property tests pass
  - Ask the user if questions arise before proceeding to integration.

- [x] 6. Integration wiring and smoke tests
  - [x] 6.1 Wire server entry point and verify static file serving
    - Ensure `server.js` exports its request handler so it can be tested without binding a port
    - Confirm `GET /` returns the contents of `public/index.html` (HTTP 200, `text/html`)
    - Confirm `GET /style.css` and `GET /app.js` are served correctly
    - _Requirements: 7.5_

  - [ ]* 6.2 Write integration smoke tests
    - Start the real server (or use the exported handler against a `node:http` test server)
    - Confirm `GET /` returns HTML
    - Confirm `POST /calculate` with `{operand1: 6, operand2: 2, operation: "+"}` returns `{result: 8}` (HTTP 200)
    - Confirm one representative example for each of `-`, `*`, `/`
    - Confirm `POST /calculate` with division-by-zero returns HTTP 400
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

- [x] 7. Final checkpoint — Ensure all tests pass
  - Run the full test suite (`npm test`)
  - Ensure all unit, property, and integration tests pass
  - Ask the user if questions arise.

---

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP.
- Each task references specific requirements for traceability.
- All arithmetic logic is in `calculator.js` / exported functions — the HTTP handler only orchestrates validation and response formatting.
- `fast-check` is used for property-based tests; all PBT files are co-located alongside unit test files.
- Property tests call the handler function directly (no live HTTP) for Properties 1–5; Property 6 tests the exported `validateInputs` function from `app.js`.
- Checkpoints ensure incremental validation before moving to the next layer.

---

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["2.1", "4.1", "4.2"] },
    { "id": 2, "tasks": ["2.1b", "2.2", "2.3", "2.4", "2.5"] },
    { "id": 3, "tasks": ["2.4b", "2.6", "2.7", "2.8", "4.3"] },
    { "id": 4, "tasks": ["4.4", "4.5", "6.1"] },
    { "id": 5, "tasks": ["6.2"] }
  ]
}
```
