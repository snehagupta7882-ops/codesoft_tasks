// ========== 1. ELEMENTS ==========
const currentEl = document.getElementById("current");
const historyEl = document.getElementById("history");
const displayEl = document.querySelector(".display");
const opButtons = document.querySelectorAll(".key.op");

// ========== 2. STATE (calculator ki yaaddasht) ==========
let current = "0";        // jo number abhi screen par hai (text ki tarah)
let previous = null;      // pehla number (operator dabane ke baad)
let operator = null;      // + − × ÷
let waiting = false;      // operator dabaya, ab doosra number aana hai
let justEvaluated = false; // abhi = dabaya tha
let hasError = false;

// ========== 3. SCREEN UPDATE ==========
function format(text) {
  if (hasError) return text;
  const negative = text.startsWith("-");
  const [intPart, decPart] = text.replace("-", "").split(".");
  let out = Number(intPart).toLocaleString("en-US");   // 1000 -> 1,000
  if (decPart !== undefined) out += "." + decPart;
  return (negative ? "-" : "") + out;
}

function updateScreen() {
  const shown = format(current);
  currentEl.textContent = shown;
  currentEl.classList.toggle("small", shown.length > 11);

  if (previous !== null && operator && !justEvaluated) {
    historyEl.textContent = format(String(previous)) + " " + operator;
  }

  opButtons.forEach(function (btn) {
    btn.classList.toggle("active", waiting && btn.dataset.op === operator);
  });
}

// ========== 4. MATH ==========
function calculate(a, b, op) {
  let result;
  if (op === "+") result = a + b;
  if (op === "−") result = a - b;
  if (op === "×") result = a * b;
  if (op === "÷") {
    if (b === 0) return null;   // 0 se divide nahi ho sakta
    result = a / b;
  }
  // 0.1 + 0.2 = 0.30000000000000004 jaisi dikkat theek karta hai
  return parseFloat(result.toPrecision(12));
}

function showError(message) {
  hasError = true;
  current = message;
  previous = null;
  operator = null;
  historyEl.textContent = "";
  displayEl.classList.remove("error");
  void displayEl.offsetWidth;          // animation dobara chalane ke liye
  displayEl.classList.add("error");
}

// ========== 5. BUTTON ACTIONS ==========
function inputNumber(digit) {
  if (hasError) clearAll();
  if (waiting || justEvaluated) {
    current = "0";
    waiting = false;
    justEvaluated = false;
    if (previous === null) historyEl.textContent = "";
  }
  if (current === "0") current = digit;
  else if (current.replace(/[-.]/g, "").length < 12) current += digit;
  updateScreen();
}

function inputDot() {
  if (hasError) clearAll();
  if (waiting || justEvaluated) {
    current = "0";
    waiting = false;
    justEvaluated = false;
    historyEl.textContent = "";
  }
  if (!current.includes(".")) current += ".";
  updateScreen();
}

function chooseOperator(op) {
  if (hasError) return;
  if (operator && waiting) {          // operator badalna (jaise + ki jagah ×)
    operator = op;
    updateScreen();
    return;
  }
  if (operator && !waiting) {         // chain: 5 + 3 × ... pehle 5+3 hoga
    const result = calculate(previous, parseFloat(current), operator);
    if (result === null) {
      showError("Cannot divide by 0");
      return updateScreen();
    }
    previous = result;
    current = String(result);
  } else {
    previous = parseFloat(current);
  }
  operator = op;
  waiting = true;
  justEvaluated = false;
  updateScreen();
}

function equals() {
  if (hasError || !operator || waiting) return;
  const a = previous;
  const b = parseFloat(current);
  const result = calculate(a, b, operator);
  if (result === null) {
    showError("Cannot divide by 0");
    return updateScreen();
  }
  historyEl.textContent = format(String(a)) + " " + operator + " " + format(String(b)) + " =";
  current = String(result);
  previous = null;
  operator = null;
  justEvaluated = true;
  updateScreen();
}

function percent() {
  if (hasError) return;
  current = String(parseFloat((parseFloat(current) / 100).toPrecision(12)));
  updateScreen();
}

function deleteLast() {
  if (hasError || waiting || justEvaluated) return;
  current = current.length > 1 ? current.slice(0, -1) : "0";
  if (current === "-") current = "0";
  updateScreen();
}

function clearAll() {
  current = "0";
  previous = null;
  operator = null;
  waiting = false;
  justEvaluated = false;
  hasError = false;
  historyEl.textContent = "";
  updateScreen();
}

// ========== 6. BUTTON CLICKS ==========
document.querySelector(".keys").addEventListener("click", function (e) {
  const btn = e.target.closest("button");
  if (!btn) return;

  if (btn.dataset.num !== undefined) inputNumber(btn.dataset.num);
  else if (btn.dataset.op) chooseOperator(btn.dataset.op);
  else if (btn.dataset.action === "dot") inputDot();
  else if (btn.dataset.action === "equals") equals();
  else if (btn.dataset.action === "percent") percent();
  else if (btn.dataset.action === "delete") deleteLast();
  else if (btn.dataset.action === "clear") clearAll();
});

// ========== 7. KEYBOARD SUPPORT ==========
document.addEventListener("keydown", function (e) {
  const k = e.key;
  if (k >= "0" && k <= "9") inputNumber(k);
  else if (k === ".") inputDot();
  else if (k === "+") chooseOperator("+");
  else if (k === "-") chooseOperator("−");
  else if (k === "*") chooseOperator("×");
  else if (k === "/") { e.preventDefault(); chooseOperator("÷"); }
  else if (k === "%") percent();
  else if (k === "Enter" || k === "=") { e.preventDefault(); equals(); }
  else if (k === "Backspace") deleteLast();
  else if (k === "Escape") clearAll();
});

updateScreen();