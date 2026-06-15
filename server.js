'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

const { calculate, isFiniteNumber, isSupportedOperation } = require('./calculator.js');

// Map of URL paths to static file info
const STATIC_FILES = {
  '/': { file: 'index.html', contentType: 'text/html' },
  '/style.css': { file: 'style.css', contentType: 'text/css' },
  '/app.js': { file: 'app.js', contentType: 'application/javascript' },
};

/**
 * Sends a JSON response.
 * @param {http.ServerResponse} res
 * @param {number} statusCode
 * @param {object} body
 */
function sendJson(res, statusCode, body) {
  const payload = JSON.stringify(body);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(payload),
  });
  res.end(payload);
}

/**
 * Handles POST /calculate.
 * Reads body, validates, computes and responds.
 * @param {http.IncomingMessage} req
 * @param {http.ServerResponse} res
 */
function handleCalculate(req, res) {
  const chunks = [];

  req.on('data', (chunk) => chunks.push(chunk));

  req.on('end', () => {
    const rawBody = Buffer.concat(chunks).toString('utf8');

    // Step 1: Parse JSON
    let parsed;
    try {
      parsed = JSON.parse(rawBody);
    } catch (_) {
      return sendJson(res, 400, { error: 'Request body is malformed JSON.' });
    }

    const { operand1, operand2, operation } = parsed;

    // Step 2: Validate operand1
    if (!isFiniteNumber(operand1)) {
      return sendJson(res, 400, { error: 'operand1 is missing or not a finite number.' });
    }

    // Step 3: Validate operand2
    if (!isFiniteNumber(operand2)) {
      return sendJson(res, 400, { error: 'operand2 is missing or not a finite number.' });
    }

    // Step 4: Validate operation
    if (!isSupportedOperation(operation)) {
      return sendJson(res, 400, { error: `'${operation}' is not a supported operation.` });
    }

    // Step 5: Check division by zero
    if (operation === '/' && (operand2 === 0 || Object.is(operand2, -0))) {
      return sendJson(res, 400, { error: 'Division by zero is not permitted.' });
    }

    // Step 5b: Check modulo by zero (a % 0 produces NaN — guard before compute)
    if (operation === '%' && (operand2 === 0 || Object.is(operand2, -0))) {
      return sendJson(res, 400, { error: 'Modulo by zero is not permitted.' });
    }

    // Step 6 & 7: Call calculate (it validates internally and throws on non-finite result)
    let calcResult;
    try {
      calcResult = calculate(operand1, operand2, operation);
    } catch (err) {
      if (err.code === 'NON_FINITE_RESULT') {
        return sendJson(res, 400, { error: 'Result is out of computable range.' });
      }
      // Shouldn't reach here given the pre-validation above, but guard anyway
      return sendJson(res, 400, { error: err.message });
    }

    // Step 8: Return success
    return sendJson(res, 200, { result: calcResult.result });
  });

  req.on('error', () => {
    sendJson(res, 400, { error: 'Request body is malformed JSON.' });
  });
}

/**
 * Handles static GET requests for /, /style.css, /app.js.
 * @param {http.ServerResponse} res
 * @param {{ file: string, contentType: string }} fileInfo
 */
function handleStatic(res, fileInfo) {
  const filePath = path.join(__dirname, 'public', fileInfo.file);

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }
    res.writeHead(200, { 'Content-Type': fileInfo.contentType });
    res.end(data);
  });
}

/**
 * The core request handler — exported for testing without binding a port.
 * @param {http.IncomingMessage} req
 * @param {http.ServerResponse} res
 */
function handler(req, res) {
  const { method, url } = req;

  // POST /calculate
  if (method === 'POST' && url === '/calculate') {
    return handleCalculate(req, res);
  }

  // Static GET routes
  if (method === 'GET') {
    const fileInfo = STATIC_FILES[url];
    if (fileInfo) {
      return handleStatic(res, fileInfo);
    }
  }

  // Everything else → 404
  res.writeHead(404);
  res.end('Not Found');
}

/**
 * Creates and starts the HTTP server.
 * @param {number|string} [port] - Port to listen on. Defaults to process.env.PORT or 3000.
 * @returns {http.Server}
 */
function startServer(port) {
  const listenPort = port || process.env.PORT || 3000;
  const server = http.createServer(handler);
  server.listen(listenPort, () => {
    console.log(`Calculator server running on http://localhost:${listenPort}`);
  });
  return server;
}

module.exports = { handler, startServer };

// Start the server when run directly
if (require.main === module) {
  startServer();
}
