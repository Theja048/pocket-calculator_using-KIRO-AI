# Requirements Document

## Introduction

A simple calculator web application consisting of a clean HTML/CSS/JavaScript frontend and a Node.js backend server. Users can input two numbers, select one of the five supported arithmetic operations (addition, subtraction, multiplication, division, modulo), and receive the computed result. The frontend delegates all computation to the backend via HTTP requests, keeping the UI lightweight and the business logic server-side.

## Glossary

- **Calculator_UI**: The browser-based frontend interface rendered in HTML/CSS/JavaScript.
- **Calculation_Server**: The Node.js HTTP backend server that processes arithmetic requests and returns results.
- **Operation**: One of the five supported arithmetic functions: addition (`+`), subtraction (`-`), multiplication (`*`), division (`/`), or modulo (`%`).
- **Operand**: A numeric value supplied by the user as input to an Operation.
- **Result**: The numeric value returned by the Calculation_Server after performing an Operation on the supplied Operands.
- **Calculation_Request**: An HTTP request sent from the Calculator_UI to the Calculation_Server containing two Operands and one Operation.
- **Calculation_Response**: The HTTP response returned by the Calculation_Server containing the Result or an error message.

---

## Requirements

### Requirement 1: Display Calculator Interface

**User Story:** As a user, I want to see a clean calculator interface in my browser, so that I can easily enter numbers and choose an operation.

#### Acceptance Criteria

1. THE Calculator_UI SHALL render a numeric-only input field for the first Operand, accepting up to 15 characters.
2. THE Calculator_UI SHALL render a numeric-only input field for the second Operand, accepting up to 15 characters.
3. THE Calculator_UI SHALL render a selector control that allows the user to choose exactly one Operation from: addition, subtraction, multiplication, division, and modulo.
4. THE Calculator_UI SHALL render a "Calculate" button that submits the current Operands and selected Operation.
5. WHEN the Calculator_UI loads, THE selector control SHALL default to no Operation selected and both Operand fields SHALL be empty.
6. WHEN the Calculation_Server returns a successful Calculation_Response, THE Calculator_UI SHALL display the Result in the result display area.
7. IF the Calculation_Server returns an error Calculation_Response, THEN THE Calculator_UI SHALL display the error message from the Calculation_Response in the result display area.

---

### Requirement 2: Submit Calculation Request

**User Story:** As a user, I want the calculator to send my inputs to the server when I press "Calculate", so that the computation is handled server-side.

#### Acceptance Criteria

1. WHEN the user activates the "Calculate" button, THE Calculator_UI SHALL send a Calculation_Request to the Calculation_Server containing the first Operand, the second Operand, and the selected Operation.
2. WHEN the Calculation_Server returns a successful Calculation_Response, THE Calculator_UI SHALL display the Result in the result display area.
3. WHILE a Calculation_Request is in-flight, THE Calculator_UI SHALL disable the "Calculate" button to prevent duplicate submissions.
4. WHEN the Calculation_Server returns a Calculation_Response OR a network error or timeout occurs, THE Calculator_UI SHALL re-enable the "Calculate" button.
5. IF the Calculation_Server returns an error Calculation_Response, THEN THE Calculator_UI SHALL display the error message from the Calculation_Response in the result display area.
6. IF a network error or timeout occurs after 10 seconds with no Calculation_Response received, THEN THE Calculator_UI SHALL display an error message indicating the server could not be reached and SHALL re-enable the "Calculate" button.

---

### Requirement 3: Validate User Input on the Frontend

**User Story:** As a user, I want the calculator to tell me immediately if my inputs are invalid, so that I don't wait for a server round-trip to learn about obvious mistakes.

#### Acceptance Criteria

1. WHEN the user activates the "Calculate" button, IF either Operand field is empty, THEN THE Calculator_UI SHALL display a validation error message in the result display area and SHALL NOT send a Calculation_Request.
2. WHEN the user activates the "Calculate" button, IF either Operand value is not a finite number, THEN THE Calculator_UI SHALL display a validation error message in the result display area and SHALL NOT send a Calculation_Request.
3. WHEN the user activates the "Calculate" button, IF no Operation is selected, THEN THE Calculator_UI SHALL display a validation error message in the result display area and SHALL NOT send a Calculation_Request.
4. WHEN the user activates the "Calculate" button and multiple fields are invalid, THE Calculator_UI SHALL display at least one validation error message in the result display area and SHALL NOT send a Calculation_Request.
5. WHEN a valid Calculation_Request is successfully sent, THE Calculator_UI SHALL clear any previously displayed validation error messages from the result display area.

---

### Requirement 4: Perform Arithmetic on the Backend

**User Story:** As a developer, I want all arithmetic to be handled by the Node.js server, so that the computation logic is centralized and independently testable.

