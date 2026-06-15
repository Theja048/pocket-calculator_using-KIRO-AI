'use strict';

/**
 * Task 6.1 — Static file serving tests
 * Validates: Requirement 7.5
 *
 * Tests the exported `handler` from server.js directly (no live HTTP port)
 * by constructing minimal mock req/res objects.
 */

const fs = require('fs');
const path = require('path');
const { handler } = require('./server');

/**
 * Creates a minimal mock IncomingMessage.
 * @param {string} method
 * @param {string} url
 * @returns {object}
 */
function mockReq(method, url) {
  return { method, url };
}

/**
 * Creates a mock ServerResponse that captures status, headers and body,
 * and resolves the returned Promise once `end()` is called.
 * @returns {{ res: object, promise: Promise<{ statusCode, headers, body }> }}
 */
function mockRes() {
  let resolve;
  const promise = new Promise((r) => { resolve = r; });

  const captured = {
    statusCode: null,
    headers: {},
    body: null,
  };

  const res = {
    writeHead(code, headers) {
      captured.statusCode = code;
      if (headers) {
        Object.assign(captured.headers, headers);
      }
    },
    end(data) {
      captured.body = data;
      resolve(captured);
    },
  };

  return { res, promise };
}

// ─── Static file serving ─────────────────────────────────────────────────────

describe('GET / serves public/index.html', () => {
  test('returns HTTP 200', async () => {
    const { res, promise } = mockRes();
    handler(mockReq('GET', '/'), res);
    const result = await promise;
    expect(result.statusCode).toBe(200);
  });

  test('sets Content-Type: text/html', async () => {
    const { res, promise } = mockRes();
    handler(mockReq('GET', '/'), res);
    const result = await promise;
    expect(result.headers['Content-Type']).toBe('text/html');
  });

  test('returns the actual contents of public/index.html', async () => {
    const { res, promise } = mockRes();
    handler(mockReq('GET', '/'), res);
    const result = await promise;

    const expected = fs.readFileSync(
      path.join(__dirname, 'public', 'index.html')
    );
    expect(result.body).toEqual(expected);
  });
});

describe('GET /style.css serves public/style.css', () => {
  test('returns HTTP 200', async () => {
    const { res, promise } = mockRes();
    handler(mockReq('GET', '/style.css'), res);
    const result = await promise;
    expect(result.statusCode).toBe(200);
  });

  test('sets Content-Type: text/css', async () => {
    const { res, promise } = mockRes();
    handler(mockReq('GET', '/style.css'), res);
    const result = await promise;
    expect(result.headers['Content-Type']).toBe('text/css');
  });

  test('returns the actual contents of public/style.css', async () => {
    const { res, promise } = mockRes();
    handler(mockReq('GET', '/style.css'), res);
    const result = await promise;

    const expected = fs.readFileSync(
      path.join(__dirname, 'public', 'style.css')
    );
    expect(result.body).toEqual(expected);
  });
});

describe('GET /app.js serves public/app.js', () => {
  test('returns HTTP 200', async () => {
    const { res, promise } = mockRes();
    handler(mockReq('GET', '/app.js'), res);
    const result = await promise;
    expect(result.statusCode).toBe(200);
  });

  test('sets Content-Type: application/javascript', async () => {
    const { res, promise } = mockRes();
    handler(mockReq('GET', '/app.js'), res);
    const result = await promise;
    expect(result.headers['Content-Type']).toBe('application/javascript');
  });

  test('returns the actual contents of public/app.js', async () => {
    const { res, promise } = mockRes();
    handler(mockReq('GET', '/app.js'), res);
    const result = await promise;

    const expected = fs.readFileSync(
      path.join(__dirname, 'public', 'app.js')
    );
    expect(result.body).toEqual(expected);
  });
});

describe('Unknown routes return 404', () => {
  test('GET /unknown returns HTTP 404', async () => {
    const { res, promise } = mockRes();
    handler(mockReq('GET', '/unknown'), res);
    const result = await promise;
    expect(result.statusCode).toBe(404);
  });
});

// ─── Export check ─────────────────────────────────────────────────────────────

describe('server.js export', () => {
  test('exports a handler function', () => {
    expect(typeof handler).toBe('function');
  });

  test('handler accepts (req, res) — two arguments', () => {
    expect(handler.length).toBe(2);
  });
});
