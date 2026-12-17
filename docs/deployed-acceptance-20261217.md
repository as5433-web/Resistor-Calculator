# Deployment acceptance record

Target URL: https://resistor-calculator-nu.vercel.app/

The outcomes below were reported by Shawn after running the listed checks on the deployed site on December 17, 2026. The deployed build identifier and screenshots were not supplied, so neither is claimed here. “Passed” means user-reported; it has not been independently observed in this session.

| ID | Item under test | Steps | Expected result | Actual result | Date / evidence |
| --- | --- | --- | --- | --- | --- |
| T15 | Exact mixed network and schematic | Set target to 1,500 Ω; enable only 1 kΩ; max resistors 3; error 0%; calculate. | One exact three-resistor result: one 1 kΩ in series with two 1 kΩ in parallel; 0% error; schematic shown. | User reported the outcome matched expectations. Detailed screenshot or response capture was not supplied. | 2026-12-17; user report; deployed URL above; build ID unknown. |
| T17 | No-match response | Set target to 123 Ω; enable only 1 kΩ; max resistors 1; error 0%; calculate. | Clear no-match message and no result cards. | User reported the outcome matched expectations. Detailed screenshot or response capture was not supplied. | 2026-12-17; user report; deployed URL above; build ID unknown. |
| T08a | Clear all catalog values | Activate Clear all. | Selection count becomes 0 of 12; empty selection is visibly identified and cannot produce a calculation. | User reported the outcome matched expectations. Detailed screenshot or response capture was not supplied. | 2026-12-17; user report; deployed URL above; build ID unknown. |
| T08b | Select all catalog values | Activate Select all. | All 12 approved values become checked and count reads 12 of 12. | User reported the outcome matched expectations. Detailed screenshot or response capture was not supplied. | 2026-12-17; user report; deployed URL above; build ID unknown. |
| T08c | Reset defaults | Change selections/settings, then activate Reset defaults. | Target and settings return to initial defaults, including all catalog values, max 4, and 5% error. | User reported the outcome matched expectations. Detailed screenshot or response capture was not supplied. | 2026-12-17; user report; deployed URL above; build ID unknown. |

## Pending deployed checks

These remain pending; no result is inferred from the five user-reported checks above.

| ID | Item under test | Steps | Expected result | Actual result |
| --- | --- | --- | --- | --- |
| T01 | Laptop page load and refresh | Open the deployed URL on a laptop and refresh. | Page and static assets load without errors. | Pending. |
| T02 | Phone layout | Open the page and test controls, results, and errors at phone size. | Page remains readable and operable. | Pending. |
| T03 | Greeting route | Request `/api/hello` while retained. | JSON greeting responds and the page displays it if still called. | Pending; route retention/caller status needs confirmation. |
| T04 | Target units | Calculate equivalent targets entered in Ω, kΩ, and MΩ. | Each unit converts to the same ohm request and equivalent result. | Pending. |
| T05 | Target validation | Try blank, zero, negative, partial, wrong-type, and out-of-range values including bounds. | Invalid targets are rejected clearly; valid bounds are handled as documented. | Pending. |
| T06 | Resistor-count filter | Try max counts 1, 2, 3, and 4, including the default. | No result exceeds the chosen count; default is 4. | Pending. |
| T07 | Resistor-count validation | Submit missing, fractional, wrong-type, zero, and above-four counts to the API. | Invalid counts receive controlled validation errors. | Pending. |
| T09 | Catalog API validation | Submit empty, duplicate, wrong-shape, and noncatalog selections to the API. | Invalid catalog selections are rejected. | Pending. |
| T10 | Error filter | Check default 5%, then 0%, 25%, and a boundary match. | Only networks within the selected allowance appear. | Pending. |
| T11 | Error validation | Submit negative, above-25, missing, and wrong-type allowances. | Invalid error limits receive controlled validation errors. | Pending. |
| T12 | One-resistor exact fixture | Target 1,000 Ω; only 1 kΩ enabled; max 1; error 0%. | One exact one-resistor result. | Pending. |
| T13 | Series fixture | Target 2,000 Ω; only 1 kΩ enabled; max 2; error 0%. | Two 1 kΩ resistors in series. | Pending. |
| T14 | Parallel fixture | Target 500 Ω; only 1 kΩ enabled; max 2; error 0%. | Two 1 kΩ resistors in parallel. | Pending. |
| T16 | Four-resistor/repeated values | Use a fixture requiring four components and repeated values. | Returned circuit uses allowed values and no more than four components. | Pending. |
| T18 | Result count, uniqueness, and order | Submit cases with more than three matches; repeat the same request. | At most three unique networks, in stable ranking order; fewer matches are not fabricated. | Pending. |
| T19 | Request parsing and size limit | Send empty, malformed, missing-field, wrong-root-type, and oversized bodies. | Controlled 400 or 413 responses. | Pending. |
| T20 | Content type and visible API errors | Send an unsupported content type and trigger a validation error in the UI. | 415 response and clear user-facing error. | Pending. |
| T21 | Failure and stale response states | Test network failure, rapid repeat submission, and input changes during a request. | Errors are clear and stale results do not replace current state. | Pending. |
| T22 | Keyboard and diagram accessibility | Navigate with keyboard; inspect labels, focus, live feedback, zoom, and diagram alternatives. | Controls and results remain usable and understandable. | Pending. |
| T23 | Statistics accuracy | Independently calculate returned equivalent values and percentage errors. | Displayed statistics agree before rounding and honor error boundaries. | Pending. |
| T24 | Search resource limits | Measure full-catalog/no-match request and exercise controlled budget exhaustion locally. | Complete searches meet documented limits; interrupted searches return 503, never no-match. | Pending. |
| T25 | Route coverage | Exercise each retained route with valid and invalid requests. | Every retained route has valid and invalid request coverage. | Pending. |
| T26 | Deployment after final push | Confirm deployment corresponds to the latest push and run smoke checks. | Latest build is live and passes essential checks. | Pending; deployed build ID not supplied. |
