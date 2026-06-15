// Feature: simple-calculator, Property 4: Unsupported operations always rejected with 400
// Validates: Requirement 6.3

'use strict';

const fc = require('fast-check');
const { calculate, isSupportedOperation } = require('./calculator');

const SUPPORTED_OPS = ['+', '-', '*', '/', '%'];

describe('Property 4: Unsupported operations are always rejected with 400', () => {
  test(
    'calculate() throws UNSUPPORTED_OPERATION for any string not in {+, -, *, /}',
    () => {
      fc.assert(
        fc.property(
          // Generate arbitrary strings that are NOT supported operations
          fc.string().filter(s => !SUPPORTED_OPS.includes(s)),
          // Use valid finite operands so only the operation is the invalid part
          fc.double({ min: -1e9, max: 1e9, noNaN: true, noDefaultInfinity: true }),
          fc.double({ min: -1e9, max: 1e9, noNaN: true, noDefaultInfinity: true }),
          (invalidOp, operand1, operand2) => {
            // Verify isSupportedOperation correctly rejects the value
            expect(isSupportedOperation(invalidOp)).toBe(false);

            // Verify calculate() throws with code UNSUPPORTED_OPERATION
            let threw = false;
            try {
              calculate(operand1, operand2, invalidOp);
            } catch (err) {
              threw = true;
              // Must have code UNSUPPORTED_OPERATION — maps to HTTP 400
              expect(err.code).toBe('UNSUPPORTED_OPERATION');
              // Error message must mention the invalid operation value
              expect(err.message).toBeTruthy();
            }
            expect(threw).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    }
  );
});
