const test = require('node:test');
const assert = require('node:assert/strict');
const { searchCircuits, resistanceOf } = require('../lib/search');
const { topologyTemplates } = require('../lib/circuits');
const { enumerateGraphs, valuedGraphs, identity, nodalResistance, weightedCircuitGraph } = require('./helpers/graphs');

const base = { targetOhms: 1500, enabledValues: [1000], maxResistors: 4, maxErrorPercent: 0 };
const catalog = [10, 100, 220, 330, 470, 1000, 2200, 4700, 10000, 47000, 100000, 1000000];
const close = (a, b) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(Math.abs(a), Math.abs(b)), `${a} != ${b}`);

// Independent comparison uses lists of component values from enumerated graphs.
// Small error slack here accommodates the independent nodal solver's roundoff.
function usefulOracle(shortlist) {
  return shortlist.filter((entry) => !shortlist.some((other) => {
    if (other.count >= entry.count || other.error > entry.error + 1e-10) return false;
    const remaining = [...entry.components];
    for (const value of other.components) {
      const index = remaining.indexOf(value);
      if (index < 0) return false;
      remaining.splice(index, 1);
    }
    return true;
  }));
}

test('hand-calculated single, series, parallel, mixed, and four-resistor fixtures', () => {
  for (const [targetOhms, maxResistors] of [[1000, 1], [2000, 2], [500, 2], [1500, 3], [250, 4]]) {
    const { results } = searchCircuits({ ...base, targetOhms, maxResistors });
    assert.ok(results.length > 0);
    results.forEach((result) => { close(result.equivalentResistanceOhms, targetOhms); assert.ok(result.resistorCount <= maxResistors); });
  }
});

test('all independent multigraph topologies match runtime templates through four edges', () => {
  for (let count = 1; count <= 4; count += 1) {
    const independent = enumerateGraphs(count);
    const generated = topologyTemplates(count).filter((item) => item.count === count);
    assert.deepEqual(new Set(generated.map((g) => identity(g.edges, g.vertexCount))),
      new Set(independent.map((g) => identity(g.edges, g.vertices))));
  }
  assert.equal(topologyTemplates(4).length, 18);
});

test('graph uniqueness counts agree with independent valued multigraph enumeration', () => {
  let expected = 0;
  for (let count = 1; count <= 4; count += 1) {
    expected += valuedGraphs(enumerateGraphs(count), [100, 220]).size;
    const result = searchCircuits({ ...base, enabledValues: [100, 220], maxResistors: count });
    assert.equal(result.candidates, expected, `count ${count}`);
  }
});

test('every two-value template assignment agrees with independent nodal analysis', () => {
  for (const template of topologyTemplates(4)) {
    for (let mask = 0; mask < 2 ** template.count; mask += 1) {
      const values = Array.from({ length: template.count }, (_, i) => mask & (1 << i) ? 220 : 100);
      function materialize(node) {
        return node.type === 'resistor' ? { type: 'resistor', ohms: values[node.index] } :
          { type: node.type, children: node.children.map(materialize) };
      }
      const circuit = materialize(template.shape);
      const graph = weightedCircuitGraph(circuit);
      close(resistanceOf(circuit), nodalResistance(graph.edges, graph.vertices));
    }
  }
});

test('independent exhaustive search agrees on best errors per resistor-value set', () => {
  const graphs = [1, 2, 3, 4].flatMap((count) => [...valuedGraphs(enumerateGraphs(count), [100, 220]).values()]);
  for (const targetOhms of [40, 100, 123, 150, 320, 880]) {
    const ranked = graphs.map((g) => ({ error: 100 * Math.abs(nodalResistance(g.edges, g.vertices) - targetOhms) / targetOhms, count: g.edges.length,
      components: g.edges.map((edge) => edge[2]),
      values: [...new Set(g.edges.map((edge) => edge[2]))].sort((a, b) => a - b).join(',') }))
      .sort((a, b) => a.error - b.error || a.count - b.count);
    const actual = searchCircuits({ ...base, enabledValues: [100, 220], targetOhms, maxErrorPercent: 25 });
    const allowed = ranked.filter((g) => g.error <= 25 + 1e-10);
    const groups = new Map();
    for (const entry of allowed) if (!groups.has(entry.values)) groups.set(entry.values, entry);
    const expected = usefulOracle([...groups.values()].slice(0, 3));
    assert.equal(actual.results.length, expected.length);
    if (allowed.length) close(actual.results[0].errorPercent + 1, allowed[0].error + 1);
    assert.deepEqual(new Set(actual.results.map((r) => [...new Set(r.components)].sort((a, b) => a - b).join(','))), new Set(expected.map((entry) => entry.values)));
    actual.results.forEach((r) => {
      const values = [...new Set(r.components)].sort((a, b) => a - b).join(',');
      close(r.errorPercent + 1, groups.get(values).error + 1);
    });
    const keys = actual.results.map((r) => { const g = weightedCircuitGraph(r.circuit); return identity(g.edges, g.vertices); });
    assert.equal(new Set(keys).size, keys.length);
  }
});

test('zero tolerance handles floating roundoff without accepting meaningful error', () => {
  assert.ok(searchCircuits({ ...base, targetOhms: 1000 / 3, maxResistors: 3 }).results.length);
  assert.equal(searchCircuits({ ...base, targetOhms: 1000 + 1e-8, maxResistors: 1 }).results.length, 0);
  assert.equal(searchCircuits({ ...base, targetOhms: 1000 / 1.05, maxResistors: 1, maxErrorPercent: 5 }).results.length, 1);
  assert.equal(searchCircuits({ ...base, targetOhms: 1000 / 1.050000001, maxResistors: 1, maxErrorPercent: 5 }).results.length, 0);
});

