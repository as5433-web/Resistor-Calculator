const resistorValues = [1, 10, 100, 220, 330, 470, 1000, 2200, 4700, 10000, 47000, 100000, 220000, 470000, 1000000, 2200000];
const form = document.querySelector('#calculator-form');
const catalog = document.querySelector('#catalog-list');
const statusText = document.querySelector('#result-message');
const resultsList = document.querySelector('#results-list');
const submitButton = document.querySelector('#calculate-button');
const circuitNavigation = document.querySelector('#circuit-navigation');
const circuitPosition = document.querySelector('#circuit-position');
const previousCircuit = document.querySelector('#previous-circuit');
const nextCircuit = document.querySelector('#next-circuit');
let currentCircuit = 0;
let requestNumber = 0;

function clearResults() {
  resultsList.replaceChildren();
  currentCircuit = 0;
  circuitNavigation.hidden = true;
  circuitPosition.textContent = '';
}

function showCircuit(index) {
  const cards = [...resultsList.children];
  if (!cards.length) return;
  currentCircuit = (index + cards.length) % cards.length;
  cards.forEach((card, cardIndex) => { card.hidden = cardIndex !== currentCircuit; });
  circuitPosition.textContent = `Circuit ${currentCircuit + 1} of ${cards.length}`;
  circuitNavigation.hidden = false;
  previousCircuit.disabled = cards.length === 1;
  nextCircuit.disabled = cards.length === 1;
}

previousCircuit.addEventListener('click', () => showCircuit(currentCircuit - 1));
nextCircuit.addEventListener('click', () => showCircuit(currentCircuit + 1));

function displayValue(ohms) {
  if (ohms >= 1000000) return `${ohms / 1000000} MΩ`;
  if (ohms >= 1000) return `${ohms / 1000} kΩ`;
  return `${ohms} Ω`;
}

resistorValues.forEach((value) => {
  const label = document.createElement('label');
  label.className = 'catalog-option';
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.name = 'enabledValues';
  checkbox.value = String(value);
  checkbox.defaultChecked = true;
  checkbox.checked = true;
  const text = document.createElement('span');
  text.textContent = displayValue(value);
  label.append(checkbox, text);
  catalog.append(label);
});

function selectedValues() {
  return [...catalog.querySelectorAll('input:checked')].map((input) => Number(input.value));
}

function updateSelectionCount() {
  const count = selectedValues().length;
  document.querySelector('#selection-count').textContent = `${count} of ${resistorValues.length} values selected`;
  document.querySelector('#catalog-error').hidden = count > 0;
}

function markInputsChanged() {
  requestNumber += 1;
  submitButton.disabled = false;
  clearResults();
  statusText.textContent = 'Inputs changed. Find circuits to update your results.';
  statusText.dataset.kind = '';
}

catalog.addEventListener('change', () => { updateSelectionCount(); markInputsChanged(); });
document.querySelector('#select-all').addEventListener('click', () => {
  catalog.querySelectorAll('input').forEach((input) => { input.checked = true; });
  updateSelectionCount(); markInputsChanged();
});
document.querySelector('#clear-all').addEventListener('click', () => {
  catalog.querySelectorAll('input').forEach((input) => { input.checked = false; });
  updateSelectionCount(); markInputsChanged();
});
form.addEventListener('input', (event) => { if (event.target.name !== 'enabledValues') markInputsChanged(); });
form.addEventListener('reset', () => setTimeout(() => { updateSelectionCount(); markInputsChanged(); }, 0));

