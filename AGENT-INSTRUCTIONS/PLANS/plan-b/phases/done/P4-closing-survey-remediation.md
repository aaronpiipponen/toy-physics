## Phase P4 - Closing survey remediation

**Gate level:** standard.
**Status:** done.

**Contract:**
- `polygonPolygonContact(first, second)` in `js/sat.js` computes each axis overlap as `Math.min(intervalA.max - intervalB.min, intervalB.max - intervalA.min)`, the separation depth along the axis for both partial overlap and containment. Partial-overlap results, the separation check, best-axis selection, normal direction, clipping, point filtering and `satContact` ordering are unchanged. A half-size-40 square at `(100, 100)` containing a half-size-10 square at `(110, 100)` reports normal `(1, 0)`, penetration `40` and points on the inner left edge at `x = 100`.
- `check.mjs` adds inline contained-square assertions in both `satContact` argument orders after the adjacent-square block, proving the normal, penetration, ordered `a` and `b`, one or two points on the inner left edge and the reversed-argument branch. Zero new test functions are added and every existing assertion remains.
- `docs/bodies.md` states the polygon caller precondition (convex local vertices around the body centroid in clockwise canvas order, copied unchanged by the maker), the signed-area consequence (counterclockwise vertices produce negative mass and inertia), the accurate wall response (`Math.abs` and `-Math.abs` horizontal velocity away from each side wall), the complete floor-contact mechanics (damping, gravity, floor friction and restitution, bounce with the under-1 speed zeroing, and horizontal and angular velocity scaled by `1 - 0.4`) and positive broadphase wording.
- The `makePolygon` doc comment in `js/bodies.js` and the `findCandidatePairs` doc comment in `js/hash.js` carry the matching caller-precondition, signed-area and shared-cell membership wording. Both function bodies are unchanged.
- `docs/requirements.md` items 19, 21 and 25 match current behavior: item 19 names polygon, circle and mixed circle-polygon pairs; item 21 scopes material-pair values to body-to-body contacts and states floor friction `0.4` and restitution `0.2`; item 25 states the `2` world-units-per-second linear and `0.05` radians-per-second angular wake thresholds. No other requirements item and no other `docs/` page changes.
- `AGENT-INSTRUCTIONS/PLANS/plan-b/autonomous-decisions.md` item 1 records the B1 to B3 body-side `js/world.js` edits and their undo, edited in the shared workspace root and not committed from the worktree.
- `js/world.js`, `js/vec2.js`, the `AGENT-INSTRUCTIONS/LOCAL/project.md` repository map and the `check.mjs` seed assertion are untouched.

**Invariants later phases depend on:**
- `satContact(a, b)` keeps its signature and contact shape `{ a, b, normal, penetration, points }` with `a.id < b.id`, `normal` a unit vector from `a` toward `b`, and `penetration` the separation depth along `normal` including containment.
- `makePolygon` performs no convexity, recentering or winding validation; callers supply convex clockwise local vertices around the body centroid. Counterclockwise vertices produce negative mass and inertia.
- `check.mjs` inline assertions cover the contained square in both argument orders; no new test functions were introduced, so the plan's test budget remains within the B1 to B3 cap of three.
- Floor contact uses friction `0.4` and restitution `0.2`, side walls set horizontal velocity away from the wall, and sleeping bodies wake on contact with an awake body above linear speed `2` or absolute angular speed `0.05`.
- The browser load gate proves the page still loads at desktop width `1280x800` and phone width `390x844`; the `UT` stories exercise the opening circles falling and coming to rest on the floor on screen.
