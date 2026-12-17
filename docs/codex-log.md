# Codex evidence log

Record real prompts, observed outcomes, and errors as they occur. This file is
shared evidence, not proof that either student personally wrote particular code.

## Prompt 1 — December 3, 2026

User prompt: "look at the build plan, and lets get started on my piece"

Clarification: the user selected "Andrew — engine, API, Statistics".

Observed outcome: Codex read the plan and repository rules, identified the
foundation gate before engine implementation, checked the running local starter,
confirmed public GitHub visibility, found the configured homepage, and received
HTTP 200 from the deployed page and greeting endpoint. Added a verification
register and updated README with the checked URL and pending manual evidence.
Andrew's calculator implementation has not started. This prompt produced useful
foundation evidence; it did not complete the user's entire implementation piece.

## Further prompts

Prompts 2 and 3 are recorded below. Historical pending statements describe
the evidence available on their original dates.

## Codex tool execution error — Git fetch permissions

Codex first ran `git fetch origin` without accounting for read-only sandbox access
to `.git`. It failed with `cannot open '.git/FETCH_HEAD': Permission denied`.
Detection: the command output explicitly reported the failure. Fix: rerun the
fetch through the environment's `require_escalated` mechanism, which succeeded;
then inspect the remote refs before branching. No reset or force push was used.
This is an observed workflow/tool error, not a calculator defect. Record any
future implementation errors separately with their own detection and retest.

## Tool limitations observed

- Git metadata writes require the environment's escalation mechanism; the fetch
  succeeded with that mechanism. No collaborator changes were found.
- Direct public HTTPS probes worked with network escalation.
- Browser controls reported no available browser. Phone/laptop rendering,
  JavaScript execution, and DevTools request evidence remain pending; direct HTTP
  checks are not replacements.

## Follow-up response evidence — December 3, 2026

Andrew supplied three real search results for the 1500-ohm example. Codex fetched
and integrated remote main's connected search commit `a0ac6d6` and independently
recalculated all three returned structures and percentage errors. Those values
matched. HTTP status, deployed commit, and visible result cards were not supplied.
The returned 990 ms duration is close to the configured 1,000 ms search limit;
further performance and coverage checks remain necessary.

Andrew subsequently confirmed "yes, i see three result cards". The browser
display step is now supported by user-reported evidence. HTTP status, deployed
commit, phone layout, and rendered diagram connectivity remain unverified.

Additional Codex error: after integrating the new interface, Codex still asked
Andrew to look for `/api/hello` on page load. Andrew's Network screenshot showed
only the document, stylesheet, and app script. Inspecting `public/app.js` showed
the interface instead calls `/api/calculate` when the form is submitted. Codex
corrected the instructions to use the target field and Find circuits button.
Its subsequent 503 expectation also became outdated when remote main gained
the connected search; the supplied successful response and latest source exposed
that change. Future verification instructions must follow the current caller.

## Prompt 2 — December 3, 2026

User prompt: "the site works for mobile.  whats next?"

Outcome: recorded user-reported phone usability, then began Andrew's backend
verification. Independent graph enumeration exposed incomplete graph coverage
in the earlier sorted-expression generator (17 single-value candidates rather
than 18). Replaced it with graph templates and graph-automorphism deduplication;
added an independent nodal solver, calculation/API checks, generation-time
resource guards, precision policy, benchmark, and API handoff documentation.
All 12 automated tests passed locally. Full-catalog searches measured about
9.5–15.7 ms locally. These checks are not deployed acceptance evidence.

This is a real implementation defect detected through an independent coverage
method, beyond the earlier tool/instruction errors. Regression checks compare
all unvalued topologies through four edges and independent two-value graph
counts. Remote main's SVG renderer (`c30331f`) was integrated without attributing
its contribution to either member; rendered connectivity and deployed
verification remain pending. Prompt 3 is
still pending; no third successful prompt has been invented.

## Preview evidence follow-up — December 10, 2026

Andrew supplied Vercel deployment details showing Ready / Preview for `e438903`,
then a screenshot of the calculator at the preview URL with three result cards
and SVG diagrams. The first diagram correctly shows a 1 kohm resistor in series
with two parallel 1 kohm resistors. The screenshot retains all catalog values,
maximum four resistors, and 5% error. Recorded a default-flow pass without
claiming the requested 1-kohm-only / maximum-three / 0% fixture had been run.
Review, further acceptance cases, and deployed timing remain pending.

