## Phase B4 - Survey remediation: contact geometry

**Status:** active.
**Depends on:** B3 (done, `phases/done/B3-impulse-solver-friction-and-stacks.md`) and B2 (done, `phases/done/B2-spatial-hash-and-sat-contacts.md`).
**Scope:** The accepted items from `findings/closing-survey-2026-12-16.md` Findings for remediation 1 to 8: face support points at the face midpoint, escape penetration as reported depth, the circle-polygon axis from the closest point on the polygon boundary, normal orientation when the center-delta dot is 0, own-property material validation in both makers, `wakeBody` called in `stepRigidBodies`, the named assertions in `check.mjs`, and the named wording fixes in `js/world.js` and `docs/bodies.md`. The survey note's user-review list is out of scope: no solver slot move, no sleeping-cost change, no wake-threshold change, no floor-spin or floor-material change, no midpoint rule for over-wide bodies, and no maker precondition validation beyond finding 5.
**Gate level:** standard - bounded runtime behavior in the collision narrowphase, the makers and one duplicated wake path, with no security, data-access or cross-package contract change.
**Simplicity statement:** The phase changes no signature, settings key, stored shape or step order, and adds no seam. It does not handle non-convex polygons, uncentered polygon points, or non-positive radius or density, which stay caller preconditions stated in `docs/bodies.md`; unknown material names and zero polygon area keep raising the existing clear errors before an `id` is consumed. Deleted behavior: the first-corner support point for a face, projection-overlap length as depth, the closest-vertex circle-polygon axis, the winding-determined normal sign at a zero center-delta dot, the inherited-name material acceptance, and the two duplicated wake assignments in `stepRigidBodies`.

**Current state (verified):**
- `js/collision.js`, `support(outline, direction)` (line 108) - for a polygon it returns the first point attaining the maximum dot product, so a head-on face contact uses a face corner as the support point.
- `js/collision.js`, `testAxes(a, b, outlineA, outlineB, axes)` (line 145) - the winning depth is the projection-intersection length `Math.min(projA.max, projB.max) - Math.max(projA.min, projB.min)` on the best axis, so a contained body reports the overlap length instead of the escape penetration.
- `js/collision.js`, `makeContact(a, b, outlineA, outlineB, axis, depth)` (line 128) - the normal flips only when `dot(normal, sub(outlineCenter(outlineB), outlineCenter(outlineA))) < 0`; at a dot of 0 the axis sign from `edgeNormals` stands.
- `js/collision.js`, `pairContact(a, b)` circle-polygon branch (line 185) - the extra axis runs from the closest polygon vertex to the circle center.
- `js/collision.js`, `solveContacts(world, dt)` (line 216) - four passes, each calling `findContacts(world.bodies)` fresh (line 234), waking a sleeping body through `wakeBody` (lines 237 to 238) when the other body moves faster than 20 units per second, then applying positional correction by the full reported depth split by inverse mass.
- `js/bodies.js`, `makeFallingCircle(world, position, radius, density = 1, material = "default")` (line 7) and `makePolygon(world, position, points, density = 1, material = "default")` (line 34) - both validate material with `MATERIALS[material] === undefined` (lines 8 and 35), which accepts inherited names such as `"toString"` and `"constructor"`.
- `js/bodies.js`, `wakeBody(body)` (line 96) - sets `body.sleeping = false` and `body.restTimer = 0`. `stepRigidBodies(world, dt)` (line 102) duplicates those two assignments for the grab target (lines 104 to 107) instead of calling it.
- `check.mjs` - top-level assertion blocks with no per-behavior test functions. The square SAT block asserts depth, normal and `point.x` but never `point.y` (lines 162 to 178). The off-center block is head-on (both squares on `y = 100`) and asserts only that some angular velocity exceeds 0.01 (lines 220 to 230). The circle impulse block asserts the tangential relative velocity only as below the initial 50 and never asserts the pre-solve circle-circle contact (lines 200 to 219). Wake-on-contact, unknown-material throw, right-wall contact and multi-pair ordering have no block.
- `js/world.js`, `createOpeningState(world)` doc comment (line 34) - still says "falling circles" although the makers there build rigid circles.
- `docs/bodies.md` - line 29 states the positional correction only for "the pass that reports the depth"; line 35 states that a contact point on the line of centers produces no angular change; line 65 attributes the wall clamp to the body step ("The wall and floor clamps in the body step wake no sleeping body either"); the polygon paragraph at line 9 does not state that polygon points are centered on the origin; line 21 states the material check without the own-entry rule.
- Frozen contracts: B2 froze transient contacts `{ a, b, normal, depth, point }` with `normal` from `a` toward `b`, depth 0 included; B3 froze the maker error text `unknown material <name>` before `id` consumption, `wakeBody` clearing both fields, and the four-pass solver. This phase keeps all of those texts and shapes.

