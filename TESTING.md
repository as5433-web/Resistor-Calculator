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

All rows are unexecuted. Record actual results, date, deployed URL/commit, tester,
and screenshot or Network evidence when performed. Do not count F01–F09 toward
the assignment's minimum of 12 manually executed deployed cases.

| ID | Item | Steps | Expected | Actual |
| --- | --- | --- | --- | --- |
| F10 | Clean local installation/start | Make Node/npm available; install from package-lock with `npm ci`; run `npm start` using a free port 3000; open the page. | Installation succeeds and the documented starter runs. | PENDING; do not stop an existing server without coordinating. |
| F11 | Laptop page / deployed | Open public URL on laptop; inspect page; refresh directly. | Readable page, successful refresh, greeting appears. | PENDING; browser automation reported no available browser. |
| F12 | Phone page / deployed | Open public URL on phone; inspect and refresh. | Readable heading/status, no horizontal overflow, greeting appears. | PENDING. |
| F13 | Browser → Express → browser / deployed | Open DevTools Network, reload, inspect `GET /api/hello` status/body and visible greeting. | 200, expected JSON, greeting visibly replaces loading message. | PENDING; HTTP success alone does not pass this gate. |
| F14 | Connection failure / deployed | Block `/api/hello` in browser developer tools and reload; then unblock and reload. | Helpful failure message; greeting recovers after unblocking. | PENDING. |
| F17 | Automatic redeploy / Vercel | Observe a subsequent approved push to the configured deployment branch; match deployment commit and recheck page/route. | GitHub push triggers a successful deployment of that commit. | PENDING; pushing this task branch does not prove production redeployment. |

Phases 1–2 remain open until manual deployed observations are recorded. Core
implementation has not started. Before dependent code, Andrew and Shawn must
also agree on request/response schema and circuit shapes per BUILD_PLAN.md.

## Calculator acceptance register

The planned T01–T26 cases in [BUILD_PLAN.md](BUILD_PLAN.md#6-acceptance-test-plan)
remain unexecuted. Expand each grouped case into concrete steps, expected and
actual results, date, deployed version/URL, and evidence as the relevant feature
is implemented. Cover every form/input, every retained route with valid and
invalid requests, phone layouts, both advanced features, malformed/empty/oversized
requests, no solution, and topology/performance limits. Record failures and
retests without replacing their original history. At least 12 cases must actually
be executed manually on the deployed application before submission.