## Direct deployed API evidence — December 10, 2026

Andrew ran the prepared browser-console script and reported "14/14 passed",
with a screenshot of all 14 passing rows at the immutable engine preview.
Recorded A01–A14 in TESTING.md, separating script-assisted API evidence from
manual form tests. The full-catalog request reported approximately 163.5 ms
search time and 232 ms request time. Expected invalid-request rejections were
400, 413 and 415. These are observed results, not predictions from local tests.

## Real schematic defect and fix — December 10, 2026

Andrew reported: "first two passed, the third test shows an incorrect resistor
layout", with screenshots of the 950-ohm/6%, 950-ohm/5%, and 250-ohm/four-resistor
cases. The first two verified approximation statistics and error filtering.
The third exposed overlapping resistor symbols in nested parallel diagrams.

Detection: a regression test ran the actual SVG renderer and found only three
distinct symbol positions for four resistors; two other geometry/connectivity
tests also failed before repair. Fix: flatten associative layout groups, center
parallel branches using their measured heights, and wire centered series groups
to their endpoints. All 15 local calculation/API/diagram tests then passed.
The deployed failure is retained as D15. Andrew subsequently reported "passed"
and supplied a new-preview screenshot with all four separate parallel resistors,
250 ohms and 0% error. This is recorded as D15-R1 on December 10; the original
failure remains in the log. Mixed-fixture/phone regression checks and review
remain pending.

## Network recovery evidence — December 10, 2026

Andrew supplied screenshots of Offline failure ("Failed to fetch", no cards)
and recovery (calculate HTTP 200, three qualifying results announced and the
best result card visible) on the fixed
preview, in responsive 400-by-704 emulation. Recorded D17 and D18 as passes.
The agent found the shared checkout on Shawn's layout branch with uncommitted
interface edits, so it used an isolated temporary worktree of Andrew's existing
branch to update only evidence documents. Shawn's branch/files were not changed.

## Keyboard-only preview evidence — December 10, 2026

Andrew explicitly reported calculating using only Tab, Space, Shift+Tab, Enter,
Up and Down. The screenshot shows target 1 kOhm, only 470 ohms selected, maximum
four, error 25%, with a correct 940-ohm / 6% / two-resistor best result and three
qualifying cards. Recorded D19 as a keyboard-operability pass, without claiming
screen-reader or complete visual-focus verification. This evidence update was
made in Andrew's isolated checkout, preserving Shawn's separate layout branch.
This is another real Codex-assisted defect/fix example, not an invented failure.

Andrew subsequently confirmed both requested regressions with "check, also check
for phone test". The desktop screenshot verifies the exact 1500-ohm mixed case
with maximum three and 0% error on the fixed preview. The phone result is recorded
as user-reported because no phone screenshot was attached. TESTING.md D03-R1 and
D16 preserve that evidence distinction; review and remaining acceptance work
remain pending.

## Palette and circuit viewer prompt - December 10, 2026

User asked to try the supplied warm gray/orange scheme, place boxes 01/02 on
the left, and keep box 03 on the right with a button to toggle schematics.
Implemented a responsive two-column layout, sticky results panel, and
Previous/Next circuit navigation with an announced position counter. The
local 18-test suite passes, including three new actual-handler viewer checks.
Visual/deployed confirmation remains pending because no browser was connected.

## Layout sizing correction - December 10, 2026

The user supplied normal/80%-zoom screenshots showing that the first layout
still required scrolling to reach calculate/reset, and requested top navigation
in box 03. The initial spacing and unbounded SVG height did not meet the desired
fit. Corrected with a compact desktop form, smaller spacing, sticky action bar,
viewport-bounded diagram height, and navigation above the cards. All 18 local
regression checks pass; visual verification on the new preview remains pending.

## Junction-marker defect - December 10, 2026

Andrew identified a dot on the right rail between two 10-ohm resistors that
should mark the left split from a 1-megohm resistor. A dedicated regression
reproduced the missing left dot while existing connectivity tests still passed,
distinguishing marker placement from a calculation/wiring defect. Changed dot
placement to derive actual three-or-more-direction wire joins after rendering,
instead of using nested group endpoints. All 19 local tests pass after the fix;
deployed retest is pending. Used an isolated branch based on the current layout
to preserve Shawn's ongoing work; the five-resistor extension remains deferred.

