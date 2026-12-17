// Terminals are vertices 0 and 1. Each edge is one positive resistor.
function permutations(values) {
  if (!values.length) return [[]];
  return values.flatMap((value, index) =>
    permutations(values.filter((_, other) => other !== index)).map((rest) => [value, ...rest]));
}

function nodeMaps(vertexCount) {
  const internal = Array.from({ length: vertexCount - 2 }, (_, index) => index + 2);
  return permutations(internal).flatMap((order) => [[0, 1, ...order], [1, 0, ...order]]);
}

function edgePair(a, b) {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

function graphKey(edges, vertexCount) {
  return nodeMaps(vertexCount).map((map) => edges.map(([a, b]) =>
    edgePair(map[a], map[b])).sort().join(',')).sort()[0];
}

function circuitGraph(circuit) {
  const edges = [];
  let vertexCount = 2;
  function visit(node, start, end) {
    if (node.type === 'resistor') { edges.push([start, end]); return; }
    let current = start;
    node.children.forEach((child, index) => {
      const next = node.type === 'parallel' || index === node.children.length - 1 ? end : vertexCount++;
      visit(child, node.type === 'parallel' ? start : current, next);
      current = next;
    });
  }
  visit(circuit, 0, 1);
  return { edges, vertexCount };
}

// Keep direction during composition. Series order matters to graph identity.
function topologyTemplates(maxResistors) {
  const shapes = [[], [{ type: 'resistor', index: 0 }]];
  const templates = [];
  for (let count = 1; count <= maxResistors; count += 1) {
    if (count > 1) {
      shapes[count] = [];
      for (let leftCount = 1; leftCount < count; leftCount += 1) {
        for (const left of shapes[leftCount]) {
          for (const right of shapes[count - leftCount]) {
            for (const type of ['series', 'parallel']) shapes[count].push({ type, children: [left, right] });
          }
        }
      }
    }
    const unique = new Map();
    for (const shape of shapes[count]) {
      const graph = circuitGraph(shape);
      const key = graphKey(graph.edges, graph.vertexCount);
      if (unique.has(key)) continue;
      let index = 0;
      function indexed(node) {
        return node.type === 'resistor' ? { type: 'resistor', index: index++ } :
          { type: node.type, children: node.children.map(indexed) };
      }
      unique.set(key, { key, count, ...graph, shape: indexed(shape) });
    }
    templates.push(...unique.values());
  }
  return templates.map((template) => ({ ...template, edgeMaps: edgeAutomorphisms(template) }));
}

// Include terminal reversal, internal relabeling, and parallel-edge swaps.
function edgeAutomorphisms({ edges, vertexCount }) {
  const maps = new Map();
  for (const nodeMap of nodeMaps(vertexCount)) {
    const choices = edges.map(([a, b]) => edges.flatMap(([c, d], index) =>
      edgePair(nodeMap[a], nodeMap[b]) === edgePair(c, d) ? [index] : []));
    function assign(mapping, used) {
      if (mapping.length === edges.length) { maps.set(mapping.join(','), mapping); return; }
      for (const index of choices[mapping.length]) {
        if (!used.has(index)) assign([...mapping, index], new Set([...used, index]));
      }
    }
    assign([], new Set());
  }
  return [...maps.values()];
}

function resistanceOf(node) {
  if (node.type === 'resistor') return node.ohms;
  if (node.type === 'series') return node.children.reduce((sum, child) => sum + resistanceOf(child), 0);
  return 1 / node.children.reduce((sum, child) => sum + 1 / resistanceOf(child), 0);
}

module.exports = { topologyTemplates, circuitGraph, graphKey, resistanceOf };
