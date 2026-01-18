const displayEl = document.getElementById('display');
let expr = '';        // expression used for evaluation (uses *,/ etc.)
let displayExpr = ''; // expression shown to the user (uses ×,÷ etc.)

function updateDisplay(){
  displayEl.value = displayExpr || '0';
}

function append(value, asDisplay){
  expr += value;
  displayExpr += (asDisplay ?? value);
  updateDisplay();
}

function clearAll(){
  expr = '';
  displayExpr = '';
  updateDisplay();
}

function backspace(){
  if(!expr) return;
  // Remove last logical token - we appended values consistently so we can slice by length of display char(s)
  expr = expr.slice(0, -1);
  displayExpr = displayExpr.slice(0, -1);
  updateDisplay();
}

function calculate(){
  if(!expr) return;
  // Only allow digits, operators, parentheses, decimal and spaces
  const safe = /^[0-9+\-*/().\s]+$/.test(expr);
  if(!safe){
    displayEl.value = 'Error';
    return;
  }
  try{
    // Use Function constructor to evaluate expression
    const result = Function('"use strict"; return (' + expr + ')')();
    if(result === Infinity || result === -Infinity || Number.isNaN(result)){
      displayEl.value = 'Error';
      expr = '';
      displayExpr = '';
      return;
    }
    expr = String(result);
    displayExpr = String(result);
    updateDisplay();
  }catch(e){
    displayEl.value = 'Error';
    expr = '';
    displayExpr = '';
  }
}

// button clicks
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const action = btn.dataset.action;
    const value = btn.dataset.value;
    const disp = btn.dataset.display;

    if(action === 'clear'){ clearAll(); return; }
    if(action === 'backspace'){ backspace(); return; }
    if(action === 'equals'){ calculate(); return; }

    if(value !== undefined){
      append(value, disp);
    }
  });
});

// keyboard support
window.addEventListener('keydown', (e) => {
  if(e.key >= '0' && e.key <= '9'){ append(e.key, e.key); return; }
  if(e.key === '.') { append('.', '.'); return; }
  if(e.key === '+' || e.key === '-') { append(e.key, e.key); return; }
  if(e.key === '*') { append('*', '×'); return; }
  if(e.key === '/') { append('/', '÷'); return; }
  if(e.key === '(' || e.key === ')'){ append(e.key, e.key); return; }
  if(e.key === 'Enter' || e.key === '='){ e.preventDefault(); calculate(); return; }
  if(e.key === 'Backspace'){ backspace(); return; }
  if(e.key === 'Escape'){ clearAll(); return; }
});