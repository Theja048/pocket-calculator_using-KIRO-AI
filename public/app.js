'use strict';

/**
 * Validates the calculator inputs before sending a request to the server.
 *
 * @param {string|number} operand1 - First operand value.
 * @param {string|number} operand2 - Second operand value.
 * @param {string} operation - The arithmetic operator (+, -, *, /, %).
 * @returns {string|null} An error message if validation fails, or null if valid.
 */
function validateInputs(operand1, operand2, operation) {
  // Check that neither operand is empty or missing
  if (operand1 === '' || operand1 === null || operand1 === undefined) {
    return 'Please enter a value for the first number.';
  }
  if (operand2 === '' || operand2 === null || operand2 === undefined) {
    return 'Please enter a value for the second number.';
  }

  // Check that both operands parse to finite numbers
  if (!isFinite(parseFloat(operand1)) || String(operand1).trim() === '') {
    return 'The first number must be a valid finite number.';
  }
  if (!isFinite(parseFloat(operand2)) || String(operand2).trim() === '') {
    return 'The second number must be a valid finite number.';
  }

  // Check that an operation is selected
  if (!operation || operation === '') {
    return 'Please select an operation.';
  }

  return null;
}

// ── Browser-only wiring ──────────────────────────────────────────────────────

if (typeof document !== 'undefined') {

  // ── State ────────────────────────────────────────────────────────────────

  // Holds the first operand as a string while awaiting operator/second operand
  let firstOperand = null;

  // The currently selected operator (+, -, *, /, %)
  let currentOperator = null;

  // True after an operator is pressed — next digit starts a fresh second operand
  let waitingForSecond = false;

  // Prevents new input while waiting for the server to respond
  let isCalculating = false;

  // ── DOM refs ─────────────────────────────────────────────────────────────

  const display     = document.getElementById('display');
  const expression  = document.getElementById('expression');

  // ── Theme toggle ─────────────────────────────────────────────────────────

  const THEME_KEY        = 'calc-theme';
  const themeToggleBtn   = document.getElementById('theme-toggle');
  const themeIcon        = document.getElementById('theme-icon');
  const themeLabel       = document.getElementById('theme-label');

  /**
   * Applies the given theme to the document and updates the toggle button label.
   * @param {'dark'|'light'} theme
   */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'light') {
      themeIcon.textContent  = '🌙';
      themeLabel.textContent = 'Dark Mode';
    } else {
      themeIcon.textContent  = '☀️';
      themeLabel.textContent = 'Light Mode';
    }
  }

  /**
   * Toggles between dark and light mode and saves the preference to localStorage.
   */
  function handleThemeToggle() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next    = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem(THEME_KEY, next);
  }

  // Apply saved preference on load (default to dark)
  applyTheme(localStorage.getItem(THEME_KEY) || 'dark');

  themeToggleBtn.addEventListener('click', handleThemeToggle);

  // ── Display helpers ───────────────────────────────────────────────────────

  /**
   * Writes a value to the main display and optionally marks it as an error.
   * @param {string} text
   * @param {boolean} [isError=false]
   */
  function setDisplay(text, isError) {
    display.textContent = text;
    display.className = isError ? 'calc-display error' : 'calc-display';
  }

  /**
   * Writes the running expression to the small hint line above the display.
   * @param {string} text
   */
  function setExpression(text) {
    expression.textContent = text;
  }

  /**
   * Highlights the active operator button and removes highlight from others.
   * @param {string|null} op - Operator value, or null to clear all highlights.
   */
  function highlightOperator(op) {
    document.querySelectorAll('.btn-operator').forEach(function markOp(btn) {
      btn.classList.toggle('active-op', btn.dataset.value === op);
    });
  }

  // ── Core logic ────────────────────────────────────────────────────────────

  /**
   * Resets the calculator to its initial state.
   */
  function resetCalc() {
    firstOperand     = null;
    currentOperator  = null;
    waitingForSecond = false;
    isCalculating    = false;
    setDisplay('0');
    setExpression('');
    highlightOperator(null);
  }

  /**
   * Removes the last digit from the display, or resets to 0 if nothing remains.
   */
  function handleBackspace() {
    if (isCalculating) return;
    // Backspace is meaningless after an operator is pressed (second operand not started)
    if (waitingForSecond) return;

    const current = display.textContent;
    // Strip one trailing character; fall back to '0' when the string is emptied
    const next = current.length > 1 ? current.slice(0, -1) : '0';
    // If slicing leaves only a minus sign, treat that as '0' too
    setDisplay(next === '-' ? '0' : next);
  }

  /**
   * Squares the current display value and updates the expression line.
   */
  function handleSquare() {
    if (isCalculating) return;
    const val = parseFloat(display.textContent);
    if (isNaN(val)) return;
    const result = val * val;
    setExpression('(' + val + ')²');
    // Reset pending operator state — the square result becomes the new current value
    firstOperand     = null;
    currentOperator  = null;
    waitingForSecond = false;
    highlightOperator(null);
    setDisplay(String(result));
  }

  /**
   * Appends a digit (or replaces the display) when a number button is pressed.
   * @param {string} digit - The digit character to append.
   */
  function handleDigit(digit) {
    if (isCalculating) return;

    const current = display.textContent;

    if (waitingForSecond) {
      // Start fresh entry for the second operand
      setDisplay(digit);
      waitingForSecond = false;
      return;
    }

    // Replace lone '0' unless digit is also '0' and we're already showing '0'
    if (current === '0' || current === '-0') {
      setDisplay(current.startsWith('-') ? '-' + digit : digit);
    } else {
      // Limit display length to 12 characters to stay inside the shell
      if (current.replace('-', '').replace('.', '').length >= 12) return;
      setDisplay(current + digit);
    }
  }

  /**
   * Appends a decimal point if one isn't already present on the current value.
   */
  function handleDecimal() {
    if (isCalculating) return;

    if (waitingForSecond) {
      setDisplay('0.');
      waitingForSecond = false;
      return;
    }

    if (!display.textContent.includes('.')) {
      setDisplay(display.textContent + '.');
    }
  }

  /**
   * Stores the current display value as the first operand and records the operator.
   * @param {string} op - Operator symbol.
   */
  function handleOperator(op) {
    if (isCalculating) return;

    // If we already have a pending operation and a second operand, chain-calculate first
    if (firstOperand !== null && !waitingForSecond && currentOperator) {
      sendCalculation(firstOperand, display.textContent, currentOperator, function onChainResult(result) {
        firstOperand = String(result);
        setDisplay(firstOperand);
        currentOperator  = op;
        waitingForSecond = true;
        setExpression(firstOperand + ' ' + displayOp(op));
        highlightOperator(op);
      });
      return;
    }

    firstOperand     = display.textContent;
    currentOperator  = op;
    waitingForSecond = true;
    setExpression(firstOperand + ' ' + displayOp(op));
    highlightOperator(op);
  }

  /**
   * Toggles the sign of the current display value between positive and negative.
   */
  function handleNegate() {
    if (isCalculating) return;
    const val = parseFloat(display.textContent);
    if (!isNaN(val) && val !== 0) {
      setDisplay(String(val * -1));
    }
  }

  /**
   * Sends the pending calculation to the server and updates the display with the result.
   */
  function handleEquals() {
    if (isCalculating) return;
    if (firstOperand === null || currentOperator === null) return;

    const second = display.textContent;
    setExpression(firstOperand + ' ' + displayOp(currentOperator) + ' ' + second + ' =');

    sendCalculation(firstOperand, second, currentOperator, function onEqualsResult(result) {
      firstOperand     = null;
      currentOperator  = null;
      waitingForSecond = false;
      highlightOperator(null);
      setDisplay(String(result));
      setExpression(expression.textContent); // keep the full expression visible
    });
  }

  /**
   * Returns a human-readable symbol for a given operator value.
   * @param {string} op - Raw operator (+, -, *, /, %).
   * @returns {string} Display symbol.
   */
  function displayOp(op) {
    const map = { '+': '+', '-': '−', '*': '×', '/': '÷', '%': '%' };
    return map[op] || op;
  }

  // ── Server communication ──────────────────────────────────────────────────

  /**
   * Posts two operands and an operator to /calculate and calls back with the numeric result.
   * Shows an error on the display if the server rejects the calculation.
   *
   * @param {string} op1 - First operand as a string.
   * @param {string} op2 - Second operand as a string.
   * @param {string} operator - Operator symbol.
   * @param {function} onSuccess - Called with the numeric result on success.
   */
  function sendCalculation(op1, op2, operator, onSuccess) {
    // Client-side validation before hitting the network
    const validationError = validateInputs(op1, op2, operator);
    if (validationError) {
      setDisplay(validationError, true);
      setExpression('');
      resetCalc();
      return;
    }

    isCalculating = true;

    // Timeout via AbortController (10 seconds)
    const controller = new AbortController();
    const timeoutId  = setTimeout(function abortRequest() { controller.abort(); }, 10000);

    fetch('/calculate', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({
        operand1:  parseFloat(op1),
        operand2:  parseFloat(op2),
        operation: operator
      }),
      signal: controller.signal
    })
      .then(function handleResponse(response) {
        clearTimeout(timeoutId);
        return response.json().then(function attachStatus(data) {
          return { status: response.status, data: data };
        });
      })
      .then(function processResult(res) {
        isCalculating = false;
        if (res.status === 200) {
          onSuccess(res.data.result);
        } else if (res.status === 400) {
          setDisplay(res.data.error, true);
          resetCalc();
        } else {
          setDisplay('Error', true);
          resetCalc();
        }
      })
      .catch(function handleError(err) {
        clearTimeout(timeoutId);
        isCalculating = false;
        setDisplay('No connection', true);
        resetCalc();
      });
  }

  // ── Button event delegation ───────────────────────────────────────────────

  /**
   * Handles all calculator button presses via a single delegated click listener.
   * @param {MouseEvent} event
   */
  document.querySelector('.calc-buttons').addEventListener('click', function handleButtonClick(event) {
    const btn = event.target.closest('.calc-btn');
    if (!btn) return;

    const action = btn.dataset.action;
    const value  = btn.dataset.value;

    switch (action) {
      case 'digit':     handleDigit(value);    break;
      case 'decimal':   handleDecimal();       break;
      case 'operator':  handleOperator(value); break;
      case 'negate':    handleNegate();        break;
      case 'backspace': handleBackspace();     break;
      case 'square':    handleSquare();        break;
      case 'equals':    handleEquals();        break;
      case 'clear':     resetCalc();           break;
    }
  });

  // ── Keyboard support ─────────────────────────────────────────────────────

  /**
   * Maps keyboard input to calculator actions for accessibility and power users.
   * @param {KeyboardEvent} event
   */
  document.addEventListener('keydown', function handleKeydown(event) {
    const key = event.key;

    if (/^[0-9]$/.test(key))              { handleDigit(key);      return; }
    if (key === '.')                        { handleDecimal();       return; }
    if (key === 'Backspace')                { handleBackspace();     return; }
    if (key === '+')                        { handleOperator('+');   return; }
    if (key === '-')                        { handleOperator('-');   return; }
    if (key === '*')                        { handleOperator('*');   return; }
    if (key === '/')   { event.preventDefault(); handleOperator('/'); return; }
    if (key === '%')                        { handleOperator('%');   return; }
    if (key === 'Enter' || key === '=')     { handleEquals();        return; }
    if (key === 'Escape' || key === 'c' || key === 'C') { resetCalc(); return; }
  });

}

// ── Node.js / test environment export ────────────────────────────────────────

if (typeof module !== 'undefined') {
  module.exports = { validateInputs };
}
