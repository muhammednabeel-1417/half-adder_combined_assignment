"use strict";

const MAX_HISTORY = 100;
let historyStack = [];

const truthTable = [
  [0, 0, 0, 0],
  [0, 1, 1, 0],
  [1, 0, 1, 0],
  [1, 1, 0, 1]
];

const $ = (id) => document.getElementById(id);

function calculateHalfAdder(A, B) {
  return {
    A,
    B,
    Sum: A ^ B,
    Carry: A & B
  };
}

function setSignal(id, value) {
  const element = $(id);
  if (!element) return;
  element.classList.toggle("high", value === 1);
}

function updateCircuit(result) {
  const { A, B, Sum, Carry } = result;

  setSignal("inputLightA", A);
  setSignal("inputLightB", B);
  setSignal("wireAtoXor", A);
  setSignal("wireBtoXor", B);
  setSignal("wireAtoAnd", A);
  setSignal("wireBtoAnd", B);
  setSignal("wireSum", Sum);
  setSignal("wireCarry", Carry);
  setSignal("sumLight", Sum);
  setSignal("carryLight", Carry);

  $("svgA").textContent = A;
  $("svgB").textContent = B;
  $("svgSum").textContent = Sum;
  $("svgCarry").textContent = Carry;

  $("xorGate").classList.toggle("active", Sum === 1);
  $("andGate").classList.toggle("active", Carry === 1);

  if (A === 0 && B === 0) {
    $("gateExplanation").textContent =
      "A = 0 and B = 0. XOR sees equal inputs, so Sum = 0. AND needs both inputs to be 1, so Carry = 0.";
  } else if (A !== B) {
    $("gateExplanation").textContent =
      "The inputs are different. XOR outputs 1, so Sum = 1. AND does not receive two 1s, so Carry = 0.";
  } else {
    $("gateExplanation").textContent =
      "A = 1 and B = 1. XOR outputs 0 because the inputs are equal. AND outputs 1 because both inputs are 1. Therefore Sum = 0 and Carry = 1.";
  }
}

function updateOutputs(result) {
  $("sum").textContent = result.Sum;
  $("carry").textContent = result.Carry;
  updateCircuit(result);
}

function getCurrentResult() {
  const A = Number($("inputA").value);
  const B = Number($("inputB").value);
  return calculateHalfAdder(A, B);
}

function updateTruthTable() {
  const current = getCurrentResult();
  const body = $("truthTableBody");
  body.replaceChildren();

  truthTable.forEach((row) => {
    const tr = document.createElement("tr");
    if (row[0] === current.A && row[1] === current.B) {
      tr.classList.add("active-row");
    }
    row.forEach((value) => {
      const td = document.createElement("td");
      td.textContent = value;
      tr.appendChild(td);
    });
    body.appendChild(tr);
  });
}

function calculateLive() {
  const result = getCurrentResult();
  updateOutputs(result);
  updateTruthTable();
  $("mainMessage").textContent =
    "Live circuit updated. Press Calculate and Save to add this result to history.";
}

function performOperation() {
  const result = getCurrentResult();
  updateOutputs(result);

  if (historyStack.length >= MAX_HISTORY) {
    $("mainMessage").textContent = "History stack is full (maximum 100 records).";
    return;
  }

  // PUSH: add the current result to the top of the stack.
  historyStack.push({ ...result });
  displayHistory();
  $("mainMessage").textContent = "Calculated successfully and saved to history.";
}

function displayHistory() {
  const body = $("historyBody");
  body.replaceChildren();

  historyStack.forEach((item, index) => {
    const tr = document.createElement("tr");
    [index + 1, item.A, item.B, item.Sum, item.Carry].forEach((value) => {
      const td = document.createElement("td");
      td.textContent = value;
      tr.appendChild(td);
    });
    body.appendChild(tr);
  });

  $("historyMessage").textContent =
    "Saved simulations: " + historyStack.length;
}

function peekHistory() {
  if (historyStack.length === 0) {
    $("historyMessage").textContent = "Stack is empty. Nothing to peek.";
    return;
  }

  // PEEK: read the top item without removing it.
  const item = historyStack[historyStack.length - 1];
  $("historyMessage").textContent =
    "Top of stack — A: " + item.A +
    ", B: " + item.B +
    ", Sum: " + item.Sum +
    ", Carry: " + item.Carry;
}

function popHistory() {
  if (historyStack.length === 0) {
    $("historyMessage").textContent = "Stack is empty. Nothing to pop.";
    return;
  }

  // POP: remove the most recently saved item.
  const removed = historyStack.pop();
  displayHistory();
  $("historyMessage").textContent =
    "Removed latest simulation: A = " + removed.A +
    ", B = " + removed.B +
    ", Sum = " + removed.Sum +
    ", Carry = " + removed.Carry;
}

function clearHistory() {
  historyStack = [];
  displayHistory();
  $("historyMessage").textContent = "History cleared.";
}

$("inputA").addEventListener("change", calculateLive);
$("inputB").addEventListener("change", calculateLive);
$("saveBtn").addEventListener("click", performOperation);
$("resetBtn").addEventListener("click", () => {
  $("inputA").value = "0";
  $("inputB").value = "0";
  calculateLive();
});
$("displayBtn").addEventListener("click", displayHistory);
$("peekBtn").addEventListener("click", peekHistory);
$("popBtn").addEventListener("click", popHistory);
$("clearBtn").addEventListener("click", clearHistory);

// Initial page setup
calculateLive();
displayHistory();