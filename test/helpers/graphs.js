// Verification deliberately enumerates multigraphs rather than SP expressions.
function permutations(items) {
  if (!items.length) return [[]];
  const result = [];
  for (let i = 0; i < items.length; i += 1) {
    for (const rest of permutations([...items.slice(0, i), ...items.slice(i + 1)])) result.push([items[i], ...rest]);
  }
  return result;
}

function identity(edges, vertices) {
  const internal = permutations(Array.from({ length: vertices - 2 }, (_, i) => i + 2));
  const labels = [];
  for (const order of internal) {
    for (const ends of [[0, 1], [1, 0]]) {
      const mapping = [...ends, ...order];
      labels.push(edges.map(([a, b, value = 1]) => {
        const pair = [mapping[a], mapping[b]].sort((x, y) => x - y);
        return `${pair[0]}:${pair[1]}:${value}`;
      }).sort().join('|'));
    }
  }
  return labels.sort()[0];
}

function relevant(edges, vertices) {
  const used = new Set();
  function walk(vertex, visited, path) {
    if (vertex === 1) { path.forEach((edge) => used.add(edge)); return; }
    edges.forEach(([a, b], index) => {
      const next = a === vertex ? b : b === vertex ? a : -1;
      if (next >= 0 && !visited.has(next)) walk(next, new Set([...visited, next]), [...path, index]);
    });
  }
  walk(0, new Set([0]), []);
  return used.size === edges.length && new Set(edges.flat()).size === vertices;
}

function enumerateGraphs(count) {
  const found = new Map();
  for (let vertices = 2; vertices <= count + 1; vertices += 1) {
    const pairs = [];
    for (let a = 0; a < vertices; a += 1) for (let b = a + 1; b < vertices; b += 1) pairs.push([a, b]);
    function choose(edges, start) {
      if (edges.length === count) {
        if (relevant(edges, vertices)) found.set(identity(edges, vertices), { edges: [...edges], vertices });
        return;
      }
      for (let index = start; index < pairs.length; index += 1) choose([...edges, pairs[index]], index);
    }
    choose([], 0);
  }
  return [...found.values()];
}

function valuedGraphs(graphs, catalog) {
  const found = new Map();
  for (const { edges, vertices } of graphs) {
    function assign(chosen) {
      if (chosen.length === edges.length) {
        const weighted = edges.map(([a, b], i) => [a, b, chosen[i]]);
        found.set(identity(weighted, vertices), { edges: weighted, vertices });
        return;
      }
      for (const value of catalog) assign([...chosen, value]);
    }
    assign([]);
  }
  return found;
}

// Apply 1 ampere at terminal 0; ground terminal 1. Solve G*V = I.
function nodalResistance(edges, vertices) {
  const free = Array.from({ length: vertices }, (_, i) => i).filter((i) => i !== 1);
  const matrix = free.map(() => new Array(free.length + 1).fill(0));
  matrix[0][free.length] = 1;
  for (const [a, b, ohms] of edges) {
    const conductance = 1 / ohms;
    const i = free.indexOf(a);
    const j = free.indexOf(b);
    if (i >= 0) matrix[i][i] += conductance;
    if (j >= 0) matrix[j][j] += conductance;
    if (i >= 0 && j >= 0) { matrix[i][j] -= conductance; matrix[j][i] -= conductance; }
  }
  for (let column = 0; column < free.length; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < free.length; row += 1) if (Math.abs(matrix[row][column]) > Math.abs(matrix[pivot][column])) pivot = row;
    [matrix[column], matrix[pivot]] = [matrix[pivot], matrix[column]];
    const scale = matrix[column][column];
    if (!scale) throw new Error('Singular network');
    for (let j = column; j <= free.length; j += 1) matrix[column][j] /= scale;
    for (let row = 0; row < free.length; row += 1) {
      if (row === column) continue;
      const factor = matrix[row][column];
      for (let j = column; j <= free.length; j += 1) matrix[row][j] -= factor * matrix[column][j];
    }
  }
  return matrix[0][free.length];
}

function weightedCircuitGraph(circuit) {
  const edges = [];
  let vertices = 2;
  function walk(node, a, b) {
    if (node.type === 'resistor') { edges.push([a, b, node.ohms]); return; }
    if (node.type === 'parallel') { node.children.forEach((child) => walk(child, a, b)); return; }
    let previous = a;
    node.children.forEach((child, index) => {
      const next = index === node.children.length - 1 ? b : vertices++;
      walk(child, previous, next);
      previous = next;
    });
  }
  walk(circuit, 0, 1);
  return { edges, vertices };
}

module.exports = { enumerateGraphs, valuedGraphs, identity, nodalResistance, weightedCircuitGraph };
