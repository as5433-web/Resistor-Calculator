const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

// Exercise the actual browser event handlers without substituting viewer logic.
function setup() {
  class Element {
    constructor() { this.children = []; this.events = {}; this.dataset = {}; this.value = ''; }
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children = children; }
    addEventListener(name, handler) { this.events[name] = handler; }
    querySelectorAll(selector) {
      const inputs = this.children.flatMap((child) => child.children).filter((child) => child.type === 'checkbox');
      return selector === 'input:checked' ? inputs.filter((input) => input.checked) : inputs;
    }
  }
  const elements = new Map();
  const get = (selector) => {
    if (!elements.has(selector)) elements.set(selector, new Element());
    return elements.get(selector);
  };
  get('#target-value').value = '1000';
  get('#target-unit').value = '1';
  get('#max-resistors').value = '4';
  get('#max-error').value = '5';
  get('#circuit-navigation').hidden = true;
  const state = { results: [], fail: false };
  const context = {
    document: { querySelector: get, createElement: () => new Element(), createTextNode: (text) => text },
    renderCircuitDiagram: () => new Element(), setTimeout: (callback) => callback(),
    fetch: async () => {
      if (state.fail) throw new Error('Offline');
      return { ok: true, json: async () => ({ results: state.results }) };
    }
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../public/app.js'), 'utf8'), context);
  const submit = () => get('#calculator-form').events.submit({ preventDefault() {} });
  const click = (id) => get(id).events.click();
  const visible = () => get('#results-list').children.filter((card) => !card.hidden);
  return { get, state, submit, click, visible };
}

const result = { equivalentResistanceOhms: 1000, errorPercent: 0, resistorCount: 1, circuit: { type: 'resistor', ohms: 1000 } };

test('one circuit is visible and buttons cycle forward/backward with wraparound', async () => {
  const ui = setup();
  ui.state.results = [result, result, result];
  await ui.submit();
  assert.equal(ui.visible().length, 1);
  assert.equal(ui.visible()[0].children[0].textContent, 'Best match');
  ui.click('#next-circuit');
  assert.equal(ui.get('#circuit-position').textContent, 'Circuit 2 of 3');
  assert.equal(ui.visible()[0].children[0].textContent, 'Option 2');
  ui.click('#next-circuit'); ui.click('#next-circuit');
  assert.equal(ui.get('#circuit-position').textContent, 'Circuit 1 of 3');
  ui.click('#previous-circuit');
  assert.equal(ui.get('#circuit-position').textContent, 'Circuit 3 of 3');
  assert.equal(ui.visible().length, 1);
});

test('single result disables navigation; no match and failures clear the viewer', async () => {
  const ui = setup();
  ui.state.results = [result];
  await ui.submit();
  assert.equal(ui.get('#circuit-position').textContent, 'Circuit 1 of 1');
  assert.equal(ui.get('#previous-circuit').disabled, true);
  assert.equal(ui.get('#next-circuit').disabled, true);
  ui.state.results = [];
  await ui.submit();
  assert.equal(ui.visible().length, 0);
  assert.equal(ui.get('#circuit-navigation').hidden, true);
  ui.state.fail = true;
  await ui.submit();
  assert.equal(ui.get('#circuit-navigation').hidden, true);
  assert.equal(ui.get('#result-message').dataset.kind, 'error');
});

test('input changes and reset clear old circuits and new searches start at circuit one', async () => {
  const ui = setup();
  ui.state.results = [result, result];
  await ui.submit();
  ui.click('#next-circuit');
  ui.get('#calculator-form').events.input({ target: { name: 'target' } });
  assert.equal(ui.get('#circuit-navigation').hidden, true);
  assert.equal(ui.visible().length, 0);
  await ui.submit();
  assert.equal(ui.get('#circuit-position').textContent, 'Circuit 1 of 2');
  ui.get('#calculator-form').events.reset();
  assert.equal(ui.get('#circuit-navigation').hidden, true);
  assert.equal(ui.visible().length, 0);
});

test('target minimum rejects below 0.2 ohms and accepts the boundary', async () => {
  const ui = setup();
  for (const value of ['0.1', '0.199']) {
    ui.get('#target-value').value = value;
    await ui.submit();
    assert.equal(ui.get('#result-message').dataset.kind, 'error');
    assert.match(ui.get('#result-message').textContent, /0\.2/);
  }
  ui.get('#target-value').value = '0.2';
  await ui.submit();
  assert.equal(ui.get('#result-message').dataset.kind, 'success');
});