**Read first (do not invent):**
- `js/collision.js` - `support` (line 108), `makeContact` (line 128), `testAxes` (line 145), `pairContact` (line 162) and `solveContacts` (line 216), plus the `outlineCenter` (line 67), `edgeNormals` (line 79) and `project` (line 92) helpers they use. No signature changes.
- `js/bodies.js` - `MATERIALS` (line 4), both makers (lines 7 and 34), `wakeBody` (line 96) and `stepRigidBodies` (line 102).
- `js/vec2.js` - `sub`, `scale`, `dot`, `length` (lines 2 to 20), the only vector helpers the narrowphase edits may use. This file does not change.
- `check.mjs` - the blocks named in Current state; blocks are adapted or added in place, zero new test functions.
- `docs/bodies.md` - Materials (line 21), Collision (lines 25, 29 and 35) and Resizing and erasing (line 65), edited in this same change.
- `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` - the binding text rules for every prose edit in step 9 and the `js/world.js` comment in step 8.
- `AGENT-INSTRUCTIONS/PLANS/plan-b/findings/closing-survey-2026-12-16.md` - findings 1 to 8 are the scope; the user-review list after finding 8 is explicitly not scope.

**Build plan:**
1. `js/collision.js`, `support(outline, direction)` - for a polygon outline, collect every point whose dot product with `direction` is within `1e-9` of the maximum dot product and return their average `{ x, y }`. A vertex support returns that vertex unchanged. The circle branch does not change. `makeContact` keeps averaging the two support points.
2. `js/collision.js`, `testAxes(a, b, outlineA, outlineB, axes)` - keep the separation return and the strict `<` best-axis selection, but score each axis by escape penetration on that axis, `Math.min(projA.max - projB.min, projB.max - projA.min)`, and pass that value as the contact depth. Partial overlap gives the same value as before; a contained interval gives the distance to the nearer exit. Touching pairs still report depth 0.
3. `js/collision.js`, `makeContact(a, b, outlineA, outlineB, axis, depth)` - keep the flip for a center-delta dot below 0. Add the dot-equal-to-0 case: project both outlines on `axis` with the existing `project` helper, and flip the normal when `projA.max - projB.min > projB.max - projA.min`, so the normal points along the smaller escape direction. No other orientation case changes.
4. `js/collision.js`, `pairContact(a, b)` circle-polygon branch - replace the closest-vertex scan with a closest-point-on-boundary scan. For each polygon edge from point `p` to the next point `q`, compute `t = dot(sub(circle.center, p), sub(q, p)) / dot(sub(q, p), sub(q, p))` clamped to `[0, 1]`, form the clamped point `p + t * (q - p)`, and keep the edge point with the smallest distance to `circle.center`. When that distance is above 0, push the unit axis from the closest boundary point to `circle.center`; when it is 0, keep the existing fallback of pushing `axes[0]`. Edge normals stay in the axis list unchanged.
5. `js/bodies.js`, `makeFallingCircle` (line 8) and `makePolygon` (line 35) - replace `MATERIALS[material] === undefined` with an own-property check, `!Object.hasOwnProperty.call(MATERIALS, material)`, keeping the error text `unknown material ` + material and the position before any `id` is consumed. No other maker line changes.
6. `js/bodies.js`, `stepRigidBodies` (lines 104 to 107) - replace the two grab-target assignments `body.sleeping = false; body.restTimer = 0;` with the single call `wakeBody(body);`. The `sleeping` skip after it does not change. The identical grab assignment inside `solveContacts` in `js/collision.js` (lines 292 to 294) is not part of this phase and does not change.
7. `check.mjs` - adapt and add assertion blocks per the Tests section. Zero new test functions; all edits are inside existing blocks or new top-level blocks in the existing style.
8. `js/world.js`, `createOpeningState` doc comment (line 34) - replace "falling circles" with "rigid circles", giving `/** Populate a world with the seeded opening cloth patch and rigid circles. */`. No code line in this file changes.
9. `docs/bodies.md` - make the six named wording fixes in the same change, each anchored to its current sentence, following `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md`. The first five are the survey wording items; the Materials bullet is the documentation ripple of finding 5 (step 5):
   - Rigid bodies paragraph (line 9): add the polygon precondition after the maker sentence: polygon points are local coordinates centered on the origin, and the body position and angle act about that origin.
   - Materials (line 21): state the own-entry rule, that both makers throw when the table holds no own entry for the name, and that inherited names such as `toString` have no own entry and throw.
   - Collision (line 25 area): state that the reported depth is the escape penetration on the winning axis, the smaller relative translation along that axis that separates the projections, and that a polygon face attaining the extreme projection contributes the midpoint of its points to the contact point.
   - Collision (line 29): replace the single-pass wording so it states that each of the four passes recomputes contacts and applies a positional correction by the full depth reported in that pass, split in proportion to inverse mass.
   - Collision (line 35): replace the center-line sentence with the accurate split: a normal impulse at a contact point on the line of centers produces no angular change, and a friction impulse at that point can change angular velocity because the tangent impulse has a lever arm about each center.
   - Resizing and erasing (line 65): attribute the clamps correctly, stating that the floor contact in the body step and the wall and floor clamps in `collideBodies` in `js/world.js` wake no sleeping body.

