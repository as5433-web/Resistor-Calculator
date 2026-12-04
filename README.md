# Resistor Calculator

Semester project by Andrew Soleiman and Shawn Leyson. This starter serves a plain HTML page and requests a greeting from an Express server. Resistor calculations will be added in later stages.

See [BUILD_PLAN.md](BUILD_PLAN.md) for the product scope, phased implementation roadmap, verification gates, and submission checklist. The plan describes future work; it does not mark features or tests as completed.

## Run locally

Install Node.js LTS (including npm), then run from the repository root:

```sh
npm install
npm start
```

Open http://localhost:3000. The page should display "Hello from the server".

`GET /api/hello` returns `{"message":"Hello from the server"}`.

## Deployment

Public Vercel URL: https://resistor-calculator-nu.vercel.app

On December 3, 2026, direct HTTPS checks returned 200 for the page and
`GET /api/hello`, with the expected greeting JSON. Manual phone/laptop rendering,
the browser request/response, and automatic redeployment verification remain
pending. See [TESTING.md](TESTING.md) for evidence and outstanding foundation gates.
