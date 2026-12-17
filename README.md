# Resistor Calculator

Semester project by Andrew Soleiman and Shawn Leyson. The calculator searches series, parallel, and mixed resistor networks using the approved catalog. Search filters let you set a target, allowed values, maximum of four resistors per circuit, and an error allowance from 0% to 25%.

Public repository: https://github.com/as5433-web/Resistor-Calculator

Demo recording: [Google Drive video](https://drive.google.com/file/d/1G9nfOX2q_c0fNp-o7hRlHnWCTSDgb5BI/view?usp=sharing).
Unauthenticated access and MP4 decoding were verified on December 17 after an
initial access failure. See the [timestamped visual review](docs/demo-review.md)
for observed content and remaining narration/request-response checks.

For current delivery evidence and remaining report materials, see
[final report readiness](docs/final-report-readiness.md). Historical pending
entries in the test register apply to their recorded builds and dates.

See [BUILD_PLAN.md](BUILD_PLAN.md) for the product scope, phased implementation roadmap, verification gates, and submission checklist. The plan describes future work; it does not mark features or tests as completed.

The interface uses a warm gray and orange palette. On wider screens, target and
catalog controls sit on the left and the results panel stays pinned on the right
as you scroll. On phones, the panels stack. Results show one schematic at a time;
Previous and Next circuit at the top of box 03 cycle through the available matches.
The compact desktop form and sticky calculate/reset controls keep actions within
reach at normal zoom; diagrams scale to a bounded height. The counter shows
the current circuit, and navigation is disabled when there is only one match.

Each schematic's description is followed by a compact equation, such as
`(2.2k//2.2M) + (4.7k//1M)`. Here `+` means series, `//` means parallel, and
parentheses keep mixed connections clear. Unmarked values are ohms; `k` and `M`
indicate kiloohms and megaohms. The equation uses the same structured circuit
data as the diagram, including repeated values.

The sixteen catalog values use a 4×4 grid on desktop and two columns on smaller
screens.

## Run locally

Install Node.js LTS (including npm), then run from the repository root:

```sh
npm ci
npm start
```

Open http://localhost:3000 to use the calculator. Set `PORT` to use a different local port.

`POST /api/calculate` accepts `targetOhms`, `enabledValues`, `maxResistors`, and `maxErrorPercent`. It validates the request and returns the most accurate qualifying circuit, then up to two alternatives favoring fewest resistors and error. Options use different sets of resistor values; order and quantities alone do not create a new option. Fewer useful alternatives means fewer results. Repeated use of each enabled value within a circuit is still allowed. Results include structured series/parallel connections, equivalent resistance, resistor count, and percentage error. All search passes share a limit of 2,500,000 attempted assignments and 2 seconds; an incomplete search returns 503 instead of an empty result. See [topology coverage and limits](docs/topology-coverage.md).

The catalog now has 16 approved values, including **1 Ω, 220 kΩ, 470 kΩ, and
2.2 MΩ**, added December 10. All are enabled by default. The four-resistor cap,
5% default error allowance, and supported 0.2 Ω–10 MΩ target range apply. Server
catalog definitions are in `lib/catalog.js`; the browser's displayed values are
checked against the approved list by the UI tests.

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

An alternative is excluded if it contains all the parts of an already selected
circuit, adds more resistors, and is no more accurate. The search continues to
find useful options, including simpler circuits with slightly more error within
your allowance. For example, a 687-ohm request can show the closest three-part
network and a two-part 470 + 220 = 690-ohm series alternative (about 0.437% error).

## Deployment

Public Vercel URL: https://resistor-calculator-nu.vercel.app

On December 17, 2026, a fresh direct HTTPS run passed all 14 calculation API
checks; the public page, three front-end assets and `GET /api/hello` returned
200. All 35 local automated tests also passed using VS Code's bundled Node and
existing dependencies. These are separate from manual browser evidence.
Shawn's December 17 phone/laptop checks are recorded as user-reported passes;
screenshots and device details were not supplied. Response headers do not
identify the deployed source SHA. See [TESTING.md](TESTING.md) for dated
evidence and limitations, and the [API handoff](docs/api.md) for the contract.