**Callers / wiring to update:**
- `js/collision.js`, `solveContacts` (line 234) - no edit; it consumes the corrected `findContacts` output (face-midpoint points, escape depths, dot-zero normals) through the same `{ a, b, normal, depth, point }` shape. The four-pass structure and the `wakeBody` calls at lines 237 to 238 do not change.
- `js/bodies.js`, `wakeBody` (line 96) - no edit and no signature change; `stepRigidBodies` becomes its second caller beside `solveContacts` and the erase path.
- Maker callers (`js/world.js` `createOpeningState` lines 37 to 39, `check.mjs`) - no edit; both maker signatures stay `(world, position, radius, density = 1, material = "default")` and `(world, position, points, density = 1, material = "default")`.
- Imports/exports: none change in any file. `js/collision.js` already imports `wakeBody`; `js/bodies.js` needs no import for its own `wakeBody`.

**Config / schema / migrations:**
- None. No settings key, stored field, saved-body shape or migration changes.
- Retained records and their named consumer/owner: none added. Contacts stay transient values owned by each `findContacts` call, exactly as B2 froze them.

**Touched files:**
<!-- touched-files:start -->
- `js/collision.js` - changed: face-midpoint support points, escape-penetration depth in `testAxes`, the dot-zero normal orientation in `makeContact`, and the closest-boundary-point axis in `pairContact`.
- `js/bodies.js` - changed: own-property material validation in both makers, and `wakeBody(body)` replacing the duplicated grab-wake assignments in `stepRigidBodies`.
- `js/world.js` - changed: the `createOpeningState` doc comment wording only.
- `check.mjs` - changed: adapted SAT, off-center and impulse blocks, plus new containment, dot-zero, circle-boundary, wake-on-contact, unknown-material, right-wall and multi-pair ordering blocks; zero new test functions.
- `docs/bodies.md` - changed: polygon centered-origin precondition, own-entry material rule, escape-depth and face-midpoint statements, four-pass re-correction wording, center-line friction wording, and the wall-clamp attribution.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not move `solveContacts` in `stepWorld`, change the four passes, the 20 units per second wake threshold, or any sleep timing. The survey user-review list stays out of this phase.
- Do not add maker validation for convexity, centered points, radius or density. The centered-origin precondition is a stated caller precondition in `docs/bodies.md`, not a runtime check.
- Do not change either maker's error text, the check-before-`id` ordering, any signature, or the saved-body shape.
- Do not introduce a second support, depth or wake path. The `support`, `testAxes`, `makeContact` and `pairContact` helpers keep one implementation each, and `wakeBody` stays the one wake assignment.
- Do not add a tolerance constant beyond the `1e-9` support tie band in step 1, a settings key, or a stored contact field.
- `js/world.js` changes by its doc comment only; `js/vec2.js` does not change. No new dependency, build step or external asset; every path stays relative.

