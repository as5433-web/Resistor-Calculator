# Resistor Calculator: start-to-finish build plan

Planning date: December 3, 2026. This is a roadmap, not a record of completed features or tests.

## 1. Product goal and starting point

Build a polished electronics lab tool that answers: **“How can I make this resistance with the resistor values available to me?”** A student should be able to enter a target, adjust a few controls, and confidently build one of the suggested circuits from its schematic.

For this project, product quality means correct mathematics, trustworthy results, clear diagrams, quick feedback, accessibility, and a reliable deployed application. Keep the code small enough that both group members can explain it.

The repository currently contains an Express server, a basic HTML page, a browser request to `GET /api/hello`, a lockfile, and local run instructions. The README marks the public Vercel URL as pending. The supplied proposal and assignment requirements are consolidated in `AGENTS.md`; the original PDF and screen sketch are not present in this checkout. Use that recorded specification now, and consult the original sketch when it becomes available without claiming to have reviewed it.

## 2. What we will build

### Main calculator

- One responsive main page with a clear purpose, compact instructions, a calculator form, and a results area.
- Target resistance entered as a number with an explicit Ω, kΩ, or MΩ unit selector. Convert to ohms before sending the API request; reject partial or ambiguous numeric input.
- Maximum resistors control: integers 1–4, default 4. This is a maximum per circuit, so fewer components remain eligible.
- Maximum absolute percentage error: default 5%, with a proposed supported range of 0–25% inclusive. Explain that 0% requests an exact mathematical match within documented numerical precision.
- All 12 approved resistor values enabled by default, with individual checkboxes, Select all, Clear all, and a visible selection count. An empty selection produces a helpful validation message.
- Unlimited reuse of each enabled value, explained beside the selection controls. No inventory quantity fields.
- A clear Calculate action and Reset to defaults action.
- Up to three distinct qualifying results, ordered deterministically. Show only the number actually found.

### Results and statistics

Each result card will show:

- A readable schematic with labeled terminals, connected wires, and every component value.
- Equivalent resistance, absolute percentage error, and resistor count.
- A short connection description and a component list including repeated-value quantities.
- A compact equation below the description: + for series and // for parallel, with parenthesized mixed groups and a notation/unit legend. Derive it from the same circuit as the schematic.
- A “Best match” label on the first result, with an explanation of the ranking.
- A target-versus-result comparison that uses text as well as color.

Distinguish numerical approximation error from the manufacturing tolerance of real resistors. This tool calculates ideal nominal resistance; it does not predict power ratings, temperature effects, or actual measured component variation.

### Complete interaction states

Design and implement initial guidance, field validation, submitting, successful results, fewer than three results, no qualifying match, server rejection, connection failure, and unexpected failure. Preserve inputs after errors. Clear the status of old results when inputs change so users cannot mistake them for a new calculation. Prevent late responses from replacing newer results.

For no match, suggest enabling more catalog values, increasing the maximum count within four, or relaxing the error allowance. Never invent a result or silently relax filters.

### Visual and accessibility standard

Use a restrained electronics-workbench style: readable typography, consistent spacing, strong contrast, clear panel hierarchy, and useful feedback. On laptops, place controls and results where they are easy to compare; on phones, stack them without shrinking labels or diagrams into illegibility. Prefer system fonts and native SVG to avoid unnecessary external services.

Every control needs a programmatic label, visible keyboard focus, and useful validation text. Announce loading and result counts with appropriate live regions. Give each SVG a title and description plus a text equivalent. Do not communicate error magnitude through color alone. Respect reduced-motion preferences and verify zoom and keyboard use manually.

## 3. Scope boundaries

The committed product uses plain HTML/CSS/JavaScript, Node.js, and Express. The user expanded the approved catalog on December 10 to: 1, 10, 100, 220, 330, 470, 1,000, 2,200, 4,700, 10,000, 47,000, 100,000, 220,000, 470,000, 1,000,000, and 2,200,000 ohms. All 16 values are enabled by default.

No accounts, database, file uploads, custom resistor values, paid services, or external calculation API are needed. Do not increase the four-resistor cap without an agreed scope change and performance verification.

After all required work passes, consider small enhancements such as copying a circuit summary or downloading its SVG. Capacitance and inductance remain a separate optional extension after the resistor application and both advanced features work; they require adapted equations and separate verification. Neither extension should consume the submission buffer.

## 4. Technical design

### Planned repository organization

```text
server.js                  Express entry point and route wiring
lib/catalog.js             Approved values and shared server limits
lib/validation.js          Request validation and normalized inputs
lib/circuits.js            Circuit structures, evaluation, canonical keys
lib/search.js              Bounded generation, filtering, ranking
public/index.html          Accessible page structure
public/styles.css          Responsive layout and visual system
public/app.js              Form state, API calls, result presentation
public/diagram.js          Structured circuit to SVG rendering
test/                      Focused calculation, API, and coverage checks
README.md                  Setup, product behavior, verified URLs, limits
TESTING.md                 Executed deployed tests and pending cases
docs/topology-coverage.md  Coverage method, evidence, uniqueness rules
docs/codex-log.md          Real prompts, errors, detection, and fixes
docs/demo-outline.md       Group video sequence and speaking assignments
```

Create modules as their phase needs them; avoid scaffolding empty abstractions. Keep `server.js` at the root and static assets in `public/`. Configuration needed for Vercel should be added only after confirming how this repository will be hosted.

### Proposed API contract

`POST /api/calculate` accepts JSON with all four fields required:

```json
{
  "targetOhms": 1500,
  "enabledValues": [1000],
  "maxResistors": 3,
  "maxErrorPercent": 5
}
```

The response contains a results array of zero through three entries and a readable message. Each result contains a canonical identifier, structured circuit, equivalent resistance in ohms, resistor count, and percentage error. A circuit starts as a resistor leaf or a series/parallel group with children; extend the representation if coverage verification identifies a topology that cannot be represented by those groups.

This example can produce an exact 1,500-ohm network: a 1,000-ohm resistor in series with two parallel 1,000-ohm resistors. It is a planned test fixture, not an observed test result.

Use a consistent error shape such as `{"error":{"code":"INVALID_INPUT","message":"…","fields":{}}}`. Proposed statuses: 400 invalid input or malformed JSON, 413 body too large, 415 unsupported content type, 500 unexpected failure, and 503 if a search resource limit prevents completion. A completed search with no match returns 200 with an empty results array. Do not report an interrupted search as an exhaustive no-match result.

The starter `/api/hello` route can remain through initial deployment verification. At integration, either document and test it as a retained route or remove it and verify the page no longer depends on it.

### Proposed limits to settle and document during implementation

| Item | Initial implementation choice |
| --- | --- |
| Target resistance | 0.1–10,000,000 ohms inclusive; positive finite JSON number |
| Enabled values | 1–16 distinct values from the fixed catalog; reject duplicates and noncatalog entries |
| Resistor maximum | Integer 1–4; default UI value 4 |
| Error allowance | Finite number 0–25% inclusive; default UI value 5% |
| Request body | Explicit 4 KiB JSON limit |
| Results | At most 3 |
| Search budget | Expanded-catalog limit: 2,500,000 attempted assignments and 2 seconds across all passes; full 16-value searches need at most 2,213,424 assignments; confirm deployed timings before release |

The broad target range deliberately allows valid targets with no available solution. With the expanded catalog and four resistors, 0.25 ohms and 8.8 megohms are the attainable extremes. Targets outside those extremes still require correct error-based qualification; do not reject them merely because an exact match is impossible. The supported target range remains 0.1–10,000,000 ohms.

Measure candidate counts and runtime before treating the provisional budget as final. Account for simultaneous requests and cold starts. If complete supported searches cannot finish reliably, optimize enumeration or use bounded precomputation; do not silently narrow topology coverage or component choices. Update documented implementation limits when evidence warrants it without changing the confirmed product scope.

### Search correctness, coverage, and uniqueness

1. Define valid networks as connected two-terminal positive-resistor networks in which each component lies on a terminal-to-terminal path. Exclude shorts, disconnected parts, and irrelevant branches.
2. Generate candidates by component count, allowing repeated values. Start with canonical series/parallel composition and reuse smaller subcircuits where useful.
3. Independently enumerate small undirected multigraphs with distinct terminals and at most four resistor edges. Parallel edges must be permitted. Remove invalid networks and compare their topologies against the runtime generator. Use graph isomorphism with interchangeable terminal labels to avoid counting redrawings as new networks.
4. Record why the implemented generator covers all valid layouts at the supported cap. If any valid graph escapes series/parallel representation, add support before claiming complete coverage. General bridge handling is not assumed just because mixed circuits work.
5. Cross-check equivalent resistance with an independent nodal-analysis solver in verification, plus hand-calculated series, parallel, and mixed fixtures.
6. Define candidate identity by component-valued electrical graph up to node relabeling and terminal reversal. Return at most one circuit per distinct set of component values (ignore order/quantities for this diversity comparison). Preserve complete candidate coverage. Exclude extra-part extensions that contain all parts/quantities of an already selected circuit with equal or worse error. Continue seeking useful qualifying alternatives; the December 10 687-ohm clarification supersedes the earlier no-refill shortlist rule. Never invent values or silently relax filters to fill slots.
7. First return the most accurate qualifying circuit, then seek up to two alternatives ranked by fewer resistors, lower error and canonical ID. The first result uses error, then count, then ID. Round only presentation values. Specify a small, scale-aware numerical comparison policy for exact matches and tolerance boundaries and test it so it cannot materially widen the user's allowance.
8. Generate SVG and calculation statistics from the same structured circuit. Verify both component labels and terminal connectivity.

Topology coverage and bounded runtime are release gates. Attractive diagrams do not substitute for either.

## 5. Build phases and completion gates

Follow these phases in order. The assignment requires manually verifying each implementation stage on the deployed site before starting the next. If access is unavailable, record the pending gate and resolve deployment access rather than claiming the next stage is ready. Design notes and test planning can continue while a gate is blocked.

### Phase 0 — Prepare the project and evidence trail

Confirm the starter runs using the lockfile, check ignored secrets/dependencies, and inspect repository status. Confirm GitHub repository visibility and Shawn's collaborator access rather than inferring them from the remote URL. Identify the Vercel project owner and access. Create the test register and Codex evidence log with pending entries clearly labeled. Review the sketch when available.

**Done when:** local startup is observed, collaboration/setup gaps are recorded, and the first deployment path is concrete. No new deployment is part of this planning task.

### Phase 1 — Establish the public deployment

Deploy the minimal page to the project's free Vercel setup once publishing is authorized. Verify the public URL, HTTPS access, direct refresh, and basic phone/laptop rendering. Confirm GitHub integration and observe a later pushed change automatically redeploy. Put only a verified URL in README.

**Done when:** the minimal page is manually observed at the public URL and the deployment evidence is recorded.

### Phase 2 — Prove browser → Express → browser

Use the existing greeting route to prove the page requests a server response. Inspect the request, response body, and status in browser developer tools. Verify a visible failure state when the request cannot complete. Check deployed routing and static asset delivery before adding calculation complexity.

**Done when:** the deployed browser visibly displays the Express response, and both members can explain `public/index.html` → `server.js` → browser display.

### Phase 3 — Implement the calculation engine and topology evidence

Build the fixed catalog, circuit structures, mathematical evaluator, canonicalization, bounded candidate generation, and independent coverage checks. Verify repeated component values and every count from one through four. Benchmark full-catalog searches, including difficult no-match requests. Document coverage, candidate bounds, ranking, and numerical precision.

**Done when:** focused checks and coverage verification pass, the proposed limits are supported by measurements, and the engine can produce the hand-checked fixtures deterministically. This is part of the core-feature stage; its deployed gate is completed with Phase 4.

### Phase 4 — Ship the working core calculator

Add validated `POST /api/calculate`, a usable target form, and structured SVG rendering. Initially use the default full catalog, four-resistor maximum, and 5% allowance. Return at least one real qualifying schematic when a match exists and a truthful no-match result otherwise. Handle malformed requests, content types, body size, server errors, and connection failures from the start.

Use 1,500 ohms with the default catalog as a mixed-network fixture. Verify returned component values, count, equivalent resistance, and diagram wiring against independent calculations. Test the deployed page at phone and laptop sizes.

**Done when:** the deployed minimum product works end to end, validation and failure states are observed, and the core-stage gate is recorded before starting the advanced features.

### Phase 5 — Complete the two advanced features

**Statistics — Andrew Soleiman:** present equivalent resistance and percentage error for each result, consistent units/rounding, target comparison, and a clear explanation of nominal mathematical error. Instructor approval is user-reported; do not add approval details.

**Search and Filter — Shawn Leyson:** expose the maximum count, allowed-value selection, and error allowance; submit those settings to the server; enforce them on every result. Add Select all/Clear all, selection count, reset behavior, and helpful invalid-selection feedback.

Complete the up-to-three-results experience, deterministic comparison order, repeated-value component lists, and result freshness handling. Both members review the full request path and each other's feature.

**Done when:** deployed checks demonstrate that each filter changes the allowed search, every displayed statistic agrees with an independent calculation, and only qualifying unique networks appear.

### Phase 6 — Refine and harden the complete experience

Finish the visual system, phone layout, accessible SVG descriptions, keyboard workflow, focus behavior, loading messages, no-match guidance, and protection against stale responses. Test long labels, small screens, zoom, slow connections, and rapid resubmission. Measure worst-case request time on the deployed system without load-testing a free shared service aggressively. Inspect error responses for exposed internals.

**Done when:** the page is readable and operable on phone and laptop, all states are understandable, performance is recorded, and material bugs are fixed and retested. Optional polish begins only after this gate.

### Phase 7 — Execute acceptance testing and freeze required features

Run the deployed acceptance matrix below, record actual outcomes, fix failures, and retain honest retest history. Recheck after the final feature-changing push. Capture phone/laptop screenshots and the developer-tools request/response. Confirm a clean install and local startup from the documented instructions.

**Done when:** required deployed cases pass with evidence, README and limitations match the application, and no essential implementation remains. Freeze scope so the final days stay available for defects and submission work.

### Phase 8 — Prepare and submit the course deliverables

Finish the shared demo outline and record one narrated unlisted video with both members speaking. Show the real deployed URL, intended users, main flow, request/response, invalid input, both advanced features, and an explained code section. Check video visibility and playback.

Each student writes their own report, beginning with repository URL, application URL, and demo link. Include users, request path with filenames, tests and fixes, limitations/future work, actual Codex examples and an error, personal contributions, screenshots, and references. Shared evidence is fine; report prose must be individual. Each student verifies their own Canvas submission.

**Done when:** links work, both members can explain the code, and each student's required files are submitted. Verify the supplied December 21, 11:59 PM deadline in Canvas.

## 6. Acceptance test plan

These are planned cases, **not executed results**. Expand them into `TESTING.md` with ID, item under test, steps, expected result, actual result, execution date, deployed URL/version, and evidence. Split grouped cases into individual rows during execution. At least 12 must actually run on the deployed site; this matrix deliberately covers more.

| ID | Coverage and expected behavior |
| --- | --- |
| T01 | Public page and static files load on laptop; refresh works. |
| T02 | Every page renders and remains usable at phone size, including results and errors. |
| T03 | Starter greeting route responds and its message appears while the route is retained. |
| T04 | Valid target in each supported unit converts to the same ohm request and equivalent result. |
| T05 | Target rejects blank, zero, negative, partial numeric text, wrong JSON type, and out-of-range values; test both documented bounds. |
| T06 | Count values 1, 2, 3, and 4 are respected for every result; default is 4. |
| T07 | Count rejects missing, fractional, wrong-type, zero, and above-four values. |
| T08 | Catalog defaults to all values; individual selection, Select all, Clear all, and reset behave correctly. |
| T09 | Empty selection, duplicates, wrong shape, and noncatalog values are rejected by the server. |
| T10 | Error allowance defaults to 5%; test 0%, 25%, and qualifying boundary cases. |
| T11 | Error allowance rejects negative, above-range, missing, and wrong-type values. |
| T12 | Exact fixture: 1,000-ohm target, only 1,000 enabled, maximum 1, error 0%; one qualifying resistor. |
| T13 | Series fixture: 2,000-ohm target, only 1,000 enabled, maximum 2, error 0%. |
| T14 | Parallel fixture: 500-ohm target, only 1,000 enabled, maximum 2, error 0%. |
| T15 | Mixed fixture: 1,500-ohm target, only 1,000 enabled, maximum 3, error 0%; verify diagram wiring and statistics. |
| T16 | Four-resistor fixture and repeated-value use respect the count and enabled catalog; verify independently. |
| T17 | No match: target 123 ohms, only 1,000 enabled, maximum 1, error 0%; clear empty result. |
| T18 | Results contain at most three unique networks; ordering is stable; one-result cases do not fabricate extra choices. |
| T19 | Empty body, malformed JSON, missing fields, wrong root type, and oversized request produce controlled errors. |
| T20 | Unsupported content type is rejected; API errors are visible and understandable in the page where applicable. |
| T21 | Network failure, repeat submission, and changed inputs do not display stale results as current. |
| T22 | Keyboard navigation, labels, focus, zoom, live feedback, and diagram text alternatives work. |
| T23 | Statistics match independent calculations before display rounding; tolerance boundaries follow the documented precision rule. |
| T24 | Worst-case full catalog/no-match searches finish within measured limits; deliberate budget exhaustion never masquerades as no match. |
| T25 | Every retained server route has appropriate valid and invalid-request coverage; removed routes have no remaining callers. |
| T26 | Final push automatically redeploys and the resulting public build passes the essential smoke checks. |

Use local automated tests for graph coverage, independent resistance calculations, canonical deduplication, strict validation, boundary behavior, and repeatable candidate counts. These supplement the required manual deployed tests. Controlled unexpected-error and resource-limit paths can be exercised locally without adding public debug routes; label local evidence accurately.

## 7. Ownership and collaboration

The user accepted the following two-person work split. These are planned responsibilities, not claims of completed contributions. Andrew leads calculations/API and Statistics; Shawn leads the interface and Search and Filter. Both members must review and understand the calculation engine, request validation, and diagram wiring.

### File and feature ownership

| Area | Lead | Responsibilities and primary files | Other member's review |
| --- | --- | --- | --- |
| Calculation engine | Andrew | `lib/catalog.js`, `lib/circuits.js`, `lib/search.js`; evaluation, topology coverage, deduplication, ranking, resource limits | Shawn checks hand-worked fixtures, repeated values, and whether returned structures can be rendered clearly. |
| API and validation | Andrew | `lib/validation.js`, calculation routes in `server.js`, calculation/API checks in `test/` | Shawn checks field errors and response shapes against the interface. |
| Statistics | Andrew | Define and verify equivalent resistance, percentage error, precision, and statistic explanations; review the displayed results | Shawn integrates the agreed statistics into result cards in `public/app.js` and page markup. |
| Calculator interface | Shawn | `public/index.html`, `public/styles.css`, `public/app.js`; inputs, units, requests, results, loading/errors, responsive layout and accessibility | Andrew checks unit conversion, response handling, and stale-result behavior. |
| Search and Filter | Shawn | Count/value/error controls, selection actions, reset behavior, and end-to-end filter acceptance checks | Andrew implements and verifies enforcement in the server; Shawn verifies every returned result honors the controls. |
| Diagram rendering | Shawn | `public/diagram.js`; SVG layout, component labels, terminal connections, text alternatives | Andrew verifies that connectivity and component values match the circuit used for calculation. |
| Technical documentation | Andrew | API, equations, limits, `docs/topology-coverage.md`, backend setup details | Shawn checks examples and follows the instructions. |
| User-facing evidence | Shawn | User instructions, phone/laptop screenshots, `docs/demo-outline.md` | Andrew checks technical accuracy and contributes the server/statistics demonstration. |
| Shared delivery | Both | Deployment verification, `TESTING.md`, `docs/codex-log.md`, final README review, demo recording | Each member records their own real evidence, reviews the other's feature, and writes/submits their own report. |

File ownership is a coordination default, not an exclusive right to edit. Announce shared-file changes before starting; hand off edits rather than working on the same file simultaneously. Andrew coordinates `server.js` and dependency changes. Coordinate deployment configuration, README, AGENTS, and shared logs explicitly. Assign the deployment operator according to actual Vercel account access; do not infer account ownership from this split.

### Phase-by-phase handoffs

| Stage | Andrew's work | Shawn's work | Joint completion gate |
| --- | --- | --- | --- |
| Phases 0–2: foundation | Check local server/route behavior; explain the response path | Check browser request, visible states, and phone/laptop starter page | Verify the public page and greeting route together, record evidence, and confirm collaborator access. |
| Before core implementation | Write the agreed request/response schema, error codes, circuit node shapes, units, and one worked response | Review the schema for form and SVG needs; identify any missing fields | Both agree on the contract before implementing dependent code. Keep examples labeled as fixtures until real server integration. |
| Phases 3–4: core | Build bounded engine, coverage checks, validation, and calculation endpoint | Build target form, API client, basic result cards, and SVG renderer against the agreed fixtures | Replace development fixtures with real responses, independently check the circuits, and verify the deployed core before advanced features. |
| Phase 5: advanced features | Lead Statistics and server enforcement of filters | Lead Search and Filter and presentation of agreed statistics | Both features work end to end on the deployed site and the evidence is recorded. |
| Phase 6: refinement | Benchmark search, investigate API failures, verify precision and resource handling | Refine mobile layout, accessibility, diagram readability, and request-state handling | Cross-review calculations and diagram wiring; fix and retest material defects. |
| Phases 7–8: acceptance/delivery | Execute API/math cases and explain backend/statistics in the video | Execute interface/filter/accessibility cases and explain frontend/filtering in the video | Finish all deployed evidence, share screenshots, record both speakers, and independently write and submit reports. |

Parallel work happens within the current permitted stage. It does not bypass the deployed verification gates. If the engine or topology proof runs long, Shawn can help with independent fixtures and coverage verification after the interface skeleton is ready. If diagram rendering runs long, Andrew can help validate circuit-to-layout examples after the API is stable. Keep correctness and integration ahead of optional polish.

### GitHub working agreement

1. Start a small task from an up-to-date `main` in each collaborator's own checkout. Use a short-lived branch such as `andrew/calculation-engine` or `shawn/calculator-form`.
2. Record the task's lead, files, acceptance criteria, and any dependency on the other person. Avoid bundling unrelated features into one branch.
3. Commit and push coherent, checked work to that task branch throughout the task. Automatic pushes do not mean merging unfinished work into `main`.
4. Open a pull request with the behavior change, relevant checks, and any pending deployed verification. Have the other member review before merging. Deployment evidence can be collected on an available preview or after merge; label which build was actually tested.
5. Fetch and integrate current remote changes before pushing or merging. Resolve routine compatible changes without overwriting work; pause for a project decision if a conflict changes intended behavior. Never force push or use `git reset`.
6. After merge, verify the resulting deployment as required by the phase, record its version/URL, and update the next task's starting point. Do not start the next gated stage on an unverified deployment.

The immediate joint task is Phases 0–2: confirm access, run the starter, establish the public deployment once publishing is authorized, and verify its greeting request. Then agree on the concrete API/circuit contract before dividing core implementation. This planning update does not mark those tasks as executed.

For every coherent milestone: run relevant checks, record actual evidence, commit only task files, fetch and inspect collaborator changes, integrate compatible work, push without force, and verify the resulting deployment when that phase requires it. Do not overwrite unrelated work. A deployment gate remains pending until observed even if the push succeeds.

Keep three genuinely successful Codex prompts and at least one real Codex error with how it was detected and fixed. Start recording immediately; never manufacture an error or retroactively invent test results.

## 8. Suggested calendar and priorities

This is a proposed schedule, not a claim about availability or completed work. The course deadline supplied in the assignment is Monday, December 21 at 11:59 PM; Canvas remains the place to confirm updates.

| Dates | Target milestone |
| --- | --- |
| Dec 3–4 | Setup, public minimal deployment, deployed greeting verification; Phases 0–2. |
| Dec 5–8 | Proven bounded engine and deployed working core; Phases 3–4. |
| Dec 9–11 | Both advanced features and three-result comparison; Phase 5. |
| Dec 12–14 | Responsive/accessibility refinement, performance checks, defect fixes; Phase 6. |
| Dec 15–17 | Complete deployed acceptance testing, documentation, screenshots, feature freeze; Phase 7. |
| Dec 18–19 | Record/check demo and complete individually written reports; Phase 8. |
| Dec 20 | Buffer for final corrections, working links, and submission checks. |
| Dec 21 | Submit and verify each student's Canvas delivery before the supplied deadline. |

If time becomes tight, remove optional exports or extra visual decoration first. Preserve mathematical correctness, topology coverage, server validation, readable schematics, both advanced features, deployed evidence, and submission requirements. A successful release gives a student circuits they can understand and trust, with clear limits and evidence that the application works.
