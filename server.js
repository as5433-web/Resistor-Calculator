const express = require('express');
const path = require('node:path');
const { searchCircuits } = require('./lib/search');
const { RESISTOR_VALUES } = require('./lib/catalog');

function createApp({ search = searchCircuits } = {}) {
  const app = express();

  const resistorValues = new Set(RESISTOR_VALUES);
  const jsonBody = express.json({ limit: '4kb', strict: true });

  function sendError(res, status, code, message) {
    return res.status(status).json({ error: { code, message } });
  }

  app.use(express.static(path.join(__dirname, 'public')));

  app.get('/api/hello', (req, res) => {
    res.json({ message: 'Hello from the server' });
  });

  app.post('/api/calculate', (req, res, next) => {
    // req.is() also checks body framing; an empty JSON request can have none.
    const mediaType = (req.get('Content-Type') || '').split(';', 1)[0].trim().toLowerCase();
    if (mediaType !== 'application/json') {
      return sendError(res, 415, 'UNSUPPORTED_MEDIA_TYPE', 'Send the request as application/json.');
    }
    return jsonBody(req, res, next);
  }, (req, res, next) => {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return sendError(res, 400, 'INVALID_INPUT', 'Request body must be a JSON object.');
    }
    const { targetOhms, enabledValues, maxResistors, maxErrorPercent } = body;
    if (typeof targetOhms !== 'number' || !Number.isFinite(targetOhms) || targetOhms < 0.2 || targetOhms > 10000000) {
      return sendError(res, 400, 'INVALID_TARGET', 'Target resistance must be a finite number from 0.2 to 10,000,000 ohms.');
    }
    if (!Array.isArray(enabledValues) || enabledValues.length < 1 || enabledValues.length > resistorValues.size ||
        enabledValues.some((value) => typeof value !== 'number' || !resistorValues.has(value)) ||
        new Set(enabledValues).size !== enabledValues.length) {
      return sendError(res, 400, 'INVALID_CATALOG', `Choose 1–${resistorValues.size} distinct resistor values from the approved catalog.`);
    }
    if (!Number.isInteger(maxResistors) || maxResistors < 1 || maxResistors > 4) {
      return sendError(res, 400, 'INVALID_RESISTOR_LIMIT', 'Maximum resistors must be an integer from 1 to 4.');
    }
    if (typeof maxErrorPercent !== 'number' || !Number.isFinite(maxErrorPercent) || maxErrorPercent < 0 || maxErrorPercent > 25) {
      return sendError(res, 400, 'INVALID_ERROR_LIMIT', 'Maximum error must be a finite number from 0 to 25 percent.');
    }
    try {
      const outcome = search({ targetOhms, enabledValues, maxResistors, maxErrorPercent });
      return res.json({
        results: outcome.results,
        message: outcome.results.length ? `${outcome.results.length} qualifying circuit${outcome.results.length === 1 ? '' : 's'} found.` : 'No circuits matched these limits. Try enabling more values or adjusting the limits.',
        search: { candidatesChecked: outcome.candidates, assignmentsChecked: outcome.assignments, searchPasses: outcome.passes, durationMs: outcome.durationMs }
      });
    } catch (error) {
      if (error.code === 'SEARCH_LIMIT') return sendError(res, 503, 'SEARCH_LIMIT', error.message);
      return next(error);
    }
  });

  app.use((error, req, res, next) => {
    if (error.type === 'entity.too.large') return sendError(res, 413, 'REQUEST_TOO_LARGE', 'Request body must be 4 KiB or smaller.');
    if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
      return sendError(res, 400, 'MALFORMED_JSON', 'Request body must contain valid JSON.');
    }
    console.error(error);
    return sendError(res, 500, 'INTERNAL_ERROR', 'The server could not process this request.');
  });

  return app;
}

const app = createApp();

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => {
    console.log(`Resistor Calculator running at http://localhost:${port}`);
  });
}

module.exports = app;
module.exports.createApp = createApp;