**Tests:**
- New/changed/deleted: `check.mjs` only, zero new test functions, zero deleted. Adapted and added blocks:
  - Square SAT block (adapted): add a `point.y` assertion beside the existing `point.x` assertion - for the two squares at `(100, 100)` and `(115, 100)` with `squarePoints`, the contact point is `(107.5, 100)` within `0.001`, proving the face midpoint instead of the first corner at `y = 90`.
  - Off-center block (adapted): move the right square to `(115, 106)` so the centers are genuinely offset. Before solving, assert `findContacts([leftSquare, rightSquare])` gives one contact with `point.y` within `0.001` of `103`. After `solveContacts`, assert the signed angular velocities `leftSquare.angularVelocity < -1` and `rightSquare.angularVelocity > 1` (expected near -2.85 and +2.85), `rightSquare.velocity.x` within `1` of `-56.6`, and `leftSquare.velocity.x` within `1` of `-63.4`. The existing `velocity.x` increase assertion stays.
  - Containment block (added): a half-size-20 square polygon at `(100, 100)` and a half-size-10 square polygon at `(105, 100)`, both from `squarePoints` scaled by 2 and 1. Assert one contact with depth within `0.001` of `25` (the escape penetration, not the overlap length 20), normal `(1, 0)` within `0.001`, and contact point `(107.5, 100)` within `0.001`.
  - Dot-zero orientation block (added): polygon A with local points `(-20, -20), (20, -20), (-20, 20)` at `(100, 100)`, and a half-size-5 square polygon at `(100 - 20/3, 100 - 20/3)`, so both outline centers coincide and the center-delta dot is 0 on every axis. Assert one contact with depth within `0.05` of `16.5` and `normal.x > 0.7` and `normal.y > 0.7`, proving the normal flipped to the smaller escape direction instead of keeping the edge-normal sign `(-0.707, -0.707)`.
  - Circle-boundary block (added): a `squarePoints` polygon at `(100, 100)` and a circle of radius 10 at `(118, 103)`, whose closest boundary point is the edge-interior point `(110, 103)`. Assert one contact with depth within `0.001` of `2`, normal `(1, 0)` within `0.001`, and contact point `(109, 101.5)` within `0.001` (the polygon face-midpoint support `(110, 100)` averaged with the circle support `(108, 103)`).
  - Circle impulse block (adapted): before calling `solveContacts`, assert the pre-solve `findContacts([impulseA, impulseB])` contact for the circles at `(100, 100)` and `(115, 100)` has depth within `0.001` of `5`, normal `(1, 0)` within `0.001`, and point `(107.5, 100)` within `0.001`. Replace the weak tangential assertion (magnitude below the initial 50) with the directed magnitude: `impulseB.velocity.y - impulseA.velocity.y` within `1` of `26.47`.
  - Wake-on-contact block (added): a radius-10 circle at `(100, 100)` set `sleeping = true` with zero velocity, and a radius-10 circle at `(115, 100)` with velocity `(-120, 0)`. After one `solveContacts(world, FIXED_DT / SUBSTEPS)` call, assert the sleeping body has `sleeping === false` and `velocity.x < -1`.
  - Unknown-material block (added): record `nextId` and body count, then assert `makeFallingCircle(world, { x: 100, y: 100 }, 10, 1, "toString")` throws and `makePolygon(world, { x: 200, y: 100 }, squarePoints, 1, "constructor")` throws, and that `nextId` and the body count are unchanged afterward.
  - Right-wall block (added): mirror the existing left-wall block on `width - radius - 1` with velocity `(300, 0)`, one `stepWorld`, then assert `position.x <= world.width - radius` and `velocity.x < 0`.
  - Multi-pair ordering block (added): three radius-10 circles made in order A `(100, 100)`, B `(110, 100)`, C `(105, 100)`, all pairwise overlapping. Call `findContacts([C, A, B])` and assert the three contacts are exactly A-B, A-C, B-C in that order by body identity.
