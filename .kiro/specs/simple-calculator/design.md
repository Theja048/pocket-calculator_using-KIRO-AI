# Design Document: Simple Calculator

## Overview

The Simple Calculator is a two-tier web application. The browser-based **Calculator_UI** (HTML/CSS/JavaScript) provides a form for entering two numbers and selecting an arithmetic operation. It delegates all computation to the **Calculation_Server**, a lightweight Node.js HTTP server, via a single `POST /calculate` REST endpoint. The server also serves the static frontend files, so no separate static host is needed.

Key design goals:
- All arithmetic logic lives server-side for independent testability.
- The frontend is intentionally thin: validate inputs, fire a request, display the response.
- No third-party frameworks are required on either tier (plain fetch API + Node.js `http` module).

---

## Architecture

```mermaid
graph LR
    Browser["Browser\n(Calculator_UI)"]
    Server["Node.js HTTP Server\n(Calculation_Server)"]

    Browser -- "GET /" --> Server
    Server -- "200 OK\nHTML/CSS/JS files" --> Browser
    Browser -- "POST /calculate\nJSON body" --> Server
    Server -- "200 OK / 400 Bad Request\nJSON body" --> Browser
```

**Request lifecycle:**
1. Browser loads `GET /` → server returns `index.html` (plus `style.css`, `app.js`).
2. User fills the form and clicks "Calculate".
3. Frontend validates inputs; if invalid, shows an error and stops.
4. Frontend disables the button, starts a 10-second timeout, and sends `POST /calculate` with `{operand1, operand2, operation}`.
5. Server validates the JSON body, performs arithmetic, and returns `{result}` (HTTP 200) or `{error}` (HTTP 400).
6. Frontend re-enables the button and displays the result or error.

---

## Components and Interfaces

### Frontend (`public/index.html`, `public/app.js`, `public/style.css`)

| Responsibility | Details |
|---|---|
| Render UI | Two number inputs, one `<select>` for operation, one button, one result area |
| Client-side validation | Empty fields, non-finite values, no operation selected |
| HTTP client | `fetch('POST /calculate', …)` with `AbortController` for the 10-second timeout |
| State management | Disable/re-enable button during in-flight request; clear stale messages on new valid request |

**Validation rules (frontend):**
- Both operand fields must be non-empty.
- Both operand values must parse to a finite number (`isFinite(parseFloat(v))`).
- An operation must be selected.
- Any failure: show error in result area, do **not** send request.

**Timeout / error handling:**
- `AbortController` with `setTimeout(10 000 ms)`.
- On timeout or network error: display "Server could not be reached" and re-enable button.

### Backend (`server.js`)

| Route | Method | Description |
|---|---|---|
| `/` | `GET` | Serves `public/index.html` |
| `/style.css` | `GET` | Serves `public/style.css` |
| `/app.js` | `GET` | Serves `public/app.js` |
| `/calculate` | `POST` | Accepts JSON body, runs arithmetic, returns JSON result |

**Request-handling pipeline (`POST /calculate`):**
1. Read and parse request body as JSON → 400 on parse failure.
2. Validate `operand1`: must be present and finite → 400 if not.
3. Validate `operand2`: must be present and finite → 400 if not.
4. Validate `operation`: must be one of `+`, `-`, `*`, `/` → 400 if not.
5. If operation is `/` and `operand2 === 0` (or `-0`) → 400 division-by-zero.
6. Perform arithmetic.
7. If result is non-finite → 400 out-of-range.
8. Return `{result}` with HTTP 200.

All responses include `Content-Type: application/json`.

---

## Data Models

### Calculation_Request (JSON body sent to `POST /calculate`)

```jsonc
{
  "operand1":  <number>,   // finite JS number, range −999,999,999 to 999,999,999
  "operand2":  <number>,   // finite JS number, same range
  "operation": <string>    // one of "+", "-", "*", "/"
}
```

### Calculation_Response — success (HTTP 200)

```jsonc
{
  "result": <number>       // finite JS number
}
```

### Calculation_Response — error (HTTP 400)

```jsonc
{
  "error": <string>        // human-readable description of failure
}
```

### Supported error scenarios and example messages

| Scenario | HTTP | `error` example |
|---|---|---|
| Body is not valid JSON | 400 | `"Request body is malformed JSON."` |
| `operand1` missing / non-finite | 400 | `"operand1 is missing or not a finite number."` |
| `operand2` missing / non-finite | 400 | `"operand2 is missing or not a finite number."` |
| Unsupported operation | 400 | `"'%' is not a supported operation."` |
| Division by zero | 400 | `"Division by zero is not permitted."` |
| Non-finite result | 400 | `"Result is out of computable range."` |

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Arithmetic correctness for all finite operands

*For any* two finite numbers `a` and `b` and any supported operation `op`, the value returned by the Calculation_Server in the `result` field SHALL equal the mathematically expected value of `a op b` (within JavaScript floating-point precision).

**Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5**

---

### Property 2: Division by zero always produces a 400 error