test('no match, deterministic ordering, full catalog limits and nodal result statistics', () => {
  assert.equal(searchCircuits({ ...base, targetOhms: 123, maxResistors: 1 }).results.length, 0);
  const input = { ...base, enabledValues: catalog, maxErrorPercent: 5 };
  const first = searchCircuits(input);
  assert.deepEqual(first.results, searchCircuits({ ...input, enabledValues: [...catalog].reverse() }).results);
  assert.equal(first.results.length, 2);
  first.results.forEach((result) => {
    const g = weightedCircuitGraph(result.circuit);
    close(result.equivalentResistanceOhms, nodalResistance(g.edges, g.vertices));
    assert.equal(result.components.length, result.resistorCount);
    assert.ok(result.resistorCount <= 4 && result.components.every((value) => catalog.includes(value)));
    close(result.errorPercent + 1, 100 * Math.abs(result.equivalentResistanceOhms - 1500) / 1500 + 1);
  });
});

test('budget exhaustion is controlled during generation and completion', () => {
  assert.throws(() => searchCircuits(base, { maxAssignments: 1 }), { code: 'SEARCH_LIMIT' });
  let time = 0;
  assert.throws(() => searchCircuits(base, { now: () => time += 600 }), { code: 'SEARCH_LIMIT' });
  assert.throws(() => searchCircuits({ ...base, maxResistors: 5 }), TypeError);
});

test('123456-ohm case drops reordered copies and worse extensions without refilling', () => {
  const result = searchCircuits({ ...base, targetOhms: 123456, enabledValues: catalog, maxErrorPercent: 25 });
  assert.equal(result.results.length, 1);
  const sets = result.results.map((r) => [...new Set(r.components)].sort((a, b) => a - b).join(','));
  assert.equal(new Set(sets).size, result.results.length);
  close(result.results[0].equivalentResistanceOhms, 123500);
  assert.equal(result.results[0].resistorCount, 3);
  result.results.forEach((r) => assert.ok(r.errorPercent <= 25 && r.resistorCount <= 4 && r.components.every((value) => catalog.includes(value))));
});

test('one permitted value returns its best circuit only, without inventing alternatives', () => {
  const result = searchCircuits({ ...base, targetOhms: 1000, maxErrorPercent: 25 });
  assert.equal(result.results.length, 1);
  assert.equal(result.results[0].equivalentResistanceOhms, 1000);
  assert.equal(result.results[0].resistorCount, 1);
});

test('a later better circuit replaces an earlier circuit using the same value set', () => {
  const result = searchCircuits({ ...base, targetOhms: 1800, maxErrorPercent: 25 });
  assert.equal(result.results.length, 1);
  close(result.results[0].equivalentResistanceOhms, 5000 / 3);
  assert.equal(result.results[0].resistorCount, 4);
});

test('three-value exhaustive oracle confirms the top three grouped representatives', () => {
  const values = [1000, 2200, 4700];
  const graphs = [1, 2, 3, 4].flatMap((count) => [...valuedGraphs(enumerateGraphs(count), values).values()]);
  for (const targetOhms of [1100, 1500, 3000, 7500]) {
    const groups = new Map();
    for (const graph of graphs) {
      const key = [...new Set(graph.edges.map((edge) => edge[2]))].sort((a, b) => a - b).join(',');
      const error = 100 * Math.abs(nodalResistance(graph.edges, graph.vertices) - targetOhms) / targetOhms;
      const candidate = { error, count: graph.edges.length, components: graph.edges.map((edge) => edge[2]) };
      const previous = groups.get(key);
      if (error <= 25 + 1e-10 && (!previous || error < previous.error - 1e-10 ||
          (Math.abs(error - previous.error) <= 1e-10 && candidate.count < previous.count))) groups.set(key, candidate);
    }
    const shortlist = [...groups.values()].sort((a, b) => a.error - b.error || a.count - b.count).slice(0, 3);
    const expectedErrors = usefulOracle(shortlist).map((entry) => entry.error);
    const actual = searchCircuits({ ...base, targetOhms, enabledValues: values, maxErrorPercent: 25 }).results;
    assert.equal(actual.length, expectedErrors.length);
    const seen = new Set();
    actual.forEach((result, index) => {
      const key = [...new Set(result.components)].sort((a, b) => a - b).join(',');
      assert.ok(!seen.has(key)); seen.add(key);
      close(result.errorPercent + 1, groups.get(key).error + 1);
      close(result.errorPercent + 1, expectedErrors[index] + 1);
    });
  }
});

test('687-ohm case returns only the accurate three-part circuit, without padded alternatives', () => {
  const result = searchCircuits({ ...base, targetOhms: 687, enabledValues: catalog, maxErrorPercent: 25 });
  assert.equal(result.results.length, 1);
  assert.equal(result.results[0].resistorCount, 3);
  assert.deepEqual([...result.results[0].components].sort((a, b) => a - b), [1000, 2200, 1000000]);
  close(result.results[0].equivalentResistanceOhms, 1 / (1 / 1000 + 1 / 2200 + 1 / 1000000));
});

test('extra components remain eligible when they actually improve accuracy', () => {
  const input = { ...base, targetOhms: 687.04, enabledValues: catalog, maxErrorPercent: 25 };
  const simpler = searchCircuits({ ...input, maxResistors: 3 }).results[0];
  const improved = searchCircuits(input).results[0];
  assert.equal(improved.resistorCount, 4);
  assert.ok(improved.errorPercent < simpler.errorPercent);
});
