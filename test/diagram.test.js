const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { searchCircuits } = require('../lib/search');
const { topologyTemplates } = require('../lib/circuits');
const { identity, weightedCircuitGraph, nodalResistance } = require('./helpers/graphs');

// Inspect the actual SVG primitives emitted by the browser renderer. This is a
// lightweight DOM fixture, not a replacement for browser visual/phone checks.
class Element {
  constructor(name) { this.name = name; this.attributes = {}; this.children = []; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name] ?? null; }
  append(...children) { this.children.push(...children); }
}
const document = { createElement: (name) => new Element(name), createElementNS: (_, name) => new Element(name) };
const context = { document, window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../public/diagram.js'), 'utf8'), context);
const render = context.window.renderCircuitDiagram;

function descendants(element) {
  return [element, ...element.children.flatMap(descendants)];
}

function drawnGraph(circuit, resistance, count) {
  const elements = descendants(render(circuit, resistance, count));
  const svg = elements.find((element) => element.name === 'svg');
  const [, , width, height] = svg.attributes.viewBox.split(' ').map(Number);
  const symbols = elements.filter((element) => element.attributes.class === 'resistor-symbol');
  const labels = elements.filter((element) => element.attributes.class === 'resistor-label');
  const wires = elements.filter((element) => element.attributes.class === 'wire').map(({ attributes: a }) =>
    [[Number(a.x1), Number(a.y1)], [Number(a.x2), Number(a.y2)]]);
  const terminals = elements.filter((element) => element.attributes.class === 'terminal').map(({ attributes: a }) => [Number(a.cx), Number(a.cy)]);
  const resistors = symbols.map((symbol) => {
    const points = symbol.attributes.points.split(' ').map((pair) => pair.split(',').map(Number));
    points.forEach(([x, y]) => assert.ok(x >= 0 && x <= width && y >= 0 && y <= height, 'symbol must stay in viewBox'));
    return [points[0], points[points.length - 1]];
  });
  assert.equal(symbols.length, count);
  assert.equal(labels.length, count);
  const positions = resistors.map(([a, b]) => `${a.join(',')}:${b.join(',')}`);
  assert.equal(new Set(positions).size, count, 'resistor symbols must not overlap');
  labels.forEach(({ attributes: a }) => assert.ok(Number(a.x) >= 0 && Number(a.x) <= width && Number(a.y) >= 0 && Number(a.y) <= height, 'label must stay in viewBox'));

  const points = [...terminals, ...resistors.flat(), ...wires.flat()];
  for (const [a, b] of wires) {
    assert.ok(a[0] === b[0] || a[1] === b[1], 'wires must be axis aligned');
    for (const [c, d] of wires) {
      if (a[1] === b[1] && c[0] === d[0] && c[0] >= Math.min(a[0], b[0]) && c[0] <= Math.max(a[0], b[0]) &&
          a[1] >= Math.min(c[1], d[1]) && a[1] <= Math.max(c[1], d[1])) points.push([c[0], a[1]]);
    }
  }
  const unique = [...new Map(points.map((point) => [point.join(','), point])).values()];
  const parent = unique.map((_, index) => index);
  const find = (index) => parent[index] === index ? index : (parent[index] = find(parent[index]));
  const indexOf = (point) => unique.findIndex(([x, y]) => x === point[0] && y === point[1]);
  for (const [a, b] of wires) {
    const onWire = unique.flatMap(([x, y], index) =>
      x >= Math.min(a[0], b[0]) && x <= Math.max(a[0], b[0]) && y >= Math.min(a[1], b[1]) && y <= Math.max(a[1], b[1]) ? [index] : []);
    onWire.forEach((index) => { parent[find(index)] = find(onWire[0]); });
  }
  const roots = terminals.map((point) => find(indexOf(point)));
  assert.notEqual(roots[0], roots[1], 'terminal wires must not short the network');
  const vertices = new Map(roots.map((root, index) => [root, index]));
  const edges = resistors.map(([a, b], index) => {
    const endpoints = [a, b].map((point) => {
      const root = find(indexOf(point));
      if (!vertices.has(root)) vertices.set(root, vertices.size);
      return vertices.get(root);
    });
    assert.notEqual(endpoints[0], endpoints[1], 'resistor must not be bypassed by a wire');
    const text = labels[index].textContent;
    const value = Number.parseFloat(text) * (text.includes('MΩ') ? 1000000 : text.includes('kΩ') ? 1000 : 1);
    return [...endpoints, value];
  });
  return { edges, vertices: vertices.size };
}

function verify(circuit) {
  const expected = weightedCircuitGraph(circuit);
  const resistance = nodalResistance(expected.edges, expected.vertices);
  const actual = drawnGraph(circuit, resistance, expected.edges.length);
  assert.equal(identity(actual.edges, actual.vertices), identity(expected.edges, expected.vertices), 'drawn wires must match component-valued circuit graph');
}

test('250-ohm result draws four separate connected parallel 1-kohm resistors', () => {
  const result = searchCircuits({ targetOhms: 250, enabledValues: [1000], maxResistors: 4, maxErrorPercent: 0 }).results[0];
  assert.equal(result.resistorCount, 4);
  verify(result.circuit);
});

test('rendered symbols, labels and connectivity match every supported topology', () => {
  for (const template of topologyTemplates(4)) {
    function materialize(node) {
      return node.type === 'resistor' ? { type: 'resistor', ohms: [10, 1000, 220, 1000000][node.index] } :
        { type: node.type, children: node.children.map(materialize) };
    }
    verify(materialize(template.shape));
  }
});

test('nested parallel branches work in either order and flat groups preserve connectivity', () => {
  const resistor = { type: 'resistor', ohms: 1000 };
  const pair = { type: 'parallel', children: [resistor, resistor] };
  verify({ type: 'parallel', children: [pair, pair] });
  verify({ type: 'parallel', children: [resistor, { type: 'series', children: [resistor, pair] }] });
  verify({ type: 'parallel', children: [{ type: 'series', children: [pair, resistor] }, resistor] });
  verify({ type: 'parallel', children: [resistor, resistor, resistor, resistor] });
});

test('nested mixed schematic marks the 1-megohm/10-ohm split rather than a straight outer rail', () => {
  const resistor = (ohms) => ({ type: 'resistor', ohms });
  const circuit = { type: 'parallel', children: [resistor(1000000), {
    type: 'series', children: [resistor(1000000), {
      type: 'parallel', children: [resistor(10), resistor(10)]
    }]
  }] };
  verify(circuit);
  const elements = descendants(render(circuit, 500001.249996875, 4));
  const junctions = elements.filter((element) => element.attributes.class === 'junction')
    .map(({ attributes: a }) => `${a.cx},${a.cy}`);
  // The lower 1M resistor joins both 10-ohm branches at (205,225).
  // (337,225) is only two overlapping vertical rails, not a branch point.
  assert.ok(junctions.includes('205,225'), 'mark the actual three-way split on the left');
  assert.ok(!junctions.includes('337,225'), 'do not mark a straight wire on the right');
  assert.deepEqual(new Set(junctions), new Set(['45,170', '205,225', '337,170']));
  assert.equal(new Set(junctions).size, junctions.length, 'no duplicate junction dots');
});
