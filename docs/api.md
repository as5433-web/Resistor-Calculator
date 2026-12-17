# Calculation API handoff

This describes the implemented calculation contract, integrated into main.
All 14 production API checks passed on December 17, 2026, including the
empty-JSON-body regression. See TESTING.md for dated evidence and separate
manual browser checks; HTTP checks do not establish complete UI acceptance.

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
are 0.2–10,000,000 ohms. Select 1–16 distinct values from the approved catalog,
including the December 10 additions 1, 220000, 470000, and 2200000 ohms.
Maximum count is an integer 1–4; error allowance is 0–25%. Repeated use of enabled
values in a circuit is unlimited. UI defaults remain all values, four resistors,
and 5%; callers must still supply them explicitly.

HTTP 200 contains `results` (0–3), a readable `message`, and `search` metadata:
`candidatesChecked` (unique valued graphs in the complete first pass),
`assignmentsChecked` (all passes including symmetry duplicates), `searchPasses`
(1–3), and `durationMs` (whole server search time, not network latency).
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

The browser derives a compact equation from `circuit` below the prose description.
It uses + for series, // for parallel, k/M component prefixes, and parentheses
where the connection type changes. Adjacent same-type groups are flattened for
readability, preserving component order and data. The expression is display
notation, not an additional API field or a separate calculation engine.

The first result minimizes unrounded error, then count, then canonical ID.
Each subsequent option minimizes resistor count, then error, then ID, across
the remaining qualifying search space. Skip a candidate if its distinct value
set matches a selected option, or if it contains every part/quantity of a selected
option, has more components, and is no more accurate. Ignore order and quantities
only for the value-set comparison; multiset extension checks respect quantities.
For example, [1000] and [1000,1000] share one value set; [1000,10000] is different.
At most three results are returned, with fewer when no further useful options
exist. The search does not stop at three accuracy-only candidates. This compares
component count and accuracy, not purchase prices. Graph canonical IDs still identify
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