## Repetitive alternatives — December 10, 2026

Andrew supplied two 123456-ohm result screenshots where options 2 and 3 used
identical resistor values and only swapped two series components, asking for
new circuits using different values. Three regression tests reproduced the
unhelpful repetition. Changed result selection to the best circuit per distinct
set of resistor values, followed by the best three set representatives. Repeated
values within a circuit remain allowed; fewer qualifying sets yield fewer cards.
All 24 local engine/API/SVG/navigation tests pass, including independent grouped
best-match comparisons. Local output now replaces the duplicate 10-ohm variant
with a qualifying 100-ohm alternative. Deployed retest and peer review are pending.

## Unhelpful extra-component variants — December 10, 2026

Andrew reported that the 687-ohm alternatives add 10/100-ohm resistors to the
best circuit, increasing component count and worsening accuracy. A regression
confirmed three results where the requested behavior is one. Added a final
shortlist filter that removes worse/equal-error strict component-multiset
extensions, without filling their slots again. Added parts remain eligible when
they improve accuracy. Updated independent result-selection oracles and the
browser API utility for the new result counts. All 26 local tests pass; the
deployed retest is pending. Original evidence and prior selection-rule history
are retained.

## Missing simple alternative — December 10, 2026

Andrew asked why a valid 470+220-ohm series network was missing from a 687-ohm
search. The previous fix pruned a three-candidate accuracy shortlist without
looking further; it therefore missed useful low-component options. A regression
reproduced one result instead of the requested meaningful alternatives. Replaced
that policy with best accuracy first, then count-first searches over remaining
eligible candidates, retaining different value sets and suppressing worse
extra-part copies. The result now includes 690 ohms at 0.436681...% error using
two parts, alongside the accurate three-part match and a simpler two-part
parallel option. All 27 local tests pass; deployed retest is pending. Historical
failures, prior policy evidence and pending peer review remain recorded.

## Catalog expansion — December 10, 2026

Andrew requested 1 ohm, 220 kohms, 470 kohms and 2.2 megohms. Added them to the
browser and a shared server/engine catalog, updating counts, validation, test
utility and documentation. All 31 local tests pass, including new-value exact
API requests, all-16 default selection, four-component extremes and full-catalog
resource checks. A local dry run of the updated console utility passed 14/14.

Measurements showed a complete 16-value pass needs 737808 assignments and three
passes can need 2213424. Raised the work cap to 2.5 million. Loaded local timing
reached approximately 924 ms, so the shared time ceiling is now two seconds.
The four-resistor cap and target bounds are unchanged. Deployed visual/timing
verification and peer review remain pending; earlier catalog evidence is retained.

## Circuit equations — December 10, 2026

Andrew asked to add an equation below every circuit description, using + for
series and // for parallel. Implemented a recursive compact formatter from the
same API circuit tree, grouping mixed operators, flattening same-type nesting,
and preserving input/order. Added a visible operator/unit legend and wrapping
styles. The supplied schematic has a 2.2-megohm component, so its expression
correctly shows `(2.2k//2.2M) + (4.7k//1M)`.

Two focused UI tests cover nine notation/grouping fixtures and navigation among
three cards; all 34 local tests pass. Deployed visual/phone confirmation remains
pending. The isolated task branch preserves the current target boundary and
catalog/layout changes; no server computation or API schema was modified.

## Prompt 3 — final report readiness, December 17, 2026

User prompt: "the video was recorded, is there anything else that needs to be
done before we write the final project report?" Follow-up authorization:
"ok, go for it".

Outcome: audited delivery records, fetched current main and discovered newer
production API/filter/phone/laptop evidence than the initial checkout contained.
Reran all 35 local tests successfully and all 14 production API checks, recorded
raw responses and public-resource checks, corrected the stale README target
minimum from 0.1 to 0.2 ohms and outdated deployment wording, and created a
shared report evidence checklist. No individually submitted report was written.
Video playback, screenshots and clean npm installation remain unverified.

Observed Codex error: the first readiness answer used the stale layout branch
and described already-recorded production checks as still outstanding. Detection:
fetching and reading current main exposed December 17 passing evidence. Fix:
corrected the assessment, based the audit on `9e5f823`, preserved historical
entries, and added a current evidence index. This is an evidence-review error,
not a newly discovered calculator defect.
