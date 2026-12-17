Repository: https://github.com/as5433-web/Resistor-Calculator

Deployed application: https://resistor-calculator-nu.vercel.app/

Demo video: https://drive.google.com/file/d/1G9nfOX2q_c0fNp-o7hRlHnWCTSDgb5BI/view?usp=sharing

# Resistor Calculator Final Project Report

Andrew Soleiman  
SDET 101  
Group member: Shawn Leyson  
Draft prepared December 17, 2026

> Working draft for Andrew to revise in his own words before submission.
> Andrew confirmed the contribution areas below. Actual phone and laptop
> screenshots must be inserted in the marked locations.

## Application and intended users

The Resistor Calculator helps someone build a resistance close to a desired
value using resistor values they already have available. A student may need a
resistance that is not supplied as one component in a lab kit. Instead of trying
combinations manually, the student can enter the target, enable the available
values, and receive up to three suggested circuits with diagrams and statistics.

The main intended users are electronics lab students. Hobbyists, audio engineers,
and signal and systems engineers may also find the calculator useful. The goal
is to make a suggested circuit understandable: each result includes its wiring,
component values, equivalent resistance, percentage error, component count, and
a compact equation. These are nominal mathematical calculations; the application
does not evaluate resistor power ratings or manufacturing tolerance.

The current application supports a fixed catalog of 16 resistor values, from
1 Ω through 2.2 MΩ. Users can select a target from 0.2 Ω through 10 MΩ, a maximum
of one through four resistors per circuit, and an error allowance from 0% to 25%.
The initial settings enable every catalog value, allow four resistors, and use
5% error. Each enabled value may be reused without quantity restrictions.

## Software and application structure

The front end uses HTML, CSS, and plain JavaScript. `public/index.html` defines
the form and results area, `public/styles.css` controls the responsive layout,
and `public/app.js` manages selections, validation, requests, equations, and
result navigation. `public/diagram.js` generates SVG circuit diagrams from the
structured result data. The desktop layout places controls beside results;
the phone layout stacks them vertically.

