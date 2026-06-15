'use strict';

/**
 * Returns true if the value is a finite JavaScript number.
 * @param {*} v
 * @returns {boolean}
 */
function isFiniteNumber(v) {
  return typeof v === 'number' && Number.isFinite(v);
}

// Returns true if the operation is one of the five supported arithmetic operators
function isSupportedOperation(op) {
  return op === '+' || op === '-' || op === '*' || op === '/' || op === '%';
}

/**
 * Performs arithmetic on two operands.
 *
 * @param {*} operand1 - Must be a finite number.
 * @param {*} operand2 - Must be a finite number.
 * @param {*} operation - One of '+', '-', '*', '/'.
 * @returns {{ result: number }} Object containing the numeric result.
 *
 * @throws {Error} with `code: 'INVALID_OPERAND1'` when operand1 is missing or non-finite.
 * @throws {Error} with `code: 'INVALID_OPERAND2'` when operand2 is missing or non-finite.
 * @throws {Error} with `code: 'UNSUPPORTED_OPERATION'` when the operation is not supported.
 * @throws {Error} with `code: 'DIVISION_BY_ZERO'` when dividing by zero (including -0).
 * @throws {Error} with `code: 'NON_FINITE_RESULT'` when the result is non-finite.
 */
function calculate(operand1, operand2, operation) {
  // Validate operand1
  if (!isFiniteNumber(operand1)) {
    const err = new Error('operand1 is missing or not a finite number.');
    err.code = 'INVALID_OPERAND1';
    throw err;
  }

  // Validate operand2
  if (!isFiniteNumber(operand2)) {
    const err = new Error('operand2 is missing or not a finite number.');
    err.code = 'INVALID_OPERAND2';
    throw err;
  }

  // Validate operation
  if (!isSupportedOperation(operation)) {
    const err = new Error(`'${operation}' is not a supported operation.`);
    err.code = 'UNSUPPORTED_OPERATION';
    err.receivedOperation = operation;
    throw err;
  }

  // Check for division by zero (Object.is catches -0)
  if (operation === '/' && (operand2 === 0 || Object.is(operand2, -0))) {
    const err = new Error('Division by zero is not permitted.');
    err.code = 'DIVISION_BY_ZERO';
    throw err;
  }

  // Check for modulo by zero before computing (a % 0 produces NaN — guard early)
  if (operation === '%' && (operand2 === 0 || Object.is(operand2, -0))) {
    const err = new Error('Modulo by zero is not permitted.');
    err.code = 'MODULO_BY_ZERO';
    throw err;
  }

  // Perform arithmetic
  let result;
  switch (operation) {
    case '+': result = operand1 + operand2; break;
    case '-': result = operand1 - operand2; break;
    case '*': result = operand1 * operand2; break;
    case '/': result = operand1 / operand2; break;
    case '%': result = operand1 % operand2; break;
  }

  // Guard against non-finite result (e.g. Infinity, NaN)
  if (!Number.isFinite(result)) {
    const err = new Error('Result is out of computable range.');
    err.code = 'NON_FINITE_RESULT';
    throw err;
  }

  return { result };
}

module.exports = { calculate, isFiniteNumber, isSupportedOperation };
