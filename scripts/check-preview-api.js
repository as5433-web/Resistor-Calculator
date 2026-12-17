// Open the intended preview page, then run this entire script in DevTools Console.
// Requests use the current site's /api/calculate route. No form state is changed.
(async () => {
  const valid = { targetOhms: 1000, enabledValues: [1000], maxResistors: 1, maxErrorPercent: 0 };
  const allValues = [1, 10, 100, 220, 330, 470, 1000, 2200, 4700, 10000, 47000, 100000, 220000, 470000, 1000000, 2200000];
  const cases = [
    { name: 'Single exact', payload: valid, status: 200, matches: (body) => body.results?.length === 1 && body.results[0].equivalentResistanceOhms === 1000 && body.results[0].resistorCount === 1 && body.results[0].errorPercent === 0 },
    { name: 'Mixed maximum three', payload: { ...valid, targetOhms: 1500, maxResistors: 3 }, status: 200, matches: (body) => body.results?.length === 1 && body.results[0].equivalentResistanceOhms === 1500 && body.results[0].resistorCount === 3 && body.results[0].errorPercent === 0 },
    { name: 'Full catalog timing', payload: { ...valid, targetOhms: 1500, enabledValues: allValues, maxResistors: 4, maxErrorPercent: 5 }, status: 200, matches: (body) => body.results?.length === 3 && body.results[0].equivalentResistanceOhms === 1500 && body.search?.candidatesChecked === 290328 && body.search.assignmentsChecked >= 737808 && body.search.assignmentsChecked <= 2500000 && body.search.searchPasses === 3 },
    { name: 'No solution', payload: { ...valid, targetOhms: 123 }, status: 200, matches: (body) => Array.isArray(body.results) && body.results.length === 0 },
    { name: 'Negative target', payload: { ...valid, targetOhms: -1 }, status: 400, code: 'INVALID_TARGET' },
    { name: 'Count above cap', payload: { ...valid, maxResistors: 5 }, status: 400, code: 'INVALID_RESISTOR_LIMIT' },
    { name: 'Noncatalog value', payload: { ...valid, enabledValues: [999] }, status: 400, code: 'INVALID_CATALOG' },
    { name: 'Duplicate values', payload: { ...valid, enabledValues: [1000, 1000] }, status: 400, code: 'INVALID_CATALOG' },
    { name: 'Error above range', payload: { ...valid, maxErrorPercent: 26 }, status: 400, code: 'INVALID_ERROR_LIMIT' },
    { name: 'Missing fields', payload: {}, status: 400, code: 'INVALID_TARGET' },
    { name: 'Empty body', raw: '', status: 400, codes: ['INVALID_INPUT', 'INVALID_TARGET'] },
    { name: 'Malformed JSON', raw: '{', status: 400, code: 'MALFORMED_JSON' },
    { name: 'Oversized JSON', payload: { padding: 'x'.repeat(4200) }, status: 413, code: 'REQUEST_TOO_LARGE' },
    { name: 'Unsupported type', payload: valid, contentType: 'text/plain', status: 415, code: 'UNSUPPORTED_MEDIA_TYPE' }
  ];
  const outcomes = [];
  for (const item of cases) {
    const started = performance.now();
    try {
      const response = await fetch('/api/calculate', {
        method: 'POST',
        headers: { 'Content-Type': item.contentType || 'application/json' },
        body: item.raw ?? JSON.stringify(item.payload)
      });
      const body = await response.json();
      const passed = response.status === item.status &&
        (item.codes ? item.codes.includes(body.error?.code) : item.code ? body.error?.code === item.code : item.matches(body));
      outcomes.push({ test: item.name, expected: item.status, actual: response.status,
        passed, code: body.error?.code || '', searchMs: body.search?.durationMs ?? '',
        requestMs: Math.round(performance.now() - started), body });
    } catch (error) {
      outcomes.push({ test: item.name, expected: item.status, passed: false, error: error.message });
    }
  }
  console.log('Tested site:', location.origin);
  console.table(outcomes.map(({ body, ...summary }) => summary));
  console.log('Full response evidence:', outcomes);
  console.log(`${outcomes.filter((row) => row.passed).length}/${cases.length} checks passed.`);
})();