The server uses Node.js and Express, with `server.js` as its entry point.
Express serves files from `public/` and handles the calculation route. Calculation
code is kept in `lib/`: `catalog.js` contains approved values, `circuits.js`
contains circuit/graph logic, and `search.js` searches and ranks candidates.
Express provides the route-based request/response structure used here
([Express documentation](https://expressjs.com/en/5x/api/)).

The project uses VS Code, GitHub, Codex, and Vercel. GitHub holds the code and
task branches; Vercel serves the public application. `server.js` exports the
Express application for deployment, following the documented Express deployment
pattern ([Vercel documentation](https://vercel.com/docs/frameworks/backend/express)).
The calculator does not require accounts, a database, or an external calculation
API. `.env` and `node_modules/` are excluded from version control.

## One browser to server and back request

A recorded production request in the demo provides a concrete example. At about
1:25, the browser's Network panel shows a JSON payload with `targetOhms: 654`,
`maxResistors: 4`, `maxErrorPercent: 5`, and an `enabledValues` array. At about
1:21, the calculate request shows HTTP 200. The deployed URL is visible in the
address bar. These observations are indexed in [the demo review](demo-review.md).

The request begins when the user submits the form in `public/index.html`.
The submit handler in `public/app.js` prevents a normal page submission,
converts the entered target/unit to ohms, reads the selected catalog values
and limits, clears earlier results, and displays a loading message. It then
sends a JSON `POST` to `/api/calculate` using `fetch`. JSON request construction,
response parsing, and checking HTTP success follow the browser Fetch API
([MDN documentation](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)).

In `server.js`, the route checks the content type and parses JSON with an
explicit 4 KiB limit. It validates the target, allowed resistor values, maximum
count, and error allowance independently of browser validation. For a valid
request, it calls `searchCircuits` in `lib/search.js`. The search uses only the
enabled catalog values, evaluates eligible networks, and selects qualifying
results without exceeding the requested component count.

The route returns JSON containing `results`, a readable `message`, and search
metadata. Each result contains the structured `circuit`,
`equivalentResistanceOhms`, `resistorCount`, and `errorPercent`.
`public/app.js` parses that response and creates the result presentation;
`public/diagram.js` draws the SVG using the same circuit structure. The equation
is also derived from that structure, so the wiring and expression use the same
component data. The browser ignores outdated responses when inputs change.

A separate recorded API fixture makes the arithmetic easy to verify:
`targetOhms: 1500`, `enabledValues: [1000]`, `maxResistors: 3`, and
`maxErrorPercent: 0`. Production returned a 1 kΩ resistor in series with two
parallel 1 kΩ resistors. The parallel pair is 500 Ω, so the total is 1,500 Ω,
with three components and 0% error. This exact response is preserved in
[the production evidence](final-readiness-http-20261217.json).

## Advanced features

### Statistics

Statistics displays equivalent resistance, absolute percentage error, and
resistor count for each circuit. Series resistance is the sum of its components.
For parallel branches, the reciprocal of the equivalent resistance is the sum
of the reciprocal branch resistances. Mixed circuits apply those operations
to their nested groups. Percentage error is calculated as
`100 × abs(actual − target) / target`.

The server retains unrounded values for qualification and ranking; the browser
formats them for display. For example, the demo's 654-Ω request with a maximum
of two resistors shows two 330-Ω resistors in series: 660 Ω and about 0.917%
error. The selected 6% allowance admits that circuit. This makes the tradeoff
between accuracy and component count visible. Instructor approval of Statistics
is recorded as user-reported approval.

### Search and Filter

Search and Filter lets the user enable permitted component values, choose the
maximum resistor count, and adjust acceptable error. Select all, Clear all,
selection counts, and Reset defaults support repeated calculations. The server
enforces the filters, including when a caller bypasses the page and sends JSON
directly.

The first result is the most accurate qualifying circuit, with ties resolved by
fewer components and canonical identifier. Alternatives favor fewer components,
then lower error and identifier. Each result uses a different set of resistor
values; reordered copies do not fill extra slots. A worse circuit that simply
adds parts to an already selected circuit is excluded. If fewer useful options
qualify, the application returns fewer than three.

## Testing failures and fixes

The project records tests in [TESTING.md](../TESTING.md), separating local
automated checks, direct deployed HTTP checks, and manual browser observations.
The December 17 local rerun passed 35 of 35 tests using VS Code's bundled Node
with existing dependencies. The tests use Node's test runner
([Node documentation](https://nodejs.org/api/test.html)). They cover calculation
fixtures, independent graph/nodal verification, validation, search bounds, SVG
connectivity, and browser-handler behavior. This run does not establish a clean
`npm ci` installation or full browser rendering.

The December 17 production rerun passed all 14 API checks. The public page,
three front-end assets, and greeting route also returned HTTP 200. One full-catalog
request took about 266 ms of server search time, which is a single observation
and not a general performance guarantee. The table below gives examples from
the actual records; manual checks retain their recorded build/date limitations.

| Item and evidence | Expected result | Recorded actual result |
| --- | --- | --- |
| Single exact API fixture, FR02 | 1 kΩ target, only 1 kΩ, max 1, 0%: one exact component | PASS, HTTP 200, 1,000 Ω and 0% |
| Series fixture, PROD-S1 | 2,000 Ω, only 1 kΩ, max 2, 0%: two series parts | PASS in supplied production screenshot, 2,000 Ω and 0% |
| Parallel fixture, PROD-P1 | 500 Ω, only 1 kΩ, max 2, 0%: two parallel parts | PASS in supplied production screenshot, 500 Ω and 0% |
| Mixed API fixture, FR02 | 1,500 Ω, only 1 kΩ, max 3, 0%: exact mixed network | PASS, HTTP 200, 1,500 Ω, count 3, 0% |
| No-match API fixture, FR02 | 123 Ω, only 1 kΩ, max 1, 0%: no invented result | PASS, HTTP 200 and empty results |
| Negative target, FR02 | Invalid target receives controlled validation | PASS, HTTP 400 INVALID_TARGET |
| Count above four, FR02 | Reject request exceeding hard cap | PASS, HTTP 400 INVALID_RESISTOR_LIMIT |
| Noncatalog value, FR02 | Reject unsupported component value | PASS, HTTP 400 INVALID_CATALOG |
| Duplicate selected values, FR02 | Reject duplicate catalog entries | PASS, HTTP 400 INVALID_CATALOG |
| Empty JSON body, FR02 | Controlled invalid-input response | PASS after fix, HTTP 400 INVALID_INPUT |
| Malformed JSON, FR02 | Controlled JSON parsing error | PASS, HTTP 400 MALFORMED_JSON |
| Oversized JSON, FR02 | Enforce 4 KiB body limit | PASS, HTTP 413 REQUEST_TOO_LARGE |
| Unsupported content type, FR02 | Require JSON requests | PASS, HTTP 415 UNSUPPORTED_MEDIA_TYPE |

One production failure involved an empty JSON request. The first run passed
13/14 checks because an empty body received HTTP 415 rather than the expected
400. Express's `req.is()` also considers whether a request has body framing,
so it did not reliably distinguish an empty JSON request from an unsupported
content type. A focused regression reproduced the behavior without framing
headers. The route was changed to check the declared Content-Type directly,
then let input validation reject the empty body. The regression and all 35
local tests passed, followed by the complete 14/14 production rerun.

Another failure was visual: a four-parallel-resistor result reported the correct
250 Ω but overlapping symbols made the schematic incomplete. The diagram
layout was corrected and retested on a new preview. TESTING.md retains the
original D15 failure and D15-R1 passing screenshot evidence. This showed why
correct arithmetic alone was not enough to accept the application.

## Use of Codex

Codex assisted with implementation, verification, and documentation. Its output
needed to be checked against the assignment, actual source code, independent
calculations, and deployed behavior. The following are real prompts preserved
in [the Codex log](codex-log.md); they are project evidence rather than a claim
that every action was performed manually by one member.

| Recorded prompt | Useful outcome |
| --- | --- |
| “look at the build plan, and lets get started on my piece” | Checked the foundation/deployment requirements and established an evidence register before further implementation. |
| “the site works for mobile.  whats next?” | Led into backend verification, independent topology comparisons, nodal checks, and API/coverage tests. |
| “the video was recorded, is there anything else that needs to be done before we write the final project report?” | Produced a delivery audit, exposed stale documentation, and led to fresh local and production checks after follow-up authorization. |

A significant Codex-assisted implementation error was incomplete circuit
coverage. An early sorted-expression generator produced only 17 networks for
one permitted resistor value through four components. Independent graph
enumeration found that 18 were required. The generator was replaced with
graph templates and symmetry-based deduplication. Tests now compare the
generated topologies with an independent enumeration and verify resistance
against an independent nodal solver. The fix addressed missing layouts rather
than merely changing an expected test count.

## My contributions

I led the calculation engine, API and server validation, Statistics, and backend
testing. The engine work involved the approved catalog and network search in
`lib/`, equivalent-resistance calculations, result ranking, and practical search
limits. The API work in `server.js` connected those calculations to the browser
and enforced the target, catalog, count, error, content-type, and body-size
requirements on the server.

For Statistics, I led the definition and verification of equivalent resistance
and percentage error. Backend testing included checking calculation fixtures,
topology coverage, repeated values, component limits, validation, and controlled
failure responses. Codex assisted with implementation and checks; the evidence
above distinguishes automated execution from manual deployed observations.
Leading these areas does not mean that I manually wrote every line or personally
executed every test recorded by the team.

I also directed corrections by testing the deployed calculator and comparing
its results with useful real circuits. I identified repeated alternatives that
only reordered the same resistor values, and alternatives that added components
without improving accuracy. When the revised selection omitted the valid
470 Ω + 220 Ω option for a 687 Ω target, I pointed out the missing simpler
solution. Those observations guided the accuracy-first best match and simpler,
distinct alternatives used in the final selection policy.

I requested the additional 1 Ω, 220 kΩ, 470 kΩ and 2.2 MΩ catalog values and the
compact series/parallel equations beneath the schematics. I also reported
schematic defects, including the incomplete four-parallel-resistor drawing and
the misplaced junction marker, for correction and retesting. These were
acceptance and technical-review contributions; Shawn remained responsible for
the interface and diagram work under our agreed split.

My manual production checks included exact series, parallel and mixed circuits,
their displayed statistics and equations, and the no-match result when the
component limit excluded the mixed solution. I supplied screenshots and traced
a successful request through the Network panel's payload and response. I
coordinated deployment and the reviewed integration into main after a manual
production promotion was replaced by an older main-branch build. Codex executed
the automated API checks, reproduced the empty-body failure, implemented its
correction and reran the suite; those automated results are recorded separately
from the browser checks I performed.

For the group demo, I covered the introduction, intended users, software, and
visuals. My backend and Statistics responsibilities complemented the interface,
filter presentation, and diagram work assigned to Shawn. Before submission, I
will revise this draft in my own words and ensure that its examples accurately
describe the work I can explain.

## Phone and laptop evidence

The selected application screenshots should show circuit schematics, rather
than only the form or an empty results panel.

**Figure 1 — Laptop mixed circuit:** use Andrew's supplied production screenshot
with only 1 kΩ enabled, target 1,500 Ω, maximum three resistors and 0% error.
It shows the parallel pair in series with the third resistor, the 1,500 Ω
result, count 3, 0% error and equation `(1k//1k) + 1k`. An alternative is the
demo's 4:00 desktop mixed-result still, labeled explicitly as a video still.

**Figure 2 — Phone-size mixed circuit:** use Andrew's supplied production
screenshot with DevTools at 400×704 and the 1,500 Ω mixed schematic visible,
including its statistics and equation `1k + (1k//1k)`. Caption this as Chrome
phone-size emulation, not a physical-phone photograph. The diagram has a
horizontal scroll region; retain that context rather than implying every
terminal fits simultaneously. Do not substitute the demo's 1:20 form-only
frame for this results screenshot.

**Figure 3 — Request and response beside the schematic:** use the supplied
production captures with the 1,500 Ω mixed result on the left and the Payload
and Response tabs on the right. The payload has `enabledValues: [1000]`,
`maxResistors: 3` and `maxErrorPercent: 0`; the response shows resistance 1500,
count 3, error 0 and the structured series/parallel circuit. These captures
connect the visible schematic to the actual request and returned data.

The test register records Shawn's December 17 phone and laptop checks as
user-reported passes. The screenshots above still need to be added to this
draft; no new device-specific results are claimed here.

## Limitations and future work

The four-resistor cap and fixed 16-value catalog keep the search practical.
Each request is limited to 2.5 million attempted assignments and two seconds
across its search passes. If a search is interrupted, the server returns a
controlled 503 error instead of claiming there is no solution. Complete
topology coverage has been independently checked through four resistors;
increasing the cap would require new topology and performance verification.

The application assumes unlimited quantities of each enabled value and models
ideal resistances. It does not calculate power dissipation, manufacturing
tolerances, purchase prices, capacitance, or inductance. Future improvements
could add inventory quantities, tolerance/power information, or other component
types, but those would require new validation and, for capacitors and inductors,
their own combination equations. Additional scope should follow the verified
resistor application rather than weaken its bounded search or correctness.

The remaining evidence limitations include clean-install/start verification,
some final manual acceptance cases, and the missing screenshots in this draft.
The report should retain those distinctions unless new checks are actually
performed and recorded before submission.

## References

- Project source and evidence: [GitHub repository](https://github.com/as5433-web/Resistor-Calculator),
  [test register](../TESTING.md), [API contract](api.md),
  [topology verification](topology-coverage.md), and [Codex log](codex-log.md).
- Express. [Express 5 API reference](https://expressjs.com/en/5x/api/).
- MDN Web Docs. [Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch).
- Node.js. [Test runner documentation](https://nodejs.org/api/test.html).
- Vercel. [Deploy an Express app on Vercel](https://vercel.com/docs/frameworks/backend/express).
- Project proposal and supplied semester assignment, as recorded in AGENTS.md
  and BUILD_PLAN.md. Confirm the original assignment's formatting/submission
  requirements in Canvas before finalizing.
