const MAX_CANDIDATES = 1_000_000;
const MAX_SEARCH_MS = 1000;
const RESULT_LIMIT = 3;

function canonicalize(node) {
  if (node.type === 'resistor') return node;
  const children = [];
  for (const child of node.children) {
    const normalized = canonicalize(child);
    if (normalized.type === node.type) children.push(...normalized.children);
    else children.push(normalized);
  }
  children.sort((a, b) => keyOf(a).localeCompare(keyOf(b)));
  return { type: node.type, children };
}

function keyOf(node) {
  return node.type === 'resistor' ? `R${node.ohms}` : `${node.type}(${node.children.map(keyOf).join(',')})`;
}

function resistanceOf(node) {
  if (node.type === 'resistor') return node.ohms;
  if (node.type === 'series') return node.children.reduce((sum, child) => sum + resistanceOf(child), 0);
  return 1 / node.children.reduce((sum, child) => sum + 1 / resistanceOf(child), 0);
}

function leavesOf(node, out = []) {
  if (node.type === 'resistor') out.push(node.ohms);
  else node.children.forEach((child) => leavesOf(child, out));
  return out;
}

function compareResults(a, b) {
  return a.errorPercent - b.errorPercent || a.resistorCount - b.resistorCount || a.canonicalId.localeCompare(b.canonicalId);
}

function searchCircuits({ targetOhms, enabledValues, maxResistors, maxErrorPercent }) {
  const started = Date.now();
  let candidates = 0;
  const pools = Array.from({ length: maxResistors + 1 }, () => new Map());
  for (const ohms of enabledValues) {
    const leaf = { type: 'resistor', ohms };
    pools[1].set(keyOf(leaf), leaf);
  }
  const found = new Map();

  for (let count = 1; count <= maxResistors; count += 1) {
    if (count > 1) {
      for (let leftCount = 1; leftCount <= Math.floor(count / 2); leftCount += 1) {
        const rightCount = count - leftCount;
        if (rightCount < 1) continue;
        for (const left of pools[leftCount].values()) {
          for (const right of pools[rightCount].values()) {
            // The split order is fixed; canonical child ordering removes operand swaps.
            for (const type of ['series', 'parallel']) {
              const combined = canonicalize({ type, children: [left, right] });
              pools[count].set(keyOf(combined), combined);
            }
          }
        }
      }
    }

    for (const [canonicalId, circuit] of pools[count]) {
      candidates += 1;
      if (candidates > MAX_CANDIDATES || Date.now() - started > MAX_SEARCH_MS) {
        const error = new Error('Search resource limit reached before all qualifying networks could be checked. Narrow the catalog or lower the resistor limit.');
        error.code = 'SEARCH_LIMIT';
        throw error;
      }
      const equivalentResistanceOhms = resistanceOf(circuit);
      const errorPercent = 100 * Math.abs(equivalentResistanceOhms - targetOhms) / targetOhms;
      if (errorPercent <= maxErrorPercent) {
        found.set(canonicalId, {
          canonicalId,
          circuit,
          equivalentResistanceOhms,
          resistorCount: count,
          errorPercent
        });
      }
    }

  }

  const results = [...found.values()].sort(compareResults).slice(0, RESULT_LIMIT);
  for (const result of results) result.components = leavesOf(result.circuit);
  return { results, candidates, durationMs: Date.now() - started };
}

module.exports = { searchCircuits, resistanceOf, MAX_CANDIDATES, MAX_SEARCH_MS };