function addResult(result, index) {
  const card = document.createElement('article');
  card.className = 'result-card';
  const heading = document.createElement('h3');
  heading.textContent = index === 0 ? 'Best match' : `Option ${index + 1}`;
  const stats = document.createElement('div');
  stats.className = 'result-stats';
  [[ 'Equivalent resistance', `${Number(result.equivalentResistanceOhms).toLocaleString()} Ω` ],
   [ 'Error', `${Number(result.errorPercent).toFixed(3)}%` ],
   [ 'Resistors', String(result.resistorCount) ]].forEach(([label, value]) => {
    const item = document.createElement('div'); item.className = 'stat';
    const caption = document.createElement('strong'); caption.textContent = label;
    item.append(caption, document.createTextNode(value)); stats.append(item);
  });
  card.append(heading, stats);
  card.append(renderCircuitDiagram(result.circuit, Number(result.equivalentResistanceOhms), Number(result.resistorCount)));
  const structure = document.createElement('p');
  structure.className = 'circuit-description';
  structure.textContent = describeCircuit(result.circuit);
  card.append(structure);
  const equation = document.createElement('p');
  equation.className = 'circuit-equation';
  const expression = document.createElement('code');
  expression.textContent = circuitEquation(result.circuit);
  equation.append(document.createTextNode('Equation: '), expression);
  const notation = document.createElement('p');
  notation.className = 'circuit-equation-key';
  notation.textContent = '+ = series; // = parallel. Values in Ω; k = kΩ, M = MΩ.';
  card.append(equation, notation);
  resultsList.append(card);
}

function describeCircuit(circuit) {
  if (circuit.type === 'resistor') return `${displayValue(circuit.ohms)} resistor`;
  const connector = circuit.type === 'series' ? ' in series with ' : ' in parallel with ';
  return circuit.children.map(describeCircuit).join(connector);
}

function circuitEquation(circuit, parentType = '') {
  if (circuit.type === 'resistor') {
    if (circuit.ohms >= 1000000) return `${circuit.ohms / 1000000}M`;
    if (circuit.ohms >= 1000) return `${circuit.ohms / 1000}k`;
    return String(circuit.ohms);
  }
  // Flatten associative groups without changing the supplied circuit or order.
  function terms(node) {
    return node.type === circuit.type ? node.children.flatMap(terms) : [node];
  }
  const children = circuit.children.flatMap(terms);
  const connector = circuit.type === 'series' ? ' + ' : '//';
  const expression = children.map((child) => circuitEquation(child, circuit.type)).join(connector);
  return parentType && parentType !== circuit.type ? `(${expression})` : expression;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  updateSelectionCount();
  const target = Number(document.querySelector('#target-value').value) * Number(document.querySelector('#target-unit').value);
  const maxResistors = Number(document.querySelector('#max-resistors').value);
  const maxErrorPercent = Number(document.querySelector('#max-error').value);
  if (!Number.isFinite(target) || target < 0.2 || target > 10000000) {
    statusText.textContent = 'Enter a target from 0.2 Ω through 10 MΩ.'; statusText.dataset.kind = 'error'; return;
  }
  if (selectedValues().length === 0) {
    statusText.textContent = 'Select at least one resistor value to continue.'; statusText.dataset.kind = 'error';
    document.querySelector('#catalog-error').hidden = false; catalog.querySelector('input').focus(); return;
  }
  if (!Number.isInteger(maxResistors) || maxResistors < 1 || maxResistors > 4 || !Number.isFinite(maxErrorPercent) || maxErrorPercent < 0 || maxErrorPercent > 25) {
    statusText.textContent = 'Use 1–4 resistors and an error allowance from 0% to 25%.'; statusText.dataset.kind = 'error'; return;
  }
  const thisRequest = ++requestNumber;
  clearResults();
  statusText.textContent = 'Searching the approved resistor values…'; statusText.dataset.kind = '';
  submitButton.disabled = true;
  try {
    const response = await fetch('/api/calculate', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetOhms: target, enabledValues: selectedValues(), maxResistors, maxErrorPercent })
    });
    const data = await response.json();
    if (thisRequest !== requestNumber) return;
    if (!response.ok) throw new Error(data.error?.message || 'The calculation request failed.');
    if (!data.results?.length) {
      statusText.textContent = data.message || 'No circuits matched these limits. Try enabling more values or adjusting the limits.';
      statusText.dataset.kind = 'success'; return;
    }
    data.results.slice(0, 3).forEach(addResult);
    showCircuit(0);
    statusText.textContent = `${Math.min(data.results.length, 3)} qualifying circuit${data.results.length === 1 ? '' : 's'} found.`;
    statusText.dataset.kind = 'success';
  } catch (error) {
    if (thisRequest === requestNumber) { statusText.textContent = error.message || 'Unable to reach the calculator. Try again.'; statusText.dataset.kind = 'error'; }
  } finally {
    if (thisRequest === requestNumber) submitButton.disabled = false;
  }
});

updateSelectionCount();
