(function(){
  const exprEl = document.getElementById('expr');
  const resultEl = document.getElementById('result');
  const badgeEl = document.getElementById('opBadge');
  const pad = document.getElementById('pad');

  let current = '0';
  let previous = null;
  let operator = null;
  let overwrite = true;
  let justEvaluated = false;

  function formatNumber(n){
    if (n === 'Error') return n;
    if (n === '' || n === '-') return n;
    const num = Number(n);
    if (!isFinite(num)) return 'Error';
    let str = n.toString();
    if (str.includes('.')) {
      let [intPart, decPart] = str.split('.');
      intPart = Number(intPart).toLocaleString('en-US');
      return intPart + '.' + decPart;
    }
    return Number(str).toLocaleString('en-US');
  }

  function updateDisplay(){
    resultEl.textContent = formatNumber(current);
    resultEl.classList.toggle('error', current === 'Error');

    if (operator && previous !== null){
      exprEl.textContent = formatNumber(previous) + ' ' + operator;
      badgeEl.textContent = operator;
    } else if (justEvaluated) {
      badgeEl.textContent = 'DONE';
    } else {
      exprEl.textContent = '\u00A0';
      badgeEl.textContent = 'READY';
    }
  }

  function inputNumber(d){
    if (justEvaluated){
      current = '0';
      previous = null;
      operator = null;
      justEvaluated = false;
      overwrite = true;
    }
    if (overwrite){
      current = (d === '.') ? '0.' : d;
      overwrite = false;
      return;
    }
    if (d === '.'){
      if (!current.includes('.')) current += '.';
      return;
    }
    if (current === '0') current = d;
    else current += d;
    if (current.replace('-','').replace('.','').length > 15) current = current.slice(0,-1);
  }

  function chooseOperator(op){
    if (justEvaluated){
      justEvaluated = false;
    }
    if (operator && !overwrite){
      compute();
    }
    previous = current;
    operator = op;
    overwrite = true;
  }

  function compute(){
    if (operator === null || previous === null) return;
    const a = parseFloat(previous);
    const b = parseFloat(current);
    let res;
    switch(operator){
      case '+': res = a + b; break;
      case '−': res = a - b; break;
      case '×': res = a * b; break;
      case '÷': res = b === 0 ? NaN : a / b; break;
      default: return;
    }
    if (isNaN(res) || !isFinite(res)){
      current = 'Error';
    } else {
      res = Math.round((res + Number.EPSILON) * 1e10) / 1e10;
      current = res.toString();
    }
    operator = null;
    previous = null;
    overwrite = true;
  }

  function clearAll(){
    current = '0';
    previous = null;
    operator = null;
    overwrite = true;
    justEvaluated = false;
  }

  function backspace(){
    if (justEvaluated || overwrite) return;
    if (current.length <= 1 || (current.length === 2 && current.startsWith('-'))){
      current = '0';
      overwrite = true;
    } else {
      current = current.slice(0, -1);
    }
  }

  function percent(){
    if (current === 'Error') return;
    current = (parseFloat(current) / 100).toString();
  }

  function equals(){
    if (operator === null || current === 'Error') return;
    compute();
    operator = null;
    justEvaluated = true;
  }

  function flashKey(btn){
    if (!btn) return;
    btn.classList.add('pressed');
    setTimeout(()=>btn.classList.remove('pressed'), 100);
  }

  pad.addEventListener('click', (e)=>{
    const btn = e.target.closest('button.key');
    if (!btn) return;
    const action = btn.dataset.action;
    if (action === 'num') inputNumber(btn.dataset.num);
    else if (action === 'decimal') inputNumber('.');
    else if (action === 'op') chooseOperator(btn.dataset.op);
    else if (action === 'clear') clearAll();
    else if (action === 'backspace') backspace();
    else if (action === 'percent') percent();
    else if (action === 'equals') equals();
    updateDisplay();
  });

  const keyMap = {
    '+':'[data-op="+"]', '-':'[data-op="−"]', '*':'[data-op="×"]', '/':'[data-op="÷"]',
    'Enter':'[data-action="equals"]', '=':'[data-action="equals"]',
    'Backspace':'[data-action="backspace"]', 'Escape':'[data-action="clear"]',
    '.':'[data-action="decimal"]', '%':'[data-action="percent"]'
  };

  window.addEventListener('keydown', (e)=>{
    let sel = null;
    if (/^[0-9]$/.test(e.key)){
      inputNumber(e.key);
      sel = `[data-num="${e.key}"]`;
    } else if (keyMap[e.key]){
      sel = keyMap[e.key];
      if (e.key === '+') chooseOperator('+');
      else if (e.key === '-') chooseOperator('−');
      else if (e.key === '*') chooseOperator('×');
      else if (e.key === '/') chooseOperator('÷');
      else if (e.key === 'Enter' || e.key === '=') equals();
      else if (e.key === 'Backspace') backspace();
      else if (e.key === 'Escape') clearAll();
      else if (e.key === '.') inputNumber('.');
      else if (e.key === '%') percent();
      e.preventDefault();
    } else {
      return;
    }
    if (sel) flashKey(pad.querySelector(sel));
    updateDisplay();
  });

  updateDisplay();
})();