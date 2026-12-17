# Verification register

## Foundation task — December 3, 2026

Lead: Andrew Soleiman. Scope: shared Phases 0–2 checks and evidence setup before
Andrew's calculation engine/API work. Changed files: README, this register, and
`docs/codex-log.md`; no calculator behavior changed. Shawn reviews shared evidence
and the browser request path. Acceptance: record observed checks accurately,
identify access gaps, and retain manual deployed gates before core implementation.

Public repository: https://github.com/as5433-web/Resistor-Calculator

Deployment checked: https://resistor-calculator-nu.vercel.app

Source inspected: `50a11b2` (ownership-plan branch); `origin/main` was `f48fa42`.
The deployed commit is unknown; matching response content does not establish it.
All observations below were made December 3, 2026. HTTP probes used PowerShell
`Invoke-WebRequest -UseBasicParsing`; these are not manual browser tests.

## Executed foundation checks

| ID | Item / environment | Steps | Expected | Actual / evidence |
| --- | --- | --- | --- | --- |
| F01 | Working tree / local | Run `git status --short --branch` before edits. | Identify branch and unrelated edits. | PASS: clean `docs/two-person-work-split` at `50a11b2`; no unrelated edits. |
| F02 | Remote / GitHub | Fetch origin and inspect branches and remote refs. | Identify current main and planning prerequisite. | PASS: main `f48fa42`; ownership branch `50a11b2`, one commit ahead. Task branch `andrew/foundation-evidence` preserves that unmerged prerequisite for review. |
| F03 | Secret/dependency exclusions / local | Run `git check-ignore .env node_modules/`; inspect tracked files. | Both paths ignored and neither tracked. | PASS: both paths reported ignored; neither appears in `git ls-files`. |
| F04 | Runtime prerequisites / local | Resolve `node` and `npm`; inspect standard install locations. | Runtime and package manager available for clean install/start. | BLOCKED: neither resolves in this shell; standard Node installation not found. Existing node_modules is not clean-install evidence. |
| F05 | Existing page / localhost:3000 | GET `/`; inspect returned heading and fetch call. | 200, correct heading, greeting route caller. | PASS: 200; HTML contains `Resistor Calculator Website` and `fetch('/api/hello')`. An already-running server served this request; the agent did not start it. |
| F06 | Existing route / localhost:3000 | GET `/api/hello`. | 200 with expected JSON. | PASS: 200; `{"message":"Hello from the server"}`. |
| F07 | Repository visibility / public GitHub API | Read `/repos/as5433-web/Resistor-Calculator` without authentication. | Public repository and documented default branch. | PASS: `private: false`, `default_branch: main`; homepage points to the Vercel URL above. This does not verify collaborator access. |
| F08 | Public page / HTTPS | GET deployment `/`. | 200 with starter HTML. | PASS: 200; heading, viewport meta tag, status element, and greeting fetch call present in returned HTML. Rendering and JavaScript execution unverified. |
| F09 | Public Express route / HTTPS | GET deployment `/api/hello`. | 200 with expected JSON. | PASS: 200; `{"message":"Hello from the server"}`. This is a direct route probe, not an observed browser request. |

## User-confirmed access — December 3, 2026

Andrew confirmed: "i own it, confirm. shawn has accepted" in response to the
Vercel ownership and GitHub invitation questions. These are user-reported access
confirmations, not observations of account settings by the agent.

| ID | Item | Confirmed status | Remaining verification |
| --- | --- | --- | --- |
| F15 | Collaborator access / GitHub | Shawn accepted the repository collaborator invitation, confirmed by Andrew. | Exact permission role and a collaborator operation were not independently inspected. |
| F16 | Hosting ownership / Vercel | Andrew owns the project and is the deployment operator, confirmed by Andrew. | Free setup, connected repository, and production branch settings remain unverified. |

## Pending foundation gates

These gates are pending or partial as labeled. Record actual results, date, deployed URL/commit, tester,
and screenshot or Network evidence when performed. Do not count F01–F09 toward
the assignment's minimum of 12 manually executed deployed cases.

| ID | Item | Steps | Expected | Actual |
| --- | --- | --- | --- | --- |
| F10 | Clean local installation/start | Make Node/npm available; install from package-lock with `npm ci`; run `npm start` using a free port 3000; open the page. | Installation succeeds and the documented starter runs. | PENDING; do not stop an existing server without coordinating. |
| F11 | Laptop page / deployed | Open public URL on laptop; inspect page; refresh directly. | Readable page, successful refresh, greeting appears. | PENDING; browser automation reported no available browser. |
| F12 | Phone page / deployed | Open public URL on phone and use the calculator. | Usable calculator form and results at phone size. | USER-REPORTED PASS: Andrew confirmed "the site works for mobile". Exact viewport, screenshot, and detailed refresh/overflow observations not supplied. Applies to the earlier deployed build, not the new engine branch. |
| F13 | Browser → Express → browser / deployed | Enter 1500 ohms, submit Find circuits, inspect `POST /api/calculate` status/body and visible results. | 200, valid circuit JSON, corresponding results visibly rendered. | User-confirmed functional flow: supplied search JSON followed by confirmation that three result cards are visible. Exact HTTP status and deployed commit remain unrecorded. Current interface no longer calls `/api/hello`. |
| F14 | Connection failure / deployed | Block `/api/calculate` in browser developer tools, submit valid inputs; then unblock and resubmit. | Helpful failure message; results recover after unblocking. | PENDING. |
| F17 | Automatic redeploy / Vercel | Observe a subsequent approved push to the configured deployment branch; match deployment commit and recheck page/route. | GitHub push triggers a successful deployment of that commit. | PENDING; pushing this task branch does not prove production redeployment. |

Phases 1–2 remain open until the remaining manual deployed observations are
recorded. The earlier foundation observations describe the starter version.
Remote main now includes the filter interface (`98dc2ec`) and connected search
(`a0ac6d6`); these were integrated without attributing their authorship to a member.
Their presence does not retroactively complete the earlier verification gates.
Confirm the API/circuit contract handoff and remaining core acceptance evidence
before treating the stage as complete.

## User-supplied calculation response — December 3, 2026

Following instructions to enter 1500 ohms and submit the deployed form, Andrew
pasted a response containing three results and `3 qualifying circuits found.`
Andrew subsequently confirmed: "yes, i see three result cards". This supplies
user-reported evidence of the browser display step. The complete request payload,
HTTP status, and deployed commit were not supplied. Do not infer these from the
response body or visible card count alone.

| ID | Item | Steps / evidence | Expected | Actual |
| --- | --- | --- | --- | --- |
| C01 | Mixed-network response and statistics | User submits the 1500-ohm example and supplies returned JSON; independently recalculate the three supplied structures using PowerShell arithmetic. | Correct equivalent resistance and percentage error; at most three results. | PASS for supplied response arithmetic: first `1000 + (1000 parallel 1000)` = 1500 ohms, 0%, three resistors; second `1000 + (1000 parallel 1000 parallel 1000000)` = 1499.7501249375312 ohms, 0.016658337497923035%, four resistors; third `2200 parallel (10 + 4700)` = 1499.5658465991316 ohms, approximately 0.02894356005789026%, three resistors. Three visible result cards subsequently confirmed by the user; exact HTTP status remains unrecorded. |

For C01, the user has now confirmed three visible result cards. Their individual
displayed labels/statistics, schematic wiring, phone layout, and the HTTP status
remain unverified; the arithmetic above checks the supplied response structures.

Reported search metadata: 55,028 candidates and 990 ms. This is one supplied
sample near the implementation's 1,000 ms limit, not proof of reliable worst-case
performance. Independent topology enumeration, numerical boundary tests,
generation-time resource enforcement, and diagram verification remain pending.

## Calculator acceptance register

The planned T01–T26 cases in [BUILD_PLAN.md](BUILD_PLAN.md#6-acceptance-test-plan)
remain pending as complete acceptance cases; C01 supplies limited arithmetic
evidence relevant to mixed networks and statistics. Expand each grouped case into concrete steps, expected and
actual results, date, deployed version/URL, and evidence as the relevant feature
is implemented. Cover every form/input, every retained route with valid and
invalid requests, phone layouts, both advanced features, malformed/empty/oversized
requests, no solution, and topology/performance limits. Record failures and
retests without replacing their original history. At least 12 cases must actually
be executed manually on the deployed application before submission.

## Andrew's engine verification task — December 3, 2026

Branch: `andrew/engine-verification`. Base: the foundation evidence branch with
remote main's `a0ac6d6` integrated. Scope: `lib/`, server testability/response
metadata, backend tests/benchmark, and related documentation. No `public/` files
were authored as part of this task. Remote main's compatible SVG renderer
(`c30331f`) was subsequently integrated. Dependencies: Shawn reviews response/
circuit compatibility; both members verify SVG diagrams. Deployment and review
remain shared tasks.

Local automated checks ran with VS Code's bundled Node 24.22.3, using
`ELECTRON_RUN_AS_NODE=1` and the installed `Code.exe`, with the checked-out
dependencies already present. Command arguments: `--test test/search.test.js
test/api.test.js`. This does not verify `npm ci`, a standalone Node installation,
or the deployed branch. Standard commands for an installed Node/npm environment
are `npm test` and `npm run benchmark`.

| ID | Executed local check | Expected | Actual |
| --- | --- | --- | --- |
| L01 | Single, series, parallel, mixed, four-resistor and repeated-value fixtures | Correct resistance within count limit | PASS |
| L02 | Independently enumerate valid multigraphs through four edges and compare runtime topology sets | Exact set equality | PASS: counts 1, 2, 4, 11; 18 total |
| L03 | Compare valued graph counts with independent enumeration using 100/220 ohms | No missing/duplicated component-valued graphs | PASS for each maximum 1–4 |
| L04 | Every two-value assignment to runtime templates vs independent nodal solver | Equivalent resistance agrees | PASS |
| L05 | Exhaustive independent best-match comparisons for six targets | Best error and result count agree; distinct result graphs | PASS |
| L06 | Zero tolerance, boundary roundoff, and meaningful off-boundary error | Only numerical roundoff allowed | PASS |
| L07 | No match, full catalog, reversed selection order, result statistics/components | Deterministic, at most three qualifying results; nodal agreement | PASS |
| L08 | Inject assignment/time budget exhaustion and unsupported count | Controlled SEARCH_LIMIT or validation exception | PASS |
| L09 | HTTP page, greeting, wrong-method requests, calculation and no match | 200/404 as appropriate; truthful results | PASS using an ephemeral local listener; exported Express handler also checked |
| L10 | Empty/malformed/primitive/oversized JSON and unsupported content type | Consistent 400/413/415 JSON errors without stack traces | PASS |
| L11 | Every API field: missing, wrong types, catalog, ranges, duplicate values; valid bounds/counts | Reject invalid; accept supported boundaries/counts | PASS |
| L12 | Controlled search interruption and unexpected exception | 503 SEARCH_LIMIT, 500 generic error; no false empty success | PASS; local dependency injection only, no public debug route |

Regression found: the earlier sorted-expression generator checked 17 networks
with one allowed value through four resistors, whereas independent graph
enumeration finds 18. The corrected template/graph-automorphism generator checks
18. It preserves graph-distinct series layouts and deduplicates only graph
isomorphisms with interchangeable terminals. Prior numeric examples still pass.

Benchmark: template initialization 2.55 ms; full 12-value/four-resistor searches
for targets 1500, 123, 0.1, 10,000,000, and 1500 ohms completed in approximately
9.5–15.7 ms locally. Each attempted 235,308 assignments and evaluated 94,486 unique
graphs. The two extreme targets correctly returned no match. Earlier engine
measurements in this local session were 107–144 ms. These are not deployed
performance or concurrency results. The user's earlier 990 ms response describes
the earlier build only.

Pending as of December 3 for this branch: Shawn's review, deployed smoke/latency
checks, visible statistics/diagram connectivity, and phone/laptop regression checks.
See the December 10 evidence below for subsequent progress. The required
manual deployed acceptance matrix is still incomplete; L01–L12 do not substitute
for its minimum 12 executed cases.

## Preview evidence — December 10, 2026

Tester: Andrew, with screenshots supplied in this conversation. Preview URL:
https://resistor-calculator-mlj6af76k-lj-and-sl.vercel.app

The supplied Vercel Deployment Details screenshot identifies branch
`andrew/engine-verification`, source commit `e438903`, Environment Preview, and
Status Ready. This ties the observed preview to the engine revision. These are
screenshots supplied by the user, not browser sessions operated by the agent.

| ID | Item | Steps / supplied evidence | Expected | Actual |
| --- | --- | --- | --- | --- |
| D01 | Preview build and deployment | Open PR checks and Vercel deployment details. | Successful deployment of the intended branch/commit. | PASS: screenshot shows Ready, Preview, source `e438903`; Andrew reports all checks correct. Build Logs also show one warning; its contents were not supplied, so no warning-free claim is made. |
| D02 | Default calculator flow / desktop preview | Enter 1500 ohms with all 12 values, maximum 4 resistors and 5% error; submit Find circuits. | Up to three qualifying cards and schematics; exact mixed best match at 1500 ohms using three 1 kohm resistors. | PASS for the visible default flow: user reports site works as intended; screenshot shows the default inputs, three result cards, and the first schematic has one 1 kohm resistor in series with two parallel 1 kohm resistors (1500 ohms). Third schematic is partly below the screenshot; complete verification of all diagrams/statistics remains pending. |
| D03 | Controlled mixed fixture / preview | Clear all values; enable only 1 kohm; target 1500 ohms; maximum 3 resistors; 0% error; submit. | Exact mixed circuit; 1500 ohms, 0% error, three resistors; no extra off-target results. | Initially pending on e438903; subsequently PASS on fixed preview 87fb82a, documented as D03-R1 below. |
| D04 | Restricted catalog, exact mixed match, fewer components than maximum / preview | Enable only 1 kohm; target 1500 ohms; maximum 4 resistors; 0% error; submit. | Exactly matching results only; diagram uses permitted values and no more than four components. | PASS: December 10 screenshot shows 1 of 12 values selected (1 kohm), target 1500 ohms, maximum 4, error 0%, and one qualifying card showing 1500 ohms, 0.000% error, three resistors. Diagram shows one 1 kohm resistor in series with two parallel 1 kohm resistors, with connected A/B terminals. This verifies a three-resistor result is eligible when the maximum is four; D03's maximum-three configuration remains unexecuted. |
| D05 | Exact series fixture / preview | Keep only 1 kohm enabled, target 2000 ohms, maximum 2 resistors, 0% error; submit. | One exact two-resistor series result, 2000 ohms, 0% error. | PASS: user reports all three requested checks passed; first supplied screenshot shows these inputs, one qualifying result, 2000 ohms, 0.000% error, two resistors, and two labeled 1 kohm resistors connected in series between A and B. |
| D06 | Exact parallel fixture / preview | Keep only 1 kohm enabled, target 500 ohms, maximum 2 resistors, 0% error; submit. | One exact two-resistor parallel result, 500 ohms, 0% error. | PASS: second screenshot shows these inputs, one qualifying result, 500 ohms, 0.000% error, two resistors, and two labeled 1 kohm resistors in parallel between A and B. |
| D07 | No solution / preview | Keep only 1 kohm enabled, target 123 ohms, maximum 1 resistor, 0% error; submit. | Clear no-match message with no result cards; no invented or stale result. | PASS: third screenshot shows these inputs and "No circuits matched these limits. Try enabling more values or adjusting the limits." No result cards are visible. HTTP status/body not supplied for this case. |
| D08 | Single resistor and kOhm unit / preview | Enter target 1 with kOhm unit, only 1 kohm enabled, maximum 1, error 0%; submit. | One 1000-ohm result, 0% error, one resistor. | PASS: supplied screenshot shows those settings, 1000 ohms, 0.000% error, count 1, and a single labeled 1 kohm resistor between A/B. Request payload was not supplied. |
| D09 | Empty target / preview browser validation | Clear target with other settings valid; submit. | Target-range validation; no result cards. | USER-REPORTED PASS: Andrew states all four requested validation checks passed. No blank-target screenshot supplied; the extra target-error screenshot contains a numeric target and is not treated as evidence of an empty field. |
| D10 | Negative target / preview browser validation | Enter -1 (screenshot uses kOhm unit), only 1 kohm enabled, maximum 1, error 0%; submit. | Target-range validation; no result cards. | PASS: screenshot shows -1 kOhm and "Enter a target from 0.1 ohms through 10 megohms" validation; results absent. |
| D11 | Empty catalog / preview browser validation | Restore target 1 kOhm; Clear all; submit. | Helpful selection validation; no result cards. | PASS: screenshot shows 0 of 12 values selected, inline "Select at least one resistor value", matching result-area validation, and visible focus on the first checkbox. |
| D12 | Error above supported range / preview browser validation | Restore target 1 kOhm and only 1 kohm selected; set error to 26%; submit. | Reject out-of-range error allowance; no result cards. | PASS: screenshot shows 26% and validation requiring 1–4 resistors / 0–25% error; results absent. |

D02 and D04–D12 supply ten manual deployed-preview cases (D09 user-reported).
The 14 browser-script API cases below supplement those manual form checks;
they are recorded separately rather than labeled as manual UI interactions.
Still pending: D03's specific maximum-three UI configuration, other acceptance
matrix cases and failure states, this revision's complete phone flow, and Shawn's
PR review. The original production URL has not been
verified against this engine revision; a successful preview does not establish
a production merge or production deployment.

Direct API browser checks can be run with `scripts/check-preview-api.js` in the
preview page's DevTools Console. They bypass form validation and log expected /
actual status, error code, and search timing. The deployed run is recorded below;
the script itself is not execution evidence.
Its 14 requests were dry-run against an ephemeral local server on December 10;
all passed after correcting the empty-body check to accept either documented
invalid-input path (the JSON parser can normalize an empty body to an empty
object, producing INVALID_TARGET rather than INVALID_INPUT). This is local
utility verification only, not a deployed run.

## Deployed API checks — December 10, 2026

Andrew ran `scripts/check-preview-api.js` in the same immutable preview's browser
Console and supplied a screenshot showing the tested origin, rows 0–13 all
`passed: true`, expected/actual statuses, and `14/14 checks passed.` Source build:
`e438903`; preview URL is listed above. These are script-assisted API requests
manually initiated by the user, not further manual form interactions. Each row
below has now actually executed against the deployment.

Common valid JSON: targetOhms 1000, enabledValues [1000], maxResistors 1,
maxErrorPercent 0. All use POST /api/calculate with application/json unless
otherwise stated. Steps: run the console script, inspect the named row and its
pass/status outcome. Each invalid case changes only the item listed.

| ID | Item / request change | Expected | Actual |
| --- | --- | --- | --- |
| A01 | Single exact: common valid JSON | 200; one result, 1000 ohms, count 1, 0% error | PASS: actual 200 and result assertions passed |
| A02 | Mixed: target 1500, maximum 3 | 200; one result, 1500 ohms, count 3, 0% error | PASS: actual 200 and result assertions passed; D03's UI configuration remains separate |
| A03 | Full catalog: target 1500, all 12 values, maximum 4, error 5% | 200; three results, exact 1500-ohm best result, 235308 assignments | PASS: actual 200 and result/assignment assertions passed |
| A04 | No solution: target 123 | 200 with empty results | PASS: actual 200 and empty-array assertion passed |
| A05 | Negative target: -1 | 400 INVALID_TARGET | PASS: actual 400 and error-code assertion passed |
| A06 | Count above cap: 5 | 400 INVALID_RESISTOR_LIMIT | PASS: actual 400 and error-code assertion passed |
| A07 | Noncatalog value: [999] | 400 INVALID_CATALOG | PASS: actual 400 and error-code assertion passed |
| A08 | Duplicate catalog values: [1000,1000] | 400 INVALID_CATALOG | PASS: actual 400 and error-code assertion passed |
| A09 | Error above range: 26 | 400 INVALID_ERROR_LIMIT | PASS: actual 400 and error-code assertion passed |
| A10 | Missing fields: {} | 400 INVALID_TARGET | PASS: actual 400 and error-code assertion passed |
| A11 | Empty body | 400 INVALID_INPUT or INVALID_TARGET, according to parser normalization | PASS: actual 400 and accepted error-code assertion passed; screenshot truncates the exact code |
| A12 | Malformed JSON: { | 400 MALFORMED_JSON | PASS: actual 400 and error-code assertion passed |
| A13 | Oversized JSON: padding of 4200 x characters | 413 REQUEST_TOO_LARGE | PASS: actual 413 and error-code assertion passed |
| A14 | Common valid JSON with text/plain | 415 UNSUPPORTED_MEDIA_TYPE | PASS: actual 415 and error-code assertion passed |

Performance sample from A03: server search approximately 163.5 ms, request about
232 ms. The first single-result request took about 445 ms end to end; its server
search was under 1 ms. Do not attribute the difference to cold start without
further evidence. This full-catalog sample is below the 1000 ms search limit;
it does not prove worst-case/concurrent performance. The expected 400/413/415
responses produce red browser Console entries; they are successful rejection
tests, not unexpected failures.

The screenshot also shows Chrome responsive emulation at 400 by 704 pixels with
stacked target/count/error fields. This supports the visible upper form only;
catalog, results, diagram scrolling, and a complete phone interaction are not
shown. Final production/phone verification and Shawn's review remain pending.

## Approximation checks and four-resistor drawing defect — December 10, 2026

Tester: Andrew, same immutable preview `e438903` and URL above. Screenshots
supplied in this conversation. A failure is retained below; local repair is not
recorded as a deployed retest pass.

| ID | Item | Steps | Expected | Actual |
| --- | --- | --- | --- | --- |
| D13 | Nonzero approximation statistic | Only 1 kohm enabled; target 950 ohms; maximum 1; error 6%; submit. | One 1000-ohm resistor, 100 * 50 / 950 = 5.2631578947...% error, displayed about 5.263%. | PASS: screenshot shows 1000 ohms, 5.263%, count 1, and one 1 kohm resistor. |
| D14 | Error allowance rejects the same approximation | Keep target 950 ohms, only 1 kohm, maximum 1; reduce error to 5%; submit. | No match because 5.263...% exceeds 5%. | PASS: screenshot shows the requested inputs and clear no-match message, with no result cards. |
| D15 | Four-resistor exact parallel schematic | Only 1 kohm enabled; target 250 ohms; maximum 4; error 0%; submit. | Four distinct 1 kohm resistors connected in parallel, 250 ohms, 0% error, count 4. | FAIL on e438903: screenshot shows a 250-ohm/count-four result but an incomplete diagram with overlapping symbols. User identified the incorrect layout. Keep this failure until a new-build retest is observed. |

Diagnosis: search returns nested parallel groups. `public/diagram.js` advanced
each child center by the previous child's full height rather than positioning
the next child using both branch heights. Nested branches therefore overlap or
extend beyond the SVG. This is a drawing defect; independent nodal analysis of
the returned four 1-kohm components gives 250 ohms.

Repair on the engine-verification branch: flatten adjacent groups of the same
type for layout while preserving series order; position each parallel child
using its own measured height; connect centered series groups to their allotted
endpoints. Calculation data and API statistics are unchanged. This is a focused
cross-review fix in Shawn's primary area, requested by Andrew's observed failure;
Shawn's review remains pending.

Regression verification: before the repair, all three new diagram tests failed,
including detection of only three distinct symbol positions for four resistors.
After repair, all 15 local tests pass (12 engine/API plus 3 diagram tests).
`test/diagram.test.js` executes the real renderer against a minimal DOM fixture,
checks labels/symbols remain in the viewBox and do not overlap, reconstructs
electrical connections from SVG wires and resistor endpoints, and compares the
component-valued graph with the source circuit across all 18 runtime topologies.
Mixed branch orders and flat groups are also checked. This verifies emitted SVG
geometry/connectivity, not browser pixels, CSS, or phone usability.

### D15 deployed retest — PASS, December 10, 2026

Fix commit: `87fb82a`. Andrew followed the fixed deployment link and supplied a
new screenshot at https://resistor-calculator-a752wrctg-lj-and-sl.vercel.app,
reporting "passed". The fix's GitHub Vercel status was previously observed as
successful, with deployment details at
https://vercel.com/lj-and-sl/resistor-calculator/6EqwWmawjoa934bEC2xPozyu3Ajh.

| ID | Item | Steps | Expected | Actual |
| --- | --- | --- | --- | --- |
| D15-R1 | Four-resistor schematic retest after fix | On the new preview, repeat target 250 ohms, only 1 kohm enabled, maximum 4, error 0%; submit. | Four separate 1 kohm branches between connected A/B rails; 250 ohms, count 4, 0% error. | PASS: supplied screenshot shows all four separate labeled parallel resistors, joined rails and terminals, and the expected result statistics. Original D15 failure above remains part of the history. |

As of the D15 retest, thirteen distinct manual UI cases had passing outcomes (including D09
user-reported and D15 after repair), alongside 14 script-assisted API cases on
the earlier engine preview. Those API cases have not been rerun against the
renderer-fix preview. Still pending: the 1500-ohm mixed-fixture regression and
complete phone flow on the fixed preview, D03's specific maximum-three UI setup,
remaining accessibility/failure/acceptance checks, Shawn's review, and production
verification. The acceptance matrix remains incomplete despite the case count.

### Mixed-circuit and phone regression — December 10, 2026

Same renderer-fix preview: https://resistor-calculator-a752wrctg-lj-and-sl.vercel.app
(fix `87fb82a`). Andrew responded "check, also check for phone test" to the two
requested regression checks, supplying a desktop mixed-circuit screenshot.

| ID | Item | Steps | Expected | Actual |
| --- | --- | --- | --- | --- |
| D03-R1 | Controlled mixed fixture and drawing regression | On fixed preview: 1500 ohms, only 1 kohm enabled, maximum 3, error 0%; submit. | One 1500-ohm result, three resistors, 0% error; one resistor in series with two parallel resistors, connected A/B. | PASS: screenshot shows the restricted inputs, one qualifying result with expected statistics, and the correct labeled three-resistor mixed schematic. |
| D16 | Four-resistor phone regression | Open fixed preview on phone; target 250 ohms, only 1 kohm enabled, maximum 4, error 0%; submit and inspect diagram. | Usable form/results and four readable parallel resistors at 250 ohms with 0% error. | USER-REPORTED PASS: Andrew confirmed the phone test. The attached screenshot is desktop; no phone screenshot, device model, or exact viewport was supplied. |

Current evidence: fourteen distinct desktop UI cases have passing outcomes
(D09 user-reported, D15 after repair), plus the user-reported phone regression,
and fourteen script-assisted API cases on the earlier engine build. The original
failure is preserved. Remaining work includes keyboard/accessibility and network
failure/recovery checks, final regression evidence for the release revision,
Shawn's review, production deployment verification, and shared submission work.
These confirmations do not claim a merge, production release, or full acceptance.

## Layout and circuit viewer update - December 10, 2026

Branch: `shawn/layout-circuit-viewer`. Requested palette: #78726D, #ADA69C,
#D6D3CE, #FF8500, #FF5700. Boxes 01/02 occupy the left column; box 03 is
sticky on the right above 760px, with a stacked layout on smaller screens.
Previous/Next circuit buttons wrap through one visible schematic at a time.

Local automated verification: 18/18 tests PASS using the bundled Node runtime
(`node --test test/search.test.js test/api.test.js test/diagram.test.js test/app.test.js`).
The three new DOM-fixture tests exercise actual app event handlers: forward/back
cycling and wraparound; single/no-match/failure states; clearing on input/reset
and returning to circuit one on recalculation. Existing API, search and SVG
connectivity regressions also pass. These are automated local results, not
manual browser or deployed results. `git diff --check` passes.

Manual verification pending: no connected browser was available to this agent
(the browser inventory was empty). On the new preview, inspect the palette and
left/right layout at laptop size, scroll to confirm the pinned results panel,
cycle three matches with mouse and keyboard, test a single/no-match request,
and check the stacked phone layout and readable schematics. Earlier deployed
passes above apply to earlier revisions and do not verify this visual update.

### Network failure and recovery — December 10, 2026

Tester: Andrew. Same fixed preview (`87fb82a`):
https://resistor-calculator-a752wrctg-lj-and-sl.vercel.app.
Andrew replied "check" and supplied two DevTools screenshots at responsive
400 by 704 pixels, showing both failed and recovered calculation requests.

| ID | Item | Steps | Expected | Actual |
| --- | --- | --- | --- | --- |
| D17 | Offline calculation failure | With the preview loaded and valid inputs, set DevTools Network to Offline and submit Find circuits. | Visible network error; no old result cards presented as current; no fabricated result. | PASS: Offline screenshot shows a failed calculate fetch, "Failed to fetch" in the results area, and no result cards. This is a network failure, not an HTTP error response. |
| D18 | Recovery after reconnecting | Restore No throttling and submit a valid calculation again. | Successful request and visible results without needing to reload the page. | PASS: No throttling screenshot shows a calculate request with HTTP 200 (about 463 ms end to end), "3 qualifying circuits found", and a visible 1000-ohm, 0.000%-error, single-resistor best result. The complete request payload is not visible; do not infer it from the result alone. |

The recovery screenshot also shows result statistics stacked at the responsive
width and a horizontal scrollbar inside the schematic region. This supplements
phone-size evidence; it is not a keyboard/accessibility test or a new full test
of every schematic. Remaining acceptance work includes keyboard/focus/zoom,
other unexecuted matrix cases, final-release regression checks, Shawn's review,
and production verification. The earlier failure history remains intact.

### Keyboard-only calculation — December 10, 2026

Tester: Andrew. Same fixed preview (`87fb82a`) and URL above. Andrew confirmed:
"i was able to calculate this value only using TAB, SPACE, SHIFT-TAB, ENTER,
UP, DOWN", with a screenshot of the resulting calculator state.

| ID | Item | Steps | Expected | Actual |
| --- | --- | --- | --- | --- |
| D19 | Keyboard-only form operation | Use Tab/Shift+Tab to navigate, Space for controls, Up/Down for selections, and Enter to submit, without mouse interaction. Screenshot settings: target 1 kOhm, only 470 ohms enabled, maximum 4, error 25%. | Controls can be operated and a calculation submitted using the keyboard; qualifying results appear. | PASS for keyboard operability based on Andrew's explicit report. Screenshot shows three qualifying results; best is 940 ohms, 6.000% error, count 2, with two labeled 470-ohm resistors in series. |

Independent arithmetic for the visible best result: 470 + 470 = 940 ohms;
100 * abs(940 - 1000) / 1000 = 6%. The two further displayed results are 1175
ohms / 17.500% error / four resistors, consistent with two series 470-ohm
resistors plus two parallel 470-ohm resistors. Their different graph placements
can remain separate under the documented uniqueness rule. This run also supplies
evidence that the UI accepts the 25% error-limit boundary and kOhm units.

The screenshot captures results, not the full navigation sequence or a focused
control. Do not infer complete focus-indicator, screen-reader, zoom, or overall
accessibility acceptance from this test. Keyboard operability and offline/
recovery checks are now evidenced; remaining matrix cases, final release checks,
peer review, production verification, and deliverable evidence remain pending.

## Compact layout follow-up - December 10, 2026

User screenshots of the first layout update show that at normal zoom the form
buttons were below the viewport, while 80% zoom fit more of the controls. This
is observed user feedback, not an agent browser test.

Follow-up: reduce the shell width, header size, panel padding and catalog row
spacing; place target/count/error on one row at desktop widths of at least
1100px; keep calculate/reset in a sticky bottom action bar for shorter windows.
Move Previous/Next and the circuit counter above the result cards in box 03.
Bound SVG height relative to the viewport so tall parallel circuits do not
expand to the full panel width's aspect ratio. Smaller screens retain stacked
fields and panels; page scrolling remains available for zoom/accessibility.

Local regression: all 18 calculation/API/SVG/navigation tests PASS after these
changes; git diff --check PASS. Normal-zoom laptop fitting, sticky controls,
complete four-branch diagram visibility, top navigation and phone visual checks
on the new preview remain PENDING. No connected browser was available for the
agent's visual checks; the supplied screenshots show the earlier revision.


## Handwritten background update - December 10, 2026

User supplied three original circuit-note photos (IMG_4015/4016/4017) and
requested them as the site background with a dark gray wash. Copies are served
from public/images as circuit-notes-1/2/3.jpeg. A decorative, fixed three-column
background displays the photos with a 76% charcoal overlay; phones use the first
photo. Panels remain opaque, with light header/footer text and an opaque action
bar for contrast. These handwritten calculations are decorative user artwork,
not new application requirements or validated calculation examples.

Local verification: all 18 existing tests PASS; each of the three image URLs
returns HTTP 200, image/jpeg, and valid JPEG signature bytes from the Express
server. git diff --check PASS. Desktop/phone appearance, overlay strength and
readability on the updated deployment remain PENDING; no browser visual pass
is claimed.

## Target minimum update - December 10, 2026

User requested a supported target minimum of 0.2 ohms. Updated the target input
minimum/help text, results validation message, browser check and server check,
plus current API/limits documentation. Historical measurements remain unchanged.
Local tests: 19/19 PASS, including browser-handler rejection of 0.1/0.199 ohms,
acceptance of 0.2 ohms, and equivalent API boundary checks. git diff --check PASS.
Manual deployed verification of the new minimum/messages remains pending.

## Nested mixed-circuit junction markers — December 10, 2026

Task branch: `fix/schematic-junction-markers`, based on Shawn's layout branch at
`da0703f`. Work was isolated from the shared checkout; no five-resistor scope
change is included. Source evidence is Andrew's screenshot of the orange/gray
preview, target 454545 ohms, full catalog, maximum 4, error 25%, option 3.
The screenshot's exact deployed source commit was not supplied.

| ID | Item | Steps | Expected | Actual |
| --- | --- | --- | --- | --- |
| J01 | Junction location in nested mixed circuit | Calculate the supplied inputs and inspect option 3: a 1-megohm resistor in parallel with a series branch containing another 1-megohm resistor followed by two parallel 10-ohm resistors. | A junction dot at the lower 1-megohm resistor's connection to the two 10-ohm branches; no extra dot midway along the straight outer right rail. | FAIL on supplied preview: actual three-way split lacks a dot, while the corresponding height on the outer right rail has a spurious dot. Existing wire connectivity and calculated resistance are correct; this is a visual-marker defect. |

Cause: the renderer added dots at each parallel group's logical branch endpoints,
even when a nested group ended at an overlapping straight wire. Fix: finish
drawing the wires, then mark only points with three or more distinct outgoing
wire directions. Deduplicate coincident points/directions so overlapping vertical
rails do not create false junctions. This preserves resistor symbols, circuit
data, wires and API statistics.

The added regression fixture initially failed because the lower-left split was
unmarked. After repair it checks the split's dot, absence of the false right-rail
dot, the exact three true branching points and absence of duplicate markers.
The existing independent SVG wire-connectivity comparison across all 18 supported
topologies continues to pass. Full local suite: 19 tests PASS, including API,
search, SVG and circuit navigation. Runtime: VS Code's bundled Node 24.22.3;
dependencies resolved from the existing checkout via NODE_PATH. No clean npm
installation or browser visual verification is claimed.

J01 deployed retest: PENDING. Open the new fix-branch preview, repeat the
454545-ohm/default-catalog/max-four/25% case, and inspect option 3. Confirm the
dot is at the lower-left split, no false dot is on the straight right rail, and
all four component labels and connections remain correct. Peer review and merge
remain pending.

## Different resistor-value options — December 10, 2026

Task branch: `andrew/diverse-resistor-options`. Based on Shawn's interface and
handwritten background at `1997c3f`, with the prior junction-marker fix integrated.
An append-only TESTING.md merge conflict was resolved by retaining both the
background and junction evidence sections. No contributor's implementation was
discarded. Shared working checkout and existing review branches were untouched.

| ID | Item | Steps | Expected | Actual |
| --- | --- | --- | --- | --- |
| V01 | Useful alternatives for 123456 ohms | Full catalog, maximum 4, error 25%; inspect circuits 2 and 3. | Alternatives use different resistor values instead of reordered copies of the same parts. | FAIL on supplied preview: screenshots show the same [10,47000,47000,100000] parts and resistance, merely reversing the 10-ohm/47-kohm order in one series branch. |

Confirmed policy: group qualifying circuits by their distinct resistor-value set,
ignoring order and quantities; retain the best-ranked circuit in each set and
return the best three representatives. Unlimited reuse within a circuit remains
allowed. If fewer value sets qualify, return fewer results. Graph identity and
the complete 18-topology / 94486-valued-graph full-catalog coverage are preserved;
only presentation selection changes. API statistics and filter limits are intact.

Regression evidence: three new tests failed against the old selection policy.
After the change, all 24 local search/API/SVG/navigation tests pass. Checks cover
the reported target, retaining the global best result, different value sets,
later better candidates replacing earlier representatives, restricted-catalog
one-result behavior, API message/shape, deterministic ranking and independent
nodal/exhaustive comparison of the best result for each two-value set and the
top-three representatives across a three-value catalog.

Local result for target 123456 ohms / all values / maximum four / 25%:

| Option | Components in ohms | Equivalent ohms | Absolute error |
| --- | --- | --- | --- |
| 1 | 100000, 47000, 47000 | 123500 | about 0.035640% |
| 2 | 100000, 47000, 10, 47000 | 123502.49973407085 | about 0.037665% |
| 3 | 100000, 47000, 100, 47000 | 123524.9734325186 | about 0.055869% |

Local full-catalog benchmark: roughly 21–30 ms for five samples, including the
0.1-ohm / 10-megohm no-match extremes. Every query still attempts 235308 assignments
and evaluates 94486 graph candidates. Runtime was VS Code's bundled Node 24.22.3,
with existing dependencies resolved via NODE_PATH for API checks. This is not a
deployed performance result or clean-install verification.

V01 deployed retest: PENDING on the new branch preview. Repeat the reported
inputs and inspect all three cards for different value sets; the new third
option should use 100 ohms instead of the reordered 10-ohm variant. Also check
target 1000 ohms / only 1000 enabled / maximum four / 25% returns just one best
result, with no invented alternatives. Peer review and final production checks
remain pending. Earlier evidence showing several options with the same value
set describes the previous policy and is not acceptance of the updated behavior.

## Unnecessary extra-resistor variants — December 10, 2026

Follow-up on `andrew/diverse-resistor-options`, with compatible panel styling
from Shawn's `70299e2` integrated. Andrew supplied screenshots of target 687
ohms, full catalog, maximum four, error 25%, asking to return only the first
circuit because the other two add components and are less accurate.

| ID | Item | Steps | Expected | Actual |
| --- | --- | --- | --- | --- |
| U01 | Worse extra-part alternatives | Calculate 687 ohms / all values / maximum 4 / 25%; inspect the three cards. | Retain the best circuit and hide extensions that add resistors without improving accuracy; do not fill their slots again. | FAIL on supplied preview: best uses [1000,2200,1000000], count 3; alternatives contain those same parts plus 10 or 100 ohms, count 4. Rounded statistics look identical but unrounded error is worse. |

Confirmed selection update: first form the best-three distinct-value-set
shortlist, then remove a circuit whose component multiset contains all parts
of another shortlisted circuit, with more components and no accuracy benefit.
Compare unrounded errors and quantities; no real component prices are modeled.
Do not refill discarded slots. Different combinations or more accurate larger
circuits remain eligible. This supersedes the expectation of three results in
V01 when its extra-part variants are also worse.

The 687-ohm regression initially failed (three results instead of one). After
repair, all 26 local engine/API/SVG/navigation tests pass. Independent nodal /
exhaustive oracles now apply the grouped shortlist and multiset-suppression
rules. Other checks retain useful different combinations, validate one-result
API messages and navigation handling, and prove extra components remain allowed
when they improve the match (target 687.04 ohms). Coverage and filter tests pass.

Observed local outputs:

- 687 ohms: one circuit, [1000,2200,1000000], 687.0276684779215 ohms,
  0.004027434923064337% error, count 3.
- 123456 ohms: one circuit, [100000,47000,47000], 123500 ohms; the previously
  added 10/100-ohm alternatives are now correctly suppressed as worse extensions.
- 1500 ohms with full catalog: two useful circuits remain; the exact three
  1-kohm mixed result and the different [2200,10,4700] combination. The worse
  extra-1-megohm extension is removed.

The browser API-check utility's full-catalog 1500-ohm expectation is updated to
two results. Previously recorded A01–A14 results describe their earlier build;
the updated utility passed all 14 requests in an ephemeral local-server dry run,
while its deployed run remains pending. U01 retest is also pending:
open the latest branch preview and repeat the 687-ohm case; expect just one
schematic, count 3, with no active navigation to padded alternatives. Review and
production acceptance remain pending.

## Simple valid alternatives — December 10, 2026

Andrew observed that 470 + 220 = 690 ohms was missing for target 687 ohms despite
being within the selected 25% allowance and four-resistor maximum. Error is
100 * 3 / 687 = 0.4366812227...%. The screenshot shows only the more accurate
three-resistor best match. This confirms the previous one-result behavior while
revealing an overly restrictive selection rule; it is not an invalid circuit.

| ID | Item | Steps | Expected | Actual |
| --- | --- | --- | --- | --- |
| S01 | Useful two-resistor alternative | Target 687 ohms, full catalog, maximum 4, error 25%. | Preserve the best match and include useful simpler circuits such as 470+220 in series, while excluding padded worse extensions. | FAIL on supplied preview: the three-closest-only shortlist/no-refill policy removed padding but never considered the valid two-part series alternative. |

Corrected policy: first globally best accuracy (then count/ID); remaining slots
favor fewest components, then accuracy/ID. Search all eligible candidates for
each alternative; keep distinct value sets and exclude worse extensions of an
already selected circuit. This supersedes the earlier blanket no-refill rule.
It neither relaxes filters nor requires three results when no useful options
exist. Actual local result for the reported case:

| Position | Network | Ohms | Error | Count |
| --- | --- | --- | --- | --- |
| Best | 1000, 2200 and 1000000 in parallel | 687.0276684779215 | 0.004027434923064337% | 3 |
| Alternative | 1000 and 2200 in parallel | 687.5 | 0.07278020378457059% | 2 |
| Alternative | 220 and 470 in series | 690 | 0.4366812227074236% | 2 |

The new regression initially failed (one result instead of three). All 27 local
engine/API/SVG/navigation tests now pass. Independent exhaustive graph/nodal
oracles check the new accuracy-first/count-first choice order. Tests retain
repeated-value/graph coverage, exact-boundary behavior, different value sets,
one-result restricted catalogs, removal of padded extensions, and a resource
budget shared across passes. Full unique-graph coverage remains 94486 in the
first pass for the full catalog; the reported example uses three passes and
235908 total assignments. All passes share the one-second/million-assignment
limits; no interrupted search is returned as complete.

Local benchmark: approximately 9.7–28.9 ms for five full-catalog cases, including
no-match extremes and an exact 250-ohm query that required the worst-case three
full passes (705924 assignments). Alternative passes stop at the lowest feasible
resistor count after checking all templates of that count. No unbounded cache
or full candidate list is retained. Runtime remains bundled Node 24.22.3 with
existing dependencies; no deployed timing or fresh npm install is claimed.

The browser check utility now expects three full-catalog 1500-ohm options,
94486 unique graphs, total assignments within 235308–1000000 and three search
passes. Earlier deployed utility runs describe their earlier selection rules.
The updated utility was dry-run against an ephemeral local server; all 14
checks passed. This does not substitute for its next deployed run.
S01 visual/deployed retest is PENDING on the latest preview: inspect the three
687-ohm results above, verify count/error/diagrams, and ensure the previous
10/100-ohm padded four-part variants are absent. Peer review remains pending.

## Approved catalog expansion — December 10, 2026

Branch: `andrew/expand-resistor-catalog`, isolated from the shared layout checkout
and based on the latest simple-alternatives implementation. Andrew requested
1 ohm, 220 kohms, 470 kohms and 2.2 megohms. The catalog now has 16 values, all
enabled by default. API values are 1, 220000, 470000 and 2200000 ohms.

`lib/catalog.js` is the shared server/engine source. The browser list, initial
selection count, validation message, benchmark and console utility were updated.
Checkbox defaultChecked is set so native Reset defaults restores the enabled
catalog rather than clearing dynamically created checkboxes.
No custom component entry or five-resistor scope is introduced. Target limits,
default 5% error allowance and four-resistor cap remain unchanged. Previously
recorded 12-value tests and timings describe the earlier catalog, not this build.

| ID | Local check | Expected | Actual |
| --- | --- | --- | --- |
| C16-01 | Inspect actual browser-generated checkboxes and labels | Sixteen enabled values; 1 ohm / 220 kohm / 470 kohm / 2.2 megohm labels; correct Select all / Clear all counts | PASS in the actual-handler DOM fixture: 16 of 16, then 0 of 16, then 16 of 16 |
| C16-02 | API request with each new value as sole enabled value, same target, maximum 1, error 0% | 200 with exact single-resistor result | PASS for 1, 220000, 470000 and 2200000 |
| C16-03 | Full 16-value request; oversized selection of 17 entries | Full approved selection accepted; selection above 16 rejected consistently | PASS: full request 200, excess request 400 INVALID_CATALOG and readable 1–16 message |
| C16-04 | Four 1-ohm parallel / four 2.2-megohm series fixtures | 0.25 ohms / 8800000 ohms; count 4 | PASS |
| C16-05 | Complete full-catalog exact 250-ohm search | Complete all three passes within bounded search and valid nodal statistics | PASS: 290328 unique graphs, 2213424 assignments, three passes, qualifying results |

All 31 local search/API/SVG/navigation/catalog tests pass. The updated 14-request
browser utility also passed in a local ephemeral-server dry run. Existing
12-value fixtures remain as supported-subset regressions; no prior result is
reclassified as a 16-value deployed pass.

Expanded-catalog probes: 737808 assignments per full pass, 290328 unique graphs.
Three full passes require 2213424 assignments, exceeding the old one-million
cap. The new cap is 2500000, with a 2000 ms shared time limit. Direct local probes
took roughly 229–783 ms; a subsequent loaded run measured 302–924 ms, including
the three-full-pass 250-ohm exact case. The time ceiling was raised to provide
headroom beyond the loaded sample, while keeping explicit work/time limits.
Runtime: bundled Node 24.22.3, existing dependencies via NODE_PATH. These checks
do not establish a fresh npm install, deployed speed or browser visual layout.

Catalog visual/deployed retest: PENDING. On the new preview confirm 16 of 16
values selected and the four new labels. Calculate each new target with just
its matching value enabled, maximum 1, error 0%; expect the exact one-resistor
result. Recheck the 687-ohm useful alternatives with all 16 enabled, phone/laptop
readability, and full-catalog response timing. Peer review and production release
remain pending.

## Combined catalog/layout build and 4x4 grid - December 10, 2026

Merged catalog build ae89dde into layout build 66be831 on
shawn/layout-circuit-viewer, as requested from the deployment screenshot.
Preserved the 0.2-ohm browser/server target minimum and both boundary/catalog
regression tests. Integrated catalog expansion, useful-result selection and
schematic junction fixes inherited by the catalog build. Resolved overlapping
API/limits documentation to describe 16 values and the current search budget.
Both branches' historical test evidence is retained.

Catalog layout: four columns/four rows for the 16 values above 1000px; retain two
columns at smaller widths for readability. Local combined suite: 32/32 PASS,
covering API, minimum target, catalog/bulk selection, navigation, independent
network calculations, useful alternatives and SVG connectivity/junctions.
Manual deployed 4x4 layout/phone regression and combined-build acceptance remain
PENDING. Earlier preview passes do not automatically verify this merged build.

## Compact circuit equations — December 10, 2026

Task branch: `shawn/circuit-equations`, based on current layout/catalog build
`96bed87`. Scope: result presentation, equation styling, UI regression coverage,
and documentation. The current 0.2-ohm target minimum, 16-value catalog, search
selection/limits and API behavior are preserved. Shared checkout is untouched.

Andrew requested a compact equation below every circuit description. Equations
now use + for series, // for parallel, grouped mixed expressions, k/M prefixes,
and a visible notation/unit legend. Output derives from the same structured
circuit as the schematic, with no mutation of API data. The screenshot's left
parallel branch contains 2.2 megohms, so its expression is
`(2.2k//2.2M) + (4.7k//1M)` rather than substituting 1 megohm for that component.

| ID | Local UI check | Expected | Actual |
| --- | --- | --- | --- |
| EQ01 | Actual result handler for single, series, parallel and nested mixed fixtures | Equation directly below prose; correct ohm/k/M values, operators and grouping | PASS: nine fixtures, including the screenshot's four-component example, series inside parallel, parallel inside series and flattened same-type nesting |
| EQ02 | Navigate three returned cards | Every card retains its own equation | PASS: single 1k, series 1k + 1k and parallel 1k//1k expressions follow the visible card |

All 34 local tests pass (engine, API, SVG, navigation, catalog/boundary and
equation checks). Tests exercise the real browser result handlers in the DOM
fixture and assert input circuit data remains unchanged. The equation text is
inserted with textContent, with wrapping styles for narrow cards. These checks
do not establish a browser visual/phone or screen-reader pass. Runtime was
bundled Node 24.22.3 with existing dependencies via NODE_PATH; no fresh install
or extra benchmark is claimed for this presentation-only change.

Equation deployed/visual retest: PENDING. On the new preview calculate 6875
ohms, all values, maximum four, error 2%. Inspect the equation below the mixed
schematic's description, ensuring the 2.2M component is preserved. Navigate
through all returned circuits and verify each has its own equation. Check a
single resistor, series and parallel result, and confirm wrapping/readability
on phone and laptop. Peer review remains pending; prior preview evidence does
not automatically verify this new presentation.

## Helvetica and circuit-equations merge - December 11, 2026

Merged circuit-equations build 56aea16 into the Helvetica layout branch based
on b01b573. Equations remain beneath each circuit description, with grouping,
component units and notation retained. Updated equation text to use the shared
Helvetica/Arial font stack as well as the interface and SVG labels.

Local combined suite: 34/34 PASS, including equation grouping/units and
per-circuit navigation regressions. git diff --check PASS. Manual visual checks
on the combined deployed build remain PENDING; earlier preview evidence applies
to its recorded revisions.

## Production branch integration and screenshot evidence - December 17, 2026

The production domain https://resistor-calculator-nu.vercel.app/ was manually
promoted to the current application, then reverted to the older interface after
main commit 26ec0c8 triggered a successful Vercel deployment. A fresh public GET
confirmed the old HTML (12-value catalog, numbered panels, 0.1-ohm minimum).
This was observed independently of the user's browser cache. The Vercel status
for 26ec0c8 links to deployment FSrPemtGFcjugGVNdYpdMGS31vkx.

This integration combines application build 9f18727 with main's test record.
The collaborator's complete record is preserved verbatim in
[docs/deployed-acceptance-20261217.md](docs/deployed-acceptance-20261217.md).
That record's 12-value expectations describe the older catalog and must not be
used as the acceptance criteria for the current 16-value application. Its
reported outcomes remain user reports; no additional review is inferred.

Andrew supplied production screenshots in this chat before the reversion.
Only 1 kohm was enabled and error allowance was 0% in every case below.
Screenshots show the production URL, but do not independently identify its SHA.

| ID | Item under test | Steps | Expected result | Actual result |
| --- | --- | --- | --- | --- |
| PROD-S1 | Series statistics, diagram and equation | Target 2000 ohms, maximum 2; calculate. | Two 1-kohm resistors in series; 2000 ohms, 0% error; equation 1k + 1k. | PASS: observed in supplied screenshot. |
| PROD-P1 | Parallel statistics, diagram and equation | Target 500 ohms, maximum 2; calculate. | Two 1-kohm resistors in parallel; 500 ohms, 0% error; equation 1k//1k. | PASS: observed in supplied screenshot. |
| PROD-M1 | Mixed statistics, diagram and equation | Target 1500 ohms, maximum 3; calculate. | Three resistors, one in series with a parallel pair; 1500 ohms, 0% error; correctly grouped equation. | PASS: screenshot shows (1k//1k) + 1k with matching wiring. |
| PROD-N1 | Count filter excludes exact mixed solution | Target 1500 ohms, maximum 2; calculate. | No matching circuit and no stale schematic. | PASS: observed no-match message and cleared schematic in supplied screenshot. |

These passes apply to the build shown in the screenshots, not the older build
subsequently served by production. After peer review and merge of this combined
branch into main, confirm the production deployment source and repeat essential
smoke checks. The production 14-check API rerun is pending; it was not supplied
in this conversation. Final production acceptance remains pending.

Integration validation: all 34 local automated checks passed on December 17, 2026. No manual production retest is claimed by this local run.

## Production API run and empty-body correction - December 17, 2026

Agent executed the repository's scripts/check-preview-api.js against
https://resistor-calculator-nu.vercel.app/ using Node fetch, with relative URLs
resolved to that production origin. This was a direct deployed API check, not a
manual browser/phone test. The run began at 13:28 America/New_York. Production
main was 68e4fa5 after PR #2 merged; the response did not identify a build SHA.
Full actual response evidence is in docs/production-api-checks-20261217.json.

Result: 13/14 passed. Full-catalog search reported approximately 347 ms server
search time and 393 ms total request time on this run; this is a single measured
request, not a performance guarantee.

| Check | Expected HTTP | Actual HTTP | Actual result |
| --- | --- | --- | --- |
| Single exact | 200 | 200 | PASS |
| Mixed maximum three | 200 | 200 | PASS |
| Full catalog timing | 200 | 200 | PASS |
| No solution | 200 | 200 | PASS |
| Negative target | 400 | 400 | PASS |
| Count above cap | 400 | 400 | PASS |
| Noncatalog value | 400 | 400 | PASS |
| Duplicate values | 400 | 400 | PASS |
| Error above range | 400 | 400 | PASS |
| Missing fields | 400 | 400 | PASS |
| Empty body | 400 | 415 | FAIL |
| Malformed JSON | 400 | 400 | PASS |
| Oversized JSON | 413 | 413 | PASS |
| Unsupported type | 415 | 415 | PASS |

The empty application/json request returned 415 UNSUPPORTED_MEDIA_TYPE instead
of the contract's 400 invalid-input response. Express req.is() checks body
framing as well as media type, returning null when Content-Length and
Transfer-Encoding are both absent. A local HTTP regression removes those
framing headers from an empty request and reproduced the same 415 failure.
This establishes a reproducible failure mode; it does not claim observation of
Vercel's internal forwarded headers.

The route now checks the declared Content-Type directly, allowing empty JSON
requests to reach existing 400 input validation while retaining 415 for other
media types. The focused regression failed before the fix and passed afterward.
All 35 local automated checks passed after the fix. No test expectations were
relaxed. Production retest of the correction and the full 14-check suite remains
PENDING until peer review, merge and deployment of the fix.

## Shawn-reported filter follow-up — December 17, 2026

After receiving the specific scenarios below, Shawn reported that the checks
went smoothly and matched expectations on the public site. These are user-
reported results; no screenshots, Network captures, or deployed build ID were
provided. The public URL was `https://resistor-calculator-nu.vercel.app/`.

| ID | Item | Steps | Expected | Actual / evidence |
| --- | --- | --- | --- | --- |
| SH01 | Maximum-count filter | With only 1 kΩ enabled, target 2,000 Ω and 0% error, calculate with max 2, then max 1. | Max 2 returns a two-resistor series circuit; max 1 returns no match. | USER-REPORTED PASS: Shawn said both outcomes matched expectations. Exact displayed card details and build ID were not supplied. |
| SH02 | Error-tolerance filter | With only 1 kΩ enabled, target 1,050 Ω and max 1, calculate at 5%, then at 4%. | The 5% allowance admits the 1 kΩ result (about 4.762% error); 4% returns no match. | USER-REPORTED PASS: Shawn said both outcomes matched expectations. Exact displayed card details and build ID were not supplied. |

## Shawn-observed production boundary checks - December 17, 2026

Manually exercised the public site at https://resistor-calculator-nu.vercel.app/.
The fresh page showed the current 16-value catalog with all 16 values selected,
maximum four resistors, and 5% maximum error by default. The deployed build SHA
was not identified. These checks are limited to visible browser behavior; the
DevTools Network request was not captured.

| ID | Item | Steps | Expected | Actual / evidence |
| --- | --- | --- | --- | --- |
| SH03 | Defaults and catalog | Load the public page. | All 16 supported values selected; maximum count 4 and error 5%. | PASS: observed 16/16 selection, max 4 and 5% on fresh page. |
| SH04 | Four repeated components at count limit | Enable only 1 kΩ; target 4,000 Ω, max 4, error 0%; calculate. | Exact 4-resistor series result at 4,000 Ω. | PASS: one qualifying circuit, 4,000 Ω, 0.000%, four 1 kΩ resistors in series. |
| SH05 | Count limit excludes over-limit result | Keep target 4,000 Ω, only 1 kΩ and error 0%; set max 3; calculate. | No matching circuit. | PASS: no-match message; no result card. |
| SH06 | Maximum supported error boundary | Only 1 kΩ; target 1,250 Ω, max 1, error 25%; calculate. | 1 kΩ qualifies at 20% error. | PASS: one result, 1,000 Ω and 20.000% error. |
| SH07 | Just below required error | Keep target 1,250 Ω, max 1 and only 1 kΩ; change error to 19%; calculate. | No matching circuit. | PASS: no-match message; no result card. |

These manual observations do not replace the pending deployed API suite, phone
and laptop layout checks, topology coverage, or request/response evidence in
DevTools. The page served the 16-value interface during this visit; the exact
deployed source revision remains unverified.

## Shawn-reported phone and laptop checks - December 17, 2026

Shawn reported that the phone and laptop checks described in the prior
conversation passed on the public site, https://resistor-calculator-nu.vercel.app/.
This is a user-reported outcome, not an agent-observed test. Device models,
screen sizes, screenshots, exact steps performed and deployed build revision
were not provided.

| ID | Item | Steps | Expected | Actual / evidence |
| --- | --- | --- | --- | --- |
| SH08 | Phone layout and basic flow | On a phone, open the public site; inspect readability and controls; calculate, change filters and calculate again; try invalid input. | Responsive readable page; usable controls; results follow filters; clear invalid-input message. | USER-REPORTED PASS: Shawn reported the phone checks passed. No screenshots, device details or per-step outcomes supplied. |
| SH09 | Laptop layout and basic flow | On a laptop, open the public site; inspect at wide and narrow window sizes; calculate, change filters and calculate again; try invalid input. | Responsive readable page; usable controls; results follow filters; clear invalid-input message. | USER-REPORTED PASS: Shawn reported the laptop checks passed. No screenshots, window sizes or per-step outcomes supplied. |

## Production API rerun after empty-body fix - December 17, 2026

Reran all 14 checks in scripts/check-preview-api.js directly against
https://resistor-calculator-nu.vercel.app/api/calculate using Node fetch. The
Vercel GitHub status for main commit 283c5365e56038a1415c71682af8fd70b29ba68a
reports "Deployment has completed" (updated 2026-12-17 18:44:50 UTC). This
identifies the deployment associated with the tested main revision; the public
response headers themselves do not disclose a source SHA. The response carried
x-vercel-id iad1::iad1::zp2pv-1797533240870-603f8ddbec95.

| Check | Expected | Actual | Result |
| --- | --- | --- | --- |
| Single exact | HTTP 200; one 1,000-ohm result | HTTP 200; one exact 1,000-ohm result | PASS |
| Mixed maximum three | HTTP 200; exact 1,500-ohm, 3-component result | HTTP 200; exact 1,500-ohm, 3-component result | PASS |
| Full catalog | HTTP 200; three ranked results and bounded search | HTTP 200; three results; 290,328 candidates, 738,864 assignments, 3 passes; server search 139 ms | PASS |
| No solution | HTTP 200; empty results | HTTP 200; empty results | PASS |
| Negative target | HTTP 400, INVALID_TARGET | HTTP 400, INVALID_TARGET | PASS |
| Count above cap | HTTP 400, INVALID_RESISTOR_LIMIT | HTTP 400, INVALID_RESISTOR_LIMIT | PASS |
| Noncatalog value | HTTP 400, INVALID_CATALOG | HTTP 400, INVALID_CATALOG | PASS |
| Duplicate values | HTTP 400, INVALID_CATALOG | HTTP 400, INVALID_CATALOG | PASS |
| Error above range | HTTP 400, INVALID_ERROR_LIMIT | HTTP 400, INVALID_ERROR_LIMIT | PASS |
| Missing fields | HTTP 400, INVALID_TARGET | HTTP 400, INVALID_TARGET | PASS |
| Empty JSON body | HTTP 400, INVALID_INPUT or INVALID_TARGET | HTTP 400, INVALID_INPUT | PASS; prior 415 regression resolved in production |
| Malformed JSON | HTTP 400, MALFORMED_JSON | HTTP 400, MALFORMED_JSON | PASS |
| Oversized JSON | HTTP 413, REQUEST_TOO_LARGE | HTTP 413, REQUEST_TOO_LARGE | PASS |
| Unsupported media type | HTTP 415, UNSUPPORTED_MEDIA_TYPE | HTTP 415, UNSUPPORTED_MEDIA_TYPE | PASS |

All 14/14 production API checks passed. Full-catalog search time was 139 ms
on this request, a single observation and not a performance guarantee. The
browser layout and manual DevTools request/response inspection are tracked
separately; this run validates server HTTP behavior and not phone/laptop UI.

## Final report readiness audit — December 17, 2026

Inspected main: `9e5f823`; task branch:
`docs/final-report-readiness-20261217`. This audit fetched the newer production
records before assessing readiness; the initial layout checkout was stale.
Historical pending entries above remain attached to their original revisions.
The current evidence index and outstanding materials are in
[docs/final-report-readiness.md](docs/final-report-readiness.md).

| ID | Item | Steps | Expected | Actual / evidence |
| --- | --- | --- | --- | --- |
| FR01 | Local regression | Run bundled Node with `--test test/search.test.js test/api.test.js test/diagram.test.js test/app.test.js` on inspected main. | All automated tests pass. | PASS: 35/35, zero failures. Existing dependencies; not npm ci/start evidence. Electron crashpad emitted access-denied diagnostics, but test assertions and runner completed successfully. |
| FR02 | Production API regression | Execute unchanged scripts/check-preview-api.js using Node fetch resolved to the production origin. | All 14 expected status/body checks pass. | PASS: 14/14; empty body 400, malformed JSON 400, oversized JSON 413, unsupported type 415. Full-catalog server search about 266 ms on this request. |
| FR03 | Public page, assets and greeting | Direct HTTPS GET `/`, `/app.js`, `/styles.css`, `/diagram.js`, `/api/hello`. | 200 for each and expected greeting JSON. | PASS: all five returned 200; greeting was `{"message":"Hello from the server"}`. No browser rendering claim. |
| FR04 | Clean local install/start | Resolve standalone node/npm and check documented npm ci/start workflow. | Fresh lockfile installation and observed local startup. | BLOCKED: standalone node/npm not available in this shell; bundled Node and existing node_modules used only for FR01. |
| FR05 | Final visual evidence and video | Inspect browser availability and obtain recorded demo share link. | Phone/laptop screenshots, request capture, and playable unlisted video with required content. | PENDING: browser inventory returned no apps or browsers. User reports video recorded; link/content/playback not yet verified. Existing SH08/SH09 remain user-reported passes. |

FR02/FR03 began at 2026-12-17 14:55 America/New_York. Full response evidence:
[docs/final-readiness-http-20261217.json](docs/final-readiness-http-20261217.json).
The source revision identifies inspected main; responses do not disclose their
deployment SHA. These direct HTTP checks supplement manual tests and do not
increase the count of manually executed deployed cases.

## Supplied demo link — December 17, 2026

User supplied the [Drive recording](https://drive.google.com/file/d/1G9nfOX2q_c0fNp-o7hRlHnWCTSDgb5BI/view?usp=sharing).
The web reader reported the page inaccessible. A separate unauthenticated
PowerShell HTTPS GET to the exact shared URL returned 401 Unauthorized.
No sharing settings were changed. Video download, playback, audio, both
speakers and required demo content were not inspected. FR05's missing-link
item is resolved; access and content verification remain pending. Confirm
the link works while signed out before report submission.

## Demo access retest and visual review — December 17, 2026

After the user resent the same Drive link, the unauthenticated shared-page GET
returned 200 and identified the MP4. The Google download endpoint then supplied
470,084,757 bytes. Video Understanding decoded the recording: 382 seconds,
1920×1200, 30 fps, audio track present. The earlier 401 above is retained as
history; access/download and frame decoding now pass.

The [timestamped review](docs/demo-review.md) records visible deployed URL,
400×704 responsive emulation, HTTP 200 calculation, request payload, source code,
invalid 10.1-MΩ target rejection, no match, statistics, equations and filters.
These are observations of the recording, not newly executed deployed cases.
Sampled frames do not confirm a displayed server JSON response. Audio cannot
be perceived in this session, so both speakers, narration and audio quality
remain unverified. Signed-out browser playback and report screenshots remain
separate checks. No video binary is committed.
