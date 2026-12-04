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

## Prompts 2 and 3

Pending future successful prompts. No examples invented.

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
