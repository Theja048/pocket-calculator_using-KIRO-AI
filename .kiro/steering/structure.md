# Project Structure

```
Weather_app/
├── calculator.js              # Pure arithmetic logic (no I/O, no HTTP)
├── server.js                  # HTTP server: routing, request handling, static file serving
├── server.property.test.js    # Property-based tests using fast-check
├── server.static.test.js      # Unit tests for static file serving and HTTP handler
├── package.json
├── public/                    # Static assets served directly to the browser
│   ├── index.html             # Calculator UI
│   ├── app.js                 # Client-side logic (validation + fetch call)
│   └── style.css              # Styles
└── .kiro/
    ├── specs/                 # Kiro spec files (requirements, design, tasks)
    └── steering/              # AI steering rules (this directory)
```

## Key Architectural Patterns

- **Separation of concerns**: `calculator.js` contains only pure functions with no HTTP knowledge. `server.js` owns all HTTP concerns and calls into `calculator.js`.
- **Handler exported for testing**: `server.js` exports `handler` separately from `startServer`, allowing tests to invoke routing logic directly without binding a port.
- **Validation is layered**: `server.js` validates inputs before calling `calculate()`. `calculator.js` also validates internally and throws typed errors with a `code` property (e.g. `DIVISION_BY_ZERO`, `NON_FINITE_RESULT`).
- **No external HTTP framework**: All routing is done with plain `if` conditionals in the `handler` function.

## Naming Conventions

- Source files: `camelCase.js`
- Test files: `<subject>.<type>.test.js` (e.g. `server.static.test.js`, `server.property.test.js`)
- All JS files use `'use strict'` at the top

## Testing Conventions

- Tests import `handler` from `server.js` and use hand-rolled mock `req`/`res` objects — no supertest or HTTP client libraries
- Property-based tests use `fast-check` (`fc`) and target pure functions in `calculator.js`
- Test files live in the project root alongside the source they test
