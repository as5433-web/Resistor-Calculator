# Resistor Calculator

Semester project by Andrew Soleiman and Shawn Leyson. The calculator searches series, parallel, and mixed resistor networks using the approved catalog. Search filters let you set a target, allowed values, maximum of four resistors per circuit, and an error allowance from 0% to 25%.

See [BUILD_PLAN.md](BUILD_PLAN.md) for the product scope, phased implementation roadmap, verification gates, and submission checklist. The plan describes future work; it does not mark features or tests as completed.

## Run locally

Install Node.js LTS (including npm), then run from the repository root:

```sh
npm install
npm start
```

Open http://localhost:3000 to use the calculator. Set `PORT` to use a different local port.

`POST /api/calculate` accepts `targetOhms`, `enabledValues`, `maxResistors`, and `maxErrorPercent`. It validates the request and returns up to three unique series-parallel circuit structures, with equivalent resistance, resistor count, and percentage error. The search is limited to 1,000,000 candidates and 1 second; an incomplete search returns 503 instead of an empty result. See [topology coverage and limits](docs/topology-coverage.md).

`GET /api/hello` remains available as the initial server-route example.

## Deployment

Public Vercel URL: https://resistor-calculator-nu.vercel.app

On December 3, 2026, direct HTTPS checks returned 200 for the page and
`GET /api/hello`, with the expected greeting JSON. Manual phone/laptop rendering,
the browser request/response, and automatic redeployment verification remain
pending. See [TESTING.md](TESTING.md) for evidence and outstanding foundation gates.
