const test = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('node:http');
const { createApp } = require('../server');
const { RESISTOR_VALUES } = require('../lib/catalog');
const valid = { targetOhms: 1500, enabledValues: [1000], maxResistors: 3, maxErrorPercent: 0 };

async function withServer(app, action) {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  try { await action(`http://127.0.0.1:${server.address().port}`); }
  finally { await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())); }
}

async function post(url, body, contentType = 'application/json') {
  const response = await fetch(`${url}/api/calculate`, { method: 'POST', headers: { 'Content-Type': contentType }, body });
  return { status: response.status, body: await response.json() };
}

test('page, greeting, real mixed fixture, and no-match route responses', async () => {
  assert.equal(typeof require('../server'), 'function', 'Vercel entry exports the Express handler');
  await withServer(createApp(), async (url) => {
    assert.equal((await fetch(url)).status, 200);
    assert.deepEqual(await (await fetch(`${url}/api/hello`)).json(), { message: 'Hello from the server' });
    assert.equal((await fetch(`${url}/api/hello`, { method: 'POST' })).status, 404);
    assert.equal((await fetch(`${url}/api/calculate`)).status, 404);
    const calculated = await post(url, JSON.stringify(valid));
    assert.equal(calculated.status, 200);
    assert.ok(calculated.body.results.length >= 1 && calculated.body.results.length <= 3);
    calculated.body.results.forEach((r) => { assert.equal(r.equivalentResistanceOhms, 1500); assert.equal(r.errorPercent, 0); });
    const noMatch = await post(url, JSON.stringify({ ...valid, targetOhms: 123, maxResistors: 1 }));
    assert.equal(noMatch.status, 200);
    assert.deepEqual(noMatch.body.results, []);
    assert.match(noMatch.body.message, /No circuits matched/);
  });
});

test('reject malformed, empty, oversized, primitive and unsupported bodies consistently', async () => {
  await withServer(createApp(), async (url) => {
    for (const [body, type, status] of [
      ['', 'application/json', 400], ['{', 'application/json', 400], ['null', 'application/json', 400],
      ['[]', 'application/json', 400], ['42', 'application/json', 400],
      [JSON.stringify({ padding: 'x'.repeat(4200) }), 'application/json', 413],
      [JSON.stringify(valid), 'text/plain', 415]
    ]) {
      const response = await post(url, body, type);
      assert.equal(response.status, status);
      assert.equal(typeof response.body.error.message, 'string');
      assert.equal(typeof response.body.error.code, 'string');
      assert.equal('stack' in response.body.error, false);
    }
  });
});

test('empty JSON without body framing is invalid input rather than unsupported media', async () => {
  const app = createApp();
  const proxy = createServer((req, res) => {
    // Model an empty request forwarded without Content-Length or Transfer-Encoding.
    delete req.headers['content-length'];
    delete req.headers['transfer-encoding'];
    app(req, res);
  });
  await withServer(proxy, async (url) => {
    const response = await post(url, '');
    assert.equal(response.status, 400);
    assert.equal(response.body.error.code, 'INVALID_INPUT');
    assert.equal((await post(url, '', 'text/plain')).status, 415);
  });
});

test('validate every API input including required fields, types, catalog and limits', async () => {
  await withServer(createApp(), async (url) => {
    const invalid = {
      targetOhms: [null, '1500', 0, -1, 0.09, 0.1, 0.199, 10000001, '1500ohms'],
      enabledValues: [null, [], [1000, 1000], [999], ['1000'], 1000],
      maxResistors: [null, '3', 0, 5, 1.5],
      maxErrorPercent: [null, '5', -1, 25.01]
    };
    for (const [field, values] of Object.entries(invalid)) {
      const missing = { ...valid }; delete missing[field];
      assert.equal((await post(url, JSON.stringify(missing))).status, 400, `missing ${field}`);
      for (const value of values) assert.equal((await post(url, JSON.stringify({ ...valid, [field]: value }))).status, 400, `${field}: ${JSON.stringify(value)}`);
    }
    for (const targetOhms of [0.2, 10000000]) {
      assert.equal((await post(url, JSON.stringify({ ...valid, targetOhms, maxErrorPercent: 25 }))).status, 200);
    }
    for (const maxResistors of [1, 2, 3, 4]) {
      const response = await post(url, JSON.stringify({ ...valid, maxResistors, maxErrorPercent: 25 }));
      assert.equal(response.status, 200);
      response.body.results.forEach((r) => assert.ok(r.resistorCount <= maxResistors));
    }
  });
});

