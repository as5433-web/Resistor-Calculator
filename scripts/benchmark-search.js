const { performance } = require('node:perf_hooks');
const initialized = performance.now();
const { searchCircuits } = require('../lib/search');
console.log(JSON.stringify({ templateInitializationMs: performance.now() - initialized }));
const { RESISTOR_VALUES: enabledValues } = require('../lib/catalog');
for (const [targetOhms, maxErrorPercent] of [[1500, 5], [123, 5], [0.1, 5], [10000000, 5], [250, 0]]) {
  const started = performance.now();
  const result = searchCircuits({ targetOhms, enabledValues, maxResistors: 4, maxErrorPercent });
  console.log(JSON.stringify({ targetOhms, maxErrorPercent, results: result.results.length, candidates: result.candidates,
    assignments: result.assignments, passes: result.passes, searchMs: result.durationMs, wallMs: performance.now() - started }));
}
