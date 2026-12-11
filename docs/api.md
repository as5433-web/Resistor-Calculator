# Calculation API handoff

This describes the implemented contract on `andrew/engine-verification` for
Andrew/Shawn cross-review. Fourteen API checks passed against preview build
`e438903` on December 10, 2026; see TESTING.md A01–A14. Joint review and full
production acceptance remain pending.

`POST /api/calculate`, `Content-Type: application/json`, maximum 4 KiB body:

```json
{
  "targetOhms": 1500,
  "enabledValues": [1000],
  "maxResistors": 3,
  "maxErrorPercent": 0
}
```

All fields are required JSON numbers/arrays, with no unit strings. Target bounds
are 0.1–10,000,000 ohms. Select 1–12 distinct values from the approved catalog.
Maximum count is an integer 1–4; error allowance is 0–25%. Repeated use of enabled
values in a circuit is unlimited. UI defaults remain all values, four resistors,
and 5%; callers must still supply them explicitly.

HTTP 200 contains `results` (0–3), a readable `message`, and `search` metadata:
`candidatesChecked` (unique valued graphs), `assignmentsChecked` (including
symmetry duplicates), and `durationMs` (server search time, not network latency).
No match is an empty result array after a completed search.

Every result has:

- `canonicalId`: opaque stable identity for that component-valued graph; do not
  parse it or assume the earlier `series(...)` ID format.
- `circuit`: resistor `{ "type": "resistor", "ohms": 1000 }` or a series/parallel
  group `{ "type": "series", "children": [...] }`. Groups may be nested and
  binary. Draw series in the supplied order, parallel children between shared
  terminals. Values and connectivity come from this structure.
- `equivalentResistanceOhms`, `resistorCount`, `errorPercent`: unrounded server
  statistics; format for display without changing ranking/qualification.
- `components`: one ohm value per resistor, including repeated values; group
  quantities for a component list if desired.

Compare circuits by unrounded absolute percentage error, then fewer resistors,
then opaque identifier. Return the best qualifying circuit for each distinct
set of resistor values, then the best three representatives. Ignore order and
quantities when comparing value sets: [1000] and [1000,1000] belong to one set;
[1000,10000] belongs to another. A restricted selection can therefore return
one result even if many topologies qualify. After choosing the top three value-set
representatives, remove an option if it contains every component/quantity of
another shortlisted option, uses more resistors, and has equal or worse unrounded
error. Do not refill removed slots with lower-ranked alternatives. This compares
component count and accuracy, not actual component prices. Improved accuracy or
a genuinely different parts combination can justify an alternative. Graph canonical IDs still identify
the actual circuit; no API field is removed or added for this selection policy.
Equivalent resistance alone does not define uniqueness. Real resistor
manufacturing tolerance and power ratings are outside these statistics. See
[coverage and numerical precision](topology-coverage.md).

Errors consistently use `{"error":{"code":"…","message":"…"}}`. Expected
statuses: 400 invalid/malformed input; 413 oversized body; 415 unsupported content
type; 503 `SEARCH_LIMIT` if interrupted; 500 generic unexpected failure. Never
display an interrupted search as a successful no-match result. Error-code strings
for field validation are defined in `server.js`; use the readable message in the
client. No stack trace is returned.

`GET /api/hello` remains a greeting example. The current page calls only the
calculation route on form submission, so no greeting request appears on load.