- Fast gate: `node check.mjs` prints `ok`; `node --check` on every `js/` file on this branch (`js/main.js`, `js/app.js`, `js/render.js`, `js/world.js`, `js/cloth.js`, `js/bodies.js`, `js/vec2.js`, `js/rng.js`, `js/collision.js`); `python3 -m py_compile serve.py`; `git diff --check`. The receipt reports test functions added (0) and deleted (0).
- Conditional gates: browser load, because `js/` modules change - serve the root with `python3 serve.py --port <port from AGENT-INSTRUCTIONS/LOCAL/user-test.json>` under the `toy-physics-serve` lock, confirm the counters move, confirm zero console errors, and look at a screenshot at desktop width and at phone width. No agent-generation gate: no subagent, model or generator file changes.
- Slow gate (>2 minutes): none. `node check.mjs` runs the existing 600-tick replay and the stack and held-body blocks once, owned by the implementer.

**Acceptance test:**
- **Executor:** agent.
- Browser load per the conditional gate above: the page loads from the local static server, the opening rigid circles fall and come to rest on the floor, the counters move, there are zero console errors, and desktop-width and phone-width screenshots show the opening scene without overlap or overflow. The corrected narrowphase changes no opening-scene geometry because no opening bodies touch, so the screenshots must match the pre-phase scene apart from rendering nothing new.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a (standard) are satisfied.
- [ ] `support` returns the midpoint of the tied extreme points for polygon faces; the square SAT block asserts `point.y`.
- [ ] `testAxes` scores escape penetration; the containment block asserts depth 25 where overlap reporting gave 20.
- [ ] The dot-zero branch orients the normal by the smaller escape; the coincident-center triangle block asserts the flipped normal and depth near 16.5.
- [ ] The circle-polygon extra axis comes from the closest boundary point; the edge-interior block asserts depth 2, normal `(1, 0)` and point `(109, 101.5)`.
- [ ] Both makers reject inherited material names before consuming an `id`; the unknown-material block asserts both throws and the unchanged `nextId`.
- [ ] `stepRigidBodies` calls `wakeBody(body)` for the grab target with no duplicated assignments left in that function.
- [ ] Wake-on-contact, right-wall and multi-pair ordering blocks pass; the off-center block asserts signed angular velocities and the impulse block asserts the directed tangential magnitude.
- [ ] Named tests pass.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports functions added/deleted. Any line counts are observations, not gates.
- [ ] Fast phase gate and justified affected conditional gates from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` §1 pass; slow gates ran once by named owner.
- [ ] The named `docs/` pages are updated in this change, none is stale or wrong, and none refers to a plan.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence only when separate acceptance was required.
- [ ] On passing evidence: compress this file into `phases/done/B4-<title>.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** `findContacts` reports face-midpoint contact points, escape-penetration depths and a-to-b normals including the center-delta-dot-0 case; the circle-polygon axis comes from the closest boundary point; inherited material names throw in both makers consumed no `id`; `stepRigidBodies` wakes through `wakeBody`; `node check.mjs` prints `ok` with the new and strengthened blocks; `docs/bodies.md` and the `js/world.js` comment match the code; the browser load shows the opening scene at rest with zero console errors.