#### Acceptance Criteria

1. WHEN the Calculation_Server receives a valid Calculation_Request with Operation `+`, THE Calculation_Server SHALL return a Calculation_Response containing the sum of the two Operands.
2. WHEN the Calculation_Server receives a valid Calculation_Request with Operation `-`, THE Calculation_Server SHALL return a Calculation_Response containing the difference of the first Operand minus the second Operand.
3. WHEN the Calculation_Server receives a valid Calculation_Request with Operation `*`, THE Calculation_Server SHALL return a Calculation_Response containing the product of the two Operands.
4. WHEN the Calculation_Server receives a valid Calculation_Request with Operation `/` and the second Operand is not equal to zero or negative zero, THE Calculation_Server SHALL return a Calculation_Response containing the quotient of the first Operand divided by the second Operand.
5. WHEN the Calculation_Server receives a valid Calculation_Request with Operation `%` and the second Operand is not equal to zero or negative zero, THE Calculation_Server SHALL return a Calculation_Response containing the remainder of the first Operand divided by the second Operand, computed using the JavaScript `%` operator.
6. THE Calculation_Server SHALL accept Operands that are finite numbers in the range −999,999,999 to 999,999,999, including negative numbers and decimal fractions.
7. IF the computed Result of any Operation is non-finite (e.g., `Infinity`, `NaN`), THEN THE Calculation_Server SHALL return a Calculation_Response with HTTP status 400 and an error message indicating the result is out of computable range.

---

### Requirement 5: Handle Division by Zero

**User Story:** As a user, I want to see a clear error message when I try to divide by zero, so that I understand why no numeric result was produced.

#### Acceptance Criteria

1. IF the Calculation_Server receives a Calculation_Request with Operation `/` and the second Operand has a numeric value of zero (including negative zero), THEN THE Calculation_Server SHALL return a Calculation_Response with HTTP status 400 and an error message indicating that division by zero is not permitted.

---

### Requirement 6: Handle Modulo by Zero

**User Story:** As a user, I want to see a clear error message when I try to take the modulo by zero, so that I understand why no numeric result was produced.

#### Acceptance Criteria

1. IF the Calculation_Server receives a Calculation_Request with Operation `%` and the second Operand has a numeric value of zero (including negative zero), THEN THE Calculation_Server SHALL check for this condition before performing any computation and SHALL return a Calculation_Response with HTTP status 400 and an error message indicating that modulo by zero is not permitted.

---

### Requirement 7: Validate Incoming Requests on the Backend

**User Story:** As a developer, I want the server to reject malformed requests, so that invalid data cannot produce silent incorrect results.

#### Acceptance Criteria

1. IF the Calculation_Server receives a Calculation_Request where `operand1` is missing or is not a finite number, THEN THE Calculation_Server SHALL return a Calculation_Response with HTTP status 400 and an error message identifying `operand1` as invalid by its position name.
2. IF the Calculation_Server receives a Calculation_Request where `operand1` is valid but `operand2` is missing or is not a finite number, THEN THE Calculation_Server SHALL return a Calculation_Response with HTTP status 400 and an error message identifying `operand2` as invalid by its position name.
3. IF the Calculation_Server receives a Calculation_Request where the Operation is not one of `+`, `-`, `*`, `/`, or `%`, THEN THE Calculation_Server SHALL return a Calculation_Response with HTTP status 400 and an error message indicating the received Operation value is not a supported Operation.
4. IF the Calculation_Server receives a request body that cannot be parsed as valid JSON, THEN THE Calculation_Server SHALL return a Calculation_Response with HTTP status 400 and an error message indicating the request body is malformed.

---

### Requirement 8: API Contract

**User Story:** As a developer, I want a well-defined HTTP API between the frontend and backend, so that both sides can be developed and tested independently.

#### Acceptance Criteria

1. THE Calculation_Server SHALL expose a single endpoint at `POST /calculate` that accepts a JSON body with fields `operand1` (number in the range −999,999,999 to 999,999,999), `operand2` (number in the same range), and `operation` (string).
2. WHEN a Calculation_Request is valid and the Operation succeeds, THE Calculation_Server SHALL return HTTP status 200 with a JSON body containing a `result` field holding the numeric Result.
3. WHEN a Calculation_Request has missing or non-numeric operand fields, contains an unsupported operation, involves division by zero, involves modulo by zero, or produces a non-finite result, THE Calculation_Server SHALL return HTTP status 400 with a JSON body containing an `error` field holding a message that identifies the specific cause of failure.
4. THE Calculation_Server SHALL include a `Content-Type: application/json` header in every Calculation_Response.
5. THE Calculation_Server SHALL serve the Calculator_UI static files (HTML, CSS, JavaScript) from the root path `/`.
