const { performance } = require('node:perf_hooks');
const initialized = performance.now();
const { searchCircuits } = require('../lib/search');
console.log(JSON.stringify({ templateInitializationMs: performance.now() - initialized }));
const enabledValues = [10, 100, 220, 330, 470, 1000, 2200, 4700, 10000, 47000, 100000, 1000000];
for (const targetOhms of [1500, 123, 0.1, 10000000, 1500]) {
  const started = performance.now();
  const result = searchCircuits({ targetOhms, enabledValues, maxResistors: 4, maxErrorPercent: 5 });
  console.log(JSON.stringify({ targetOhms, results: result.results.length, candidates: result.candidates,
    assignments: result.assignments, searchMs: result.durationMs, wallMs: performance.now() - started }));
}
