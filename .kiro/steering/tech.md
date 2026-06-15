# Tech Stack

## Runtime
- **Node.js** — server-side runtime (CommonJS modules, `"type": "commonjs"`)
- **Vanilla JavaScript** — frontend, no frameworks or bundlers

## Backend
- Built on Node's built-in `http` module — no Express or other HTTP frameworks
- Single entry point: `server.js`
- Core logic is decoupled into `calculator.js` (pure functions, no I/O)

## Frontend
- Plain HTML, CSS, and JS served as static files from the `public/` directory
- Uses the native `fetch` API for communication with the backend

## Testing
- **Jest** — test runner (`^30.4.2`)
- **fast-check** — property-based testing library (`^4.8.0`)
- Tests are co-located in the project root alongside source files

## Common Commands

```bash
# Run all tests (single pass)
npm test

# Run a specific test file
npx jest server.static.test.js
npx jest server.property.test.js

# Start the development server (default port 3000)
node server.js

# Start on a custom port
PORT=8080 node server.js
```

## No Build Step
There is no compilation, transpilation, or bundling. Files are run and served as-is.