test('all 16 approved values are enabled and labeled, with working bulk selection', () => {
  const ui = setup();
  const expected = [1, 10, 100, 220, 330, 470, 1000, 2200, 4700, 10000, 47000, 100000, 220000, 470000, 1000000, 2200000];
  const inputs = ui.get('#catalog-list').querySelectorAll('input');
  assert.deepEqual(inputs.map((input) => Number(input.value)), expected);
  assert.ok(inputs.every((input) => input.checked));
  assert.ok(inputs.every((input) => input.defaultChecked), 'native Reset defaults restores every approved value');
  assert.equal(ui.get('#selection-count').textContent, '16 of 16 values selected');
  const labels = ui.get('#catalog-list').children.map((label) => label.children[1].textContent);
  for (const label of ['1 Ω', '220 kΩ', '470 kΩ', '2.2 MΩ']) assert.ok(labels.includes(label));
  ui.click('#clear-all');
  assert.equal(ui.get('#selection-count').textContent, '0 of 16 values selected');
  ui.click('#select-all');
  assert.ok(inputs.every((input) => input.checked));
  assert.equal(ui.get('#selection-count').textContent, '16 of 16 values selected');
});

test('equations below descriptions preserve series/parallel grouping and component units', async () => {
  const r = (ohms) => ({ type: 'resistor', ohms });
  const s = (...children) => ({ type: 'series', children });
  const p = (...children) => ({ type: 'parallel', children });
  const fixtures = [
    [r(1), '1'],
    [r(2200), '2.2k'],
    [r(1000000), '1M'],
    [s(r(1000), r(470)), '1k + 470'],
    [p(r(1000), r(2200)), '1k//2.2k'],
    [s(p(r(2200), r(2200000)), p(r(4700), r(1000000))), '(2.2k//2.2M) + (4.7k//1M)'],
    [p(s(r(100), r(220)), s(r(330), r(470))), '(100 + 220)//(330 + 470)'],
    [s(r(1000), s(r(220), r(470))), '1k + 220 + 470'],
    [p(r(1000), p(r(2200), r(1000000))), '1k//2.2k//1M']
  ];
  function equivalent(node) {
    if (node.type === 'resistor') return node.ohms;
    const values = node.children.map(equivalent);
    return node.type === 'series' ? values.reduce((a, b) => a + b, 0) : 1 / values.reduce((sum, value) => sum + 1 / value, 0);
  }
  function count(node) { return node.type === 'resistor' ? 1 : node.children.reduce((sum, child) => sum + count(child), 0); }
  for (const [circuit, expected] of fixtures) {
    const ui = setup();
    const original = JSON.stringify(circuit);
    ui.state.results = [{ ...result, circuit, equivalentResistanceOhms: equivalent(circuit), resistorCount: count(circuit) }];
    await ui.submit();
    const card = ui.visible()[0];
    const descriptionIndex = card.children.findIndex((node) => node.className === 'circuit-description');
    const equation = card.children[descriptionIndex + 1];
    assert.equal(equation.className, 'circuit-equation');
    assert.equal(equation.children[1].textContent, expected);
    assert.match(card.children[descriptionIndex + 2].textContent, /\/\/ = parallel/);
    assert.equal(JSON.stringify(circuit), original, 'formatting must preserve circuit data');
  }
});

test('every result card retains its own equation when navigating between circuits', async () => {
  const ui = setup();
  ui.state.results = [result, { ...result, circuit: { type: 'series', children: [result.circuit, result.circuit] }, equivalentResistanceOhms: 2000, resistorCount: 2 },
    { ...result, circuit: { type: 'parallel', children: [result.circuit, result.circuit] }, equivalentResistanceOhms: 500, resistorCount: 2 }];
  await ui.submit();
  for (const expected of ['1k', '1k + 1k', '1k//1k']) {
    const equation = ui.visible()[0].children.find((node) => node.className === 'circuit-equation');
    assert.equal(equation.children[1].textContent, expected);
    ui.click('#next-circuit');
  }
});
