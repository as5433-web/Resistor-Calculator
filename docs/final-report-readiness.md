# Final report readiness — December 17, 2026

The reports can be started now. No additional feature work is identified by
this audit. Resolve the evidence gaps below before claiming full acceptance
or submitting. This is shared reference material, not either student's report.

Repository: https://github.com/as5433-web/Resistor-Calculator

Application: https://resistor-calculator-nu.vercel.app/

Demo video: [Google Drive recording](https://drive.google.com/file/d/1G9nfOX2q_c0fNp-o7hRlHnWCTSDgb5BI/view?usp=sharing),
supplied by the user on December 17. The initial unauthenticated request returned
401, but the follow-up returned 200 and allowed the MP4 to be downloaded and
decoded. The recording is 6:22 at 1920×1200 with an audio track. See the
[timestamped visual review](demo-review.md). The review could inspect frames,
but could not listen to narration or confirm both speakers.
The user subsequently accepted the video as final ("video is fine") and asked
to begin the report. Video acceptance is user-confirmed; the frame-review
limitations remain part of the historical evidence.

## Verified evidence available

| Material | Evidence and limits |
| --- | --- |
| Local correctness and validation | December 17 rerun: 35/35 tests passed on inspected main `9e5f823`, using VS Code's bundled Node and existing node_modules. Includes independent graph/nodal checks, API validation, SVG connectivity, equations and UI-handler fixtures. This is not a clean install or a browser visual test. |
| Production API | Fresh December 17 run: 14/14 passed, including exact/mixed results, full catalog, no match, validation, empty/malformed/oversized JSON and unsupported media type. Raw results: [HTTP evidence](final-readiness-http-20261217.json). |
| Public resources | Same run: `/`, `/app.js`, `/styles.css`, `/diagram.js` and `/api/hello` returned 200. HTTP success does not prove browser rendering. |
| Manual tests | [TESTING.md](../TESTING.md) preserves more than 12 passing manual preview cases and December 17 production series/parallel/mixed/count-filter evidence. Keep dates, tester, user-report labels and build limitations when citing them. |
| Filters and responsive use | TESTING.md SH01–SH09 records December 17 filter/default/boundary checks and user-reported phone/laptop passes. Device sizes and final screenshots were not supplied. |
| Codex examples | [Codex log](codex-log.md): numbered prompts 1–3, plus actual graph-coverage, missing-alternative and diagram defects with detection/fix history. Do not present planned ownership as proof of personal contributions. |
| API/math explanation | [API contract](api.md), [topology coverage](topology-coverage.md), and source files listed below. |

The fresh HTTP probe began at 2:55 PM America/New_York. Full-catalog search
reported about 266 ms server time on one request; this is not a performance
guarantee. `9e5f823` identifies inspected main, not a SHA disclosed by production.
Earlier deployment-status evidence remains in TESTING.md.

## Finish before submission

- Video accepted by the user on December 17. Use the supplied Drive link in
  the individual reports and retain the timestamped review as supporting evidence.
- Save actual phone and laptop screenshots for both reports, with viewport or
  device details. Include controls, a readable schematic/statistics/equation,
  and a DevTools request/response capture. No browser was connected during this
  audit, so no new screenshots or manual retests were produced.
- Review remaining acceptance coverage against BUILD_PLAN.md T01–T26. Older
  pending entries are historical, but later passes only close the behavior
  they actually cover. Explicit final checks still worth recording include
  unit equivalence, Select all/Clear all/Reset with 16 values, the four newly
  added values, 687-ohm useful alternatives, 6875-ohm mixed equations and
  junction readability, rapid submissions, zoom/focus and retained-route
  invalid requests. Record failures and retests rather than assuming passes.
- Verify a clean `npm ci` and `npm start` using a standalone Node/npm install.
  Neither command is available in this audit shell; bundled Node tests with
  existing dependencies do not close that setup check.
- Confirm the final production deployment source in Vercel after the final
  reviewed merge, automatic deployment and essential smoke checks. This task
  uses a documentation branch; pushing it does not merge it into main.
- Confirm actual individual contributions with each other, and verify the
  current deadline in Canvas. Supplied course deadline: December 21, 11:59 PM.

## Individual report checklist

Andrew's working draft: [andrew-final-report-draft.md](andrew-final-report-draft.md).
Andrew confirmed leading the engine, API/server validation, Statistics and
backend testing, and covering the intro, intended users, software and visuals
in the video. The draft still needs his own wording/review and report screenshots.

Each student writes and submits their own prose. Shared screenshots, diagrams
and test evidence may be used. Start each report with repository URL,
application URL and demo video link, then cover:

1. Application purpose, intended users and supported scope.
2. One real browser-to-server-and-back request, with filenames: form in
   `public/index.html`; submit handler and unit conversion in `public/app.js`;
   `POST /api/calculate` validation in `server.js`; search in `lib/search.js`,
   catalog in `lib/catalog.js` and circuit mathematics in `lib/circuits.js`;
   JSON displayed by `public/app.js` and SVG rendered by `public/diagram.js`.
3. Both advanced features: Statistics and Search and Filter. Describe actual
   contributions separately from the planned ownership table in AGENTS.md.
4. Executed tests, expected/actual results, real failures, fixes and retests.
   Distinguish local tests, direct HTTP probes and manual deployed observations.
5. At least three successful Codex prompt examples and one real error, including
   how it was detected and fixed. Use the log; do not invent dialogue.
6. Limitations and future work: fixed catalog, four components per circuit,
   unlimited quantities, 0.2 Ω–10 MΩ targets, 0–25% allowance and bounded search.
   Statistics use nominal resistance, not manufacturing tolerance/power ratings.
   Capacitance and inductance are unimplemented optional future scope.
7. Actual individual contributions, phone/laptop screenshots and references
   for tools, documentation and any external material used.

Check all links and each student's Canvas submission independently.
