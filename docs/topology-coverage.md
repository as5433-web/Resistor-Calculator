# Search topology coverage

The current generator builds resistor leaves and recursively combines two smaller networks in series or parallel. It flattens adjacent groups of the same type and sorts children to canonicalize operand order. Repeated values are allowed. Results are unique by this canonical series/parallel expression, rather than by equivalent resistance alone.

The supported component cap is four. Connected two-terminal resistor graphs with at most four edges are series-parallel reducible; the smallest two-terminal obstruction (a Wheatstone bridge) needs five edges. The recursive split enumerates every binary series/parallel composition up to the selected component count. It therefore covers the currently supported graph scope, including mixed networks. A future increase above four components requires a new graph-coverage review and must not rely on this statement.

The engine ranks qualifying circuits by percentage error, then resistor count, then canonical identifier. It returns at most three. Equivalent resistance is evaluated recursively using the standard series sum and parallel reciprocal sum. Percentage error is `100 * abs(actual - target) / target`.

Each request is limited to 1,000,000 unique circuit candidates and 1,000 ms of search time. If either limit is reached before the search completes, the API returns HTTP 503 with `SEARCH_LIMIT`; this is not reported as an exhaustive no-match result. Catalog selection remains limited to the 12 approved values, and each circuit remains limited to four resistors.

Coverage description is based on the recursive construction and the four-edge bound. Independent automated graph-isomorphism comparison has not yet been run, so this document does not claim independent graph-enumeration verification.
