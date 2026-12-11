# Resistor Calculator

Semester project by Andrew Soleiman and Shawn Leyson. The calculator searches series, parallel, and mixed resistor networks using the approved catalog. Search filters let you set a target, allowed values, maximum of four resistors per circuit, and an error allowance from 0% to 25%.

See [BUILD_PLAN.md](BUILD_PLAN.md) for the product scope, phased implementation roadmap, verification gates, and submission checklist. The plan describes future work; it does not mark features or tests as completed.

The interface uses a warm gray and orange palette. On wider screens, target and
catalog controls sit on the left and the results panel stays pinned on the right
as you scroll. On phones, the panels stack. Results show one schematic at a time;
Previous and Next circuit at the top of box 03 cycle through the available matches.
The compact desktop form and sticky calculate/reset controls keep actions within
reach at normal zoom; diagrams scale to a bounded height. The counter shows
the current circuit, and navigation is disabled when there is only one match.

## Run locally

Install Node.js LTS (including npm), then run from the repository root:

```sh
npm install
npm start
```

Open http://localhost:3000 to use the calculator. Set `PORT` to use a different local port.

`POST /api/calculate` accepts `targetOhms`, `enabledValues`, `maxResistors`, and `maxErrorPercent`. It validates the request and returns up to three qualifying circuits using different sets of resistor values, with structured series/parallel connections, equivalent resistance, resistor count, and percentage error. For each value set it keeps the best-ranked circuit; order and quantities alone do not create an alternative. Fewer than three qualifying sets means fewer results. Repeated use of each enabled value within a circuit is still allowed. The search is limited to 1,000,000 attempted value assignments and 1 second, checked during generation; an incomplete search returns 503 instead of an empty result. See [topology coverage and limits](docs/topology-coverage.md).

Run `npm test` for local calculation, independent graph coverage/nodal analysis,
API checks, and SVG symbol/connectivity regression checks. Run `npm run benchmark` for a small local full-catalog benchmark.
These supplement the required manual deployed checks in TESTING.md. SVG schematic
rendering is integrated with a nested-parallel layout fix. The fixed preview's
four-resistor and mixed schematics were visually retested; phone regression was
confirmed by Andrew. Remaining acceptance checks and peer review are tracked in
TESTING.md.

`server.js` exports the Express app for Vercel and starts its listener when run
directly. This follows [Vercel's Express entry-point guidance](https://vercel.com/docs/frameworks/backend/express).

`GET /api/hello` remains available as the initial server-route example.

The three-option shortlist is also trimmed for usefulness: if an option contains
all the parts of another shortlisted circuit, adds more resistors, and is no
more accurate, it is hidden. Those slots are not refilled just to show three
schematics. Additional components that improve accuracy remain eligible.

## Deployment

Public Vercel URL: https://resistor-calculator-nu.vercel.app

On December 3, 2026, direct HTTPS checks returned 200 for the starter page and
`GET /api/hello`. Andrew later supplied a real calculation response, confirmed
three visible result cards, and reported that the site works on mobile. These
observations apply to the earlier deployed build; the engine-verification branch
still needs deployed verification and Shawn's review before merging. See
[TESTING.md](TESTING.md) for evidence and outstanding checks, and the
[API handoff](docs/api.md) for the response contract.
