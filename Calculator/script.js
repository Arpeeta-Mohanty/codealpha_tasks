/* ======================================================
   Calculator — Logic + Keyboard Support
   ====================================================== */

(function () {
  // ── State ────────────────────────────────────────────
  const state = {
    currentInput: '0',
    previousInput: '',
    operator: null,
    shouldResetScreen: false,
    justEvaluated: false,
  };

  // ── DOM refs ─────────────────────────────────────────
  const resultEl     = document.getElementById('result');
  const expressionEl = document.getElementById('expression');

  // ── Helpers ──────────────────────────────────────────
  function formatNumber(numStr) {
    if (numStr === 'Error') return 'Error';
    const parts = numStr.split('.');
    parts[0] = parseFloat(parts[0]).toLocaleString('en-US', { maximumFractionDigits: 0 });
    return parts.length > 1 ? parts[0] + '.' + parts[1] : parts[0];
  }

  function setResult(value, isError = false) {
    state.currentInput = String(value);
    const display = isError ? value : formatNumber(state.currentInput);
    resultEl.textContent = display;

    // Shrink font for long numbers
    const len = display.length;
    resultEl.className = 'result';
    if (isError) {
      resultEl.classList.add('error');
    } else if (len >= 16) {
      resultEl.classList.add('xsmall');
    } else if (len >= 11) {
      resultEl.classList.add('small');
    }
  }

  function updateExpression(text) {
    expressionEl.textContent = text;
  }

  function highlightOperator(op) {
    document.querySelectorAll('.btn-operator').forEach(btn => {
      btn.classList.toggle('active-operator', btn.dataset.value === op);
    });
  }

  function clearOperatorHighlight() {
    document.querySelectorAll('.btn-operator').forEach(btn => {
      btn.classList.remove('active-operator');
    });
  }

  // ── Actions ──────────────────────────────────────────
  function inputNumber(digit) {
    if (state.shouldResetScreen || state.justEvaluated) {
      state.currentInput = digit === '.' ? '0.' : digit;
      state.shouldResetScreen = false;
      state.justEvaluated    = false;
    } else {
      if (digit === '0' && state.currentInput === '0') return;
      if (state.currentInput === '0' && digit !== '.') {
        state.currentInput = digit;
      } else {
        if (state.currentInput.length >= 16) return; // cap length
        state.currentInput += digit;
      }
    }
    setResult(state.currentInput);
  }

  function inputDecimal() {
    if (state.justEvaluated || state.shouldResetScreen) {
      state.currentInput     = '0.';
      state.shouldResetScreen = false;
      state.justEvaluated    = false;
      setResult('0.');
      return;
    }
    if (!state.currentInput.includes('.')) {
      state.currentInput += '.';
      setResult(state.currentInput);
    }
  }

  function setOperator(op) {
    clearOperatorHighlight();

    if (state.operator && !state.shouldResetScreen && !state.justEvaluated) {
      // Chain: evaluate pending expression first
      calculate(false);
    }

    state.justEvaluated    = false;
    state.previousInput    = state.currentInput;
    state.operator         = op;
    state.shouldResetScreen = true;

    updateExpression(`${formatNumber(state.previousInput)} ${op}`);
    highlightOperator(op);
  }

  function calculate(isEquals = true) {
    if (!state.operator || (!state.previousInput && !state.justEvaluated)) return;

    const prev = parseFloat(state.previousInput.replace(/,/g, ''));
    const curr = parseFloat(state.currentInput.replace(/,/g, ''));

    let result;
    switch (state.operator) {
      case '+': result = prev + curr; break;
      case '−': result = prev - curr; break;
      case '×': result = prev * curr; break;
      case '÷':
        if (curr === 0) {
          clearOperatorHighlight();
          updateExpression(`${formatNumber(state.previousInput)} ÷ 0 =`);
          setResult('Error', true);
          state.operator = null;
          state.previousInput = '';
          state.shouldResetScreen = true;
          state.justEvaluated = true;
          return;
        }
        result = prev / curr;
        break;
      default: return;
    }

    // Avoid floating-point noise (e.g. 0.1 + 0.2)
    result = parseFloat(result.toPrecision(12));

    if (isEquals) {
      updateExpression(`${formatNumber(state.previousInput)} ${state.operator} ${formatNumber(state.currentInput)} =`);
    }

    clearOperatorHighlight();
    setResult(String(result));
    state.operator          = null;
    state.previousInput     = '';
    state.shouldResetScreen = true;
    state.justEvaluated     = isEquals;
  }

  function toggleSign() {
    if (state.currentInput === '0' || state.currentInput === 'Error') return;
    state.currentInput = state.currentInput.startsWith('-')
      ? state.currentInput.slice(1)
      : '-' + state.currentInput;
    setResult(state.currentInput);
  }

  function applyPercent() {
    if (state.currentInput === 'Error') return;
    const val = parseFloat(state.currentInput) / 100;
    state.currentInput = String(parseFloat(val.toPrecision(12)));
    setResult(state.currentInput);
  }

  function clearAll() {
    state.currentInput      = '0';
    state.previousInput     = '';
    state.operator          = null;
    state.shouldResetScreen = false;
    state.justEvaluated     = false;
    clearOperatorHighlight();
    setResult('0');
    updateExpression('');
  }

  // ── Button click dispatch ─────────────────────────────
  document.querySelector('.buttons').addEventListener('click', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn) return;

    const { action, value } = btn.dataset;

    switch (action) {
      case 'number':   inputNumber(value); break;
      case 'decimal':  inputDecimal();     break;
      case 'operator': setOperator(value); break;
      case 'equals':   calculate(true);    break;
      case 'clear':    clearAll();         break;
      case 'sign':     toggleSign();       break;
      case 'percent':  applyPercent();     break;
    }
  });

  // ── Keyboard support ─────────────────────────────────
  const keyMap = {
    '0': () => inputNumber('0'),
    '1': () => inputNumber('1'),
    '2': () => inputNumber('2'),
    '3': () => inputNumber('3'),
    '4': () => inputNumber('4'),
    '5': () => inputNumber('5'),
    '6': () => inputNumber('6'),
    '7': () => inputNumber('7'),
    '8': () => inputNumber('8'),
    '9': () => inputNumber('9'),
    '.': () => inputDecimal(),
    ',': () => inputDecimal(),
    '+': () => setOperator('+'),
    '-': () => setOperator('−'),
    '*': () => setOperator('×'),
    '/': () => setOperator('÷'),
    'Enter':     () => calculate(true),
    '=':         () => calculate(true),
    'Backspace': () => {
      if (state.currentInput.length > 1 && state.currentInput !== 'Error') {
        state.currentInput = state.currentInput.slice(0, -1) || '0';
        setResult(state.currentInput);
      } else {
        clearAll();
      }
    },
    'Escape': () => clearAll(),
    '%':      () => applyPercent(),
  };

  // Visual flash on key press
  const keyToSelector = {
    '0': '[data-value="0"]',
    '1': '[data-value="1"]', '2': '[data-value="2"]', '3': '[data-value="3"]',
    '4': '[data-value="4"]', '5': '[data-value="5"]', '6': '[data-value="6"]',
    '7': '[data-value="7"]', '8': '[data-value="8"]', '9': '[data-value="9"]',
    '.': '[data-action="decimal"]',
    '+': '[data-value="+"]',
    '-': '[data-value="−"]',
    '*': '[data-value="×"]',
    '/': '[data-value="÷"]',
    'Enter': '[data-action="equals"]',
    '=':     '[data-action="equals"]',
    'Escape': '[data-action="clear"]',
    '%': '[data-action="percent"]',
  };

  function flashButton(key) {
    const sel = keyToSelector[key];
    if (!sel) return;
    const el = document.querySelector(sel);
    if (!el) return;
    el.classList.add('key-active');
    setTimeout(() => el.classList.remove('key-active'), 120);
  }

  document.addEventListener('keydown', (e) => {
    // Prevent '/' from triggering browser quick-find
    if (e.key === '/') e.preventDefault();

    if (keyMap[e.key]) {
      keyMap[e.key]();
      flashButton(e.key);
    }
  });

  // ── Init ─────────────────────────────────────────────
  setResult('0');
})();