*For any* finite number `a` and the value `0` (or `-0`) as `operand2`, a `POST /calculate` request with operation `/` SHALL always return HTTP 400 with an `error` field — never HTTP 200.

**Validates: Requirements 5.1**

---

### Property 3: Non-finite inputs are always rejected with 400

*For any* value of `operand1` or `operand2` that is not a finite number (including `Infinity`, `-Infinity`, `NaN`, strings, `null`, or absent), the Calculation_Server SHALL return HTTP 400 with an `error` field identifying the invalid operand by name.

**Validates: Requirements 6.1, 6.2**

---

### Property 4: Unsupported operations are always rejected with 400

*For any* string value that is not one of `+`, `-`, `*`, or `/`, a `POST /calculate` request with that value as the `operation` field SHALL always return HTTP 400 with an `error` field — never HTTP 200.

**Validates: Requirements 6.3**

---

### Property 5: Valid requests always produce well-formed JSON responses

*For any* `POST /calculate` request (valid or invalid), the Calculation_Server SHALL always return a response that:
- Has a `Content-Type: application/json` header.
- Has a JSON body that contains either a `result` field (on success) or an `error` field (on failure), but never both and never neither.

**Validates: Requirements 7.2, 7.3, 7.4**

---

### Property 6: Frontend validation prevents sending invalid requests

*For any* combination of inputs where at least one operand is empty/non-finite or no operation is selected, activating the "Calculate" button SHALL NOT result in a network request being sent — the result area SHALL display an error message instead.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4**

---

## Error Handling

| Layer | Error Condition | Handling |
|---|---|---|
| Frontend | Empty operand | Show validation error; suppress request |
| Frontend | Non-finite operand value | Show validation error; suppress request |
| Frontend | No operation selected | Show validation error; suppress request |
| Frontend | Network timeout (10 s) | Show "server could not be reached"; re-enable button |
| Frontend | HTTP 400 response | Display `response.error` in result area |
| Frontend | Unexpected HTTP status | Display generic error message |
| Backend | Malformed JSON body | Return 400 `{error}` |
| Backend | Invalid / missing operand | Return 400 `{error}` identifying field by name |
| Backend | Unsupported operation | Return 400 `{error}` with received value |
| Backend | Division by zero | Return 400 `{error}` |
| Backend | Non-finite result | Return 400 `{error}` |

All error responses from the backend are JSON with `Content-Type: application/json`. The frontend never surfaces raw HTTP status codes to the user — only the human-readable `error` string.

---

## Testing Strategy

### Unit Tests (backend — `server.test.js`)

Focus on the arithmetic and validation logic in isolation by calling the handler function directly (no live HTTP):

- **Arithmetic correctness**: `+`, `-`, `*`, `/` for a handful of representative examples (positive, negative, decimal, large).
- **Edge cases**: `0 + 0`, `0 / 1`, very large numbers, negative operands, decimal fractions.
- **Validation**: each individual validation failure path (missing `operand1`, non-finite `operand2`, bad operation, malformed JSON).
- **Division by zero**: `operand2 = 0`, `operand2 = -0`.
- **Non-finite result**: inputs that produce `Infinity` / `NaN` after arithmetic.

### Property-Based Tests (backend — `server.property.test.js`)

Uses a PBT library (e.g., **fast-check** for Node.js) with a minimum of **100 iterations per property**.

Each test is tagged with the corresponding design property:

```
// Feature: simple-calculator, Property 1: Arithmetic correctness for all finite operands
// Feature: simple-calculator, Property 2: Division by zero always produces a 400 error
// Feature: simple-calculator, Property 3: Non-finite inputs are always rejected with 400
// Feature: simple-calculator, Property 4: Unsupported operations always rejected with 400
// Feature: simple-calculator, Property 5: Valid requests always produce well-formed JSON
// Feature: simple-calculator, Property 6: Frontend validation prevents sending invalid requests
```

**Property 1 test**: Generate arbitrary pairs of finite numbers and a supported operation. Assert `result` matches the expected value and HTTP status is 200.

**Property 2 test**: Generate arbitrary finite `operand1`. Fix `operand2 = 0`. Assert HTTP status is 400 and `error` is present.

**Property 3 test**: Generate non-finite / non-numeric values for `operand1` or `operand2` (e.g., `NaN`, `Infinity`, strings, `null`). Assert HTTP status is 400 and `error` mentions the correct field name.

**Property 4 test**: Generate arbitrary strings that are not in `{"+", "-", "*", "/"}`. Assert HTTP status is 400 and `error` is present.

**Property 5 test**: Generate arbitrary (valid or invalid) request payloads. Assert every response has `Content-Type: application/json` and the body has exactly one of `result` or `error`.

**Property 6 test**: Since this is a browser behavior, test the validation function exported from `app.js` directly: generate combinations of blank/non-finite operands and absent operations, assert the function returns a non-empty error string and does not call `fetch`.

### Integration / Smoke Tests

- Start the real server and confirm `GET /` returns the HTML file.
- Confirm `POST /calculate` returns the correct result end-to-end for one representative example per operation.