test('resource exhaustion returns 503, unexpected failures return controlled 500', async (t) => {
  const errorLog = t.mock.method(console, 'error', () => {});
  await withServer(createApp({ search() { const error = new Error('Search interrupted'); error.code = 'SEARCH_LIMIT'; throw error; } }), async (url) => {
    const response = await post(url, JSON.stringify(valid));
    assert.equal(response.status, 503);
    assert.equal(response.body.error.code, 'SEARCH_LIMIT');
    assert.equal('results' in response.body, false);
  });
  await withServer(createApp({ search() { throw new Error('deliberate local test exception'); } }), async (url) => {
    const response = await post(url, JSON.stringify(valid));
    assert.equal(response.status, 500);
    assert.deepEqual(response.body, { error: { code: 'INTERNAL_ERROR', message: 'The server could not process this request.' } });
  });
  assert.equal(errorLog.mock.callCount(), 1);
});

test('API returns different resistor-value sets and fewer options for a restricted catalog', async () => {
  await withServer(createApp(), async (url) => {
    const allValues = [10, 100, 220, 330, 470, 1000, 2200, 4700, 10000, 47000, 100000, 1000000];
    const diverse = await post(url, JSON.stringify({ ...valid, targetOhms: 1500, enabledValues: allValues, maxResistors: 4, maxErrorPercent: 25 }));
    assert.equal(diverse.status, 200);
    assert.equal(diverse.body.results.length, 3);
    const sets = diverse.body.results.map((r) => [...new Set(r.components)].sort((a, b) => a - b).join(','));
    assert.equal(new Set(sets).size, 3);
    diverse.body.results.forEach((r) => assert.equal('valueSetKey' in r, false));
    const restricted = await post(url, JSON.stringify({ ...valid, targetOhms: 1000, maxResistors: 4, maxErrorPercent: 25 }));
    assert.equal(restricted.status, 200);
    assert.equal(restricted.body.results.length, 1);
    assert.equal(restricted.body.message, '1 qualifying circuit found.');
    const unpadded = await post(url, JSON.stringify({ ...valid, targetOhms: 687, enabledValues: allValues, maxResistors: 4, maxErrorPercent: 25 }));
    assert.equal(unpadded.status, 200);
    assert.equal(unpadded.body.results.length, 3);
    assert.equal(unpadded.body.results[0].resistorCount, 3);
    assert.ok(unpadded.body.results.some((r) => [...r.components].sort((a, b) => a - b).join(',') === '220,470'));
    assert.ok(unpadded.body.results.every((r) => r.resistorCount <= 3));
    assert.equal(unpadded.body.message, '3 qualifying circuits found.');
  });
});

test('API accepts all added catalog values and the full 16-value selection', async () => {
  await withServer(createApp(), async (url) => {
    for (const targetOhms of [1, 220000, 470000, 2200000]) {
      const response = await post(url, JSON.stringify({ ...valid, targetOhms, enabledValues: [targetOhms], maxResistors: 1 }));
      assert.equal(response.status, 200);
      assert.equal(response.body.results[0].equivalentResistanceOhms, targetOhms);
      assert.equal(response.body.results[0].resistorCount, 1);
    }
    const full = await post(url, JSON.stringify({ ...valid, targetOhms: 1500, enabledValues: RESISTOR_VALUES, maxResistors: 4, maxErrorPercent: 5 }));
    assert.equal(full.status, 200);
    assert.equal(full.body.search.candidatesChecked, 290328);
    assert.ok(full.body.results.every((r) => r.components.every((value) => RESISTOR_VALUES.includes(value))));
    const tooMany = await post(url, JSON.stringify({ ...valid, enabledValues: [...RESISTOR_VALUES, 1] }));
    assert.equal(tooMany.status, 400);
    assert.equal(tooMany.body.error.code, 'INVALID_CATALOG');
    assert.match(tooMany.body.error.message, /1–16/);
  });
});
