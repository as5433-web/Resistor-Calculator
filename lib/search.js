const { performance } = require('node:perf_hooks');
const { topologyTemplates, resistanceOf } = require('./circuits');
const { RESISTOR_VALUES } = require('./catalog');

const MAX_ASSIGNMENTS = 2_500_000;
const MAX_SEARCH_MS = 2000;
const MAX_RESISTORS = 4;
const RESULT_LIMIT = 3;
const templates = topologyTemplates(MAX_RESISTORS);

function compareResults(a, b) {
  return a.errorPercent - b.errorPercent || a.resistorCount - b.resistorCount ||
    (a.canonicalId < b.canonicalId ? -1 : a.canonicalId > b.canonicalId ? 1 : 0);
}

function canonicalAssignment(values, edgeMaps) {
  for (const map of edgeMaps) {
    for (let index = 0; index < values.length; index += 1) {
      const other = values[map[index]];
      if (values[index] < other) break;
      if (values[index] > other) return false;
    }
  }
  return true;
}

function evaluateShape(node, values) {
  if (node.type === 'resistor') return values[node.index];
  if (node.type === 'series') return node.children.reduce((sum, child) => sum + evaluateShape(child, values), 0);
  return 1 / node.children.reduce((sum, child) => sum + 1 / evaluateShape(child, values), 0);
}

function materialize(node, values) {
  return node.type === 'resistor' ? { type: 'resistor', ohms: values[node.index] } :
    { type: node.type, children: node.children.map((child) => materialize(child, values)) };
}

function isWorseExtension(candidate, simpler) {
  if (candidate.resistorCount <= simpler.resistorCount || candidate.errorPercent < simpler.errorPercent) return false;
  const available = new Map();
  candidate.values.forEach((value) => available.set(value, (available.get(value) || 0) + 1));
  for (const value of simpler.values) {
    const quantity = available.get(value) || 0;
    if (!quantity) return false;
    available.set(value, quantity - 1);
  }
  return true;
}

function searchCircuits({ targetOhms, enabledValues, maxResistors, maxErrorPercent }, options = {}) {
  if (!Number.isFinite(targetOhms) || targetOhms <= 0 || !Number.isInteger(maxResistors) ||
      maxResistors < 1 || maxResistors > MAX_RESISTORS || !Array.isArray(enabledValues) ||
      !enabledValues.length || enabledValues.length > RESISTOR_VALUES.length || new Set(enabledValues).size !== enabledValues.length ||
      enabledValues.some((value) => !RESISTOR_VALUES.includes(value)) ||
      !Number.isFinite(maxErrorPercent) || maxErrorPercent < 0 || maxErrorPercent > 25) {
    throw new TypeError('Search requires validated positive values, 1–4 resistors, and 0–25% error.');
  }
  // Local verification seams, never accepted from the HTTP body.
  const now = options.now || (() => performance.now());
  const started = now();
  const maxAssignments = options.maxAssignments ?? MAX_ASSIGNMENTS;
  const maxMs = options.maxMs ?? MAX_SEARCH_MS;
  const catalog = [...enabledValues].sort((a, b) => a - b);
  const selected = [];
  let candidates = 0;
  let assignments = 0;
  let passes = 0;

  function guard() {
    if (assignments > maxAssignments || now() - started > maxMs) {
      const error = new Error('Search resource limit reached before completion. Try fewer enabled values or a lower resistor limit.');
      error.code = 'SEARCH_LIMIT';
      throw error;
    }
  }

  // First choose the most accurate circuit. Each further pass chooses the
  // simplest useful alternative from the full search, rather than a truncated
  // accuracy shortlist. All passes share the same request resource budget.
  while (selected.length < RESULT_LIMIT) {
    const preferSimple = selected.length > 0;
    let choice;
    passes += 1;
    for (const template of templates) {
      if (template.count > maxResistors) continue;
      // Templates are ordered by count. More parts cannot beat an already found
      // alternative under the count-first comparison.
      if (preferSimple && choice && template.count > choice.resistorCount) break;
      const values = new Array(template.count);
      function assign(index) {
        if (index < values.length) {
          for (const value of catalog) { values[index] = value; assign(index + 1); }
          return;
        }
        assignments += 1;
        // Check during generation, including discarded symmetric assignments.
        if (assignments > maxAssignments || assignments % 128 === 0) guard();
        if (!canonicalAssignment(values, template.edgeMaps)) return;
        if (passes === 1) candidates += 1;
        const equivalentResistanceOhms = evaluateShape(template.shape, values);
        const difference = Math.abs(equivalentResistanceOhms - targetOhms);
        // A scale-aware allowance for roundoff, not practical resistor tolerance.
        const roundoffOhms = 16 * Number.EPSILON * Math.max(targetOhms, equivalentResistanceOhms);
        if (difference > targetOhms * maxErrorPercent / 100 + roundoffOhms) return;
        const result = {
          valueSetKey: [...new Set(values)].sort((a, b) => a - b).join(','),
          canonicalId: `graph:${template.key}:${values.join(',')}`,
          equivalentResistanceOhms,
          resistorCount: template.count,
          errorPercent: 100 * difference / targetOhms,
          template,
          values: [...values]
        };
        if (selected.some((item) => item.valueSetKey === result.valueSetKey || isWorseExtension(result, item))) return;
        const comparison = choice && ((preferSimple ? result.resistorCount - choice.resistorCount : 0) || compareResults(result, choice));
        if (!choice || comparison < 0) choice = result;
      }
      assign(0);
      guard();
    }
    if (!choice) break;
    selected.push(choice);
  }
  const results = selected.map(({ template, values, valueSetKey, ...result }) => ({
    ...result, circuit: materialize(template.shape, values), components: values
  }));
  guard();
  return { results, candidates, assignments, passes, durationMs: now() - started };
}

module.exports = { searchCircuits, resistanceOf, MAX_ASSIGNMENTS, MAX_SEARCH_MS };
