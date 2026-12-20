## Phase B3r - Shared outline bounds helper

**Status:** active.
**Depends on:** B2 (`phases/done/B2-convex-polygon-bodies-and-polygon-outlines.md` frozen circle and polygon `bodyOutline`) and B2r (`phases/done/B2r-spatial-hash-and-sat-contact-detection.md` frozen `js/spatialHash.js` with its private bounds helper, cell coverage and sorted candidate pairs).
**Scope:** implement the plan-b side of the settled pair design `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-B3+plan-c-C2.md`: export `outlineBounds(outline)` from `js/bodies.js` as the single outline-bounds implementation and make `js/spatialHash.js` import it instead of its private copy. Held `B3` is re-detailed fresh on top of this contract and consumes the export for the solver floor/wall contacts and `collideBodies` without re-adding the helper. This phase changes no other file and no behavior; it does not touch `js/world.js`, `js/solver.js`, `check.mjs` or any `docs/` page. At the release merge the merged `check.mjs` is the union of all branches' independent assertion blocks (plan-b collision assertions, plan-c interaction and controller checks, plan-e E1 clock/cap/mean and control-name scan, and plan-d preset/replay assertions), independent worlds stay isolated, no assertion is deleted or weakened, and the merged line-1 header names all covered checks; cross-branch verification of `resizeWorld` against real plan-b polygon bodies and the full `check.mjs` union is assigned to the release merge-resolution pass. This phase verifies only its own branch's blocks.
**Gate level:** standard - a shared helper moves to `js/bodies.js` and a served DOM-free module imports it with unchanged runtime behavior; no durable state, configuration, security or deployment seam. The fast gate and the browser-load conditional gate for the changed served modules bound the risk.
**Simplicity statement:** one outline-bounds function lives in `js/bodies.js` and handles circle and polygon outlines only; any other outline kind throws. There is no bounds cache, stored bounds field, wrapper in the spatial hash, fallback outline kind or second helper. The spatial hash keeps its existing cell coverage and sorted candidate-pair behavior unchanged.

**Current state (verified):**
- `js/bodies.js` - line 1 is `// Rigid circle and convex polygon bodies with their rigid-body step and floor contact for the world.`. It exports `MATERIALS`, `makeFallingCircle`, `makeConvexPolygon`, `bodyOutline(body)`, `wakeBody(body)` and `stepRigidBodies(world, dt)`. `bodyOutline` returns `{ kind: "circle", center, radius }` for circles and `{ kind: "polygon", points }` for polygons, and throws for any other body kind. `outlineBounds` is not exported.
- `js/spatialHash.js` - line 2 imports only `bodyOutline` from `./bodies.js`; lines 7 to 31 define a private `outlineBounds(outline)` returning `{ minX, maxX, minY, maxY }` with `center ± radius` for a circle, the point extremes over `outline.points` for a polygon, and `throw new Error(\`no bounds for outline kind ${outline.kind}\`)` for any other kind. `CELL_SIZE = 48` and `rebuildSpatialHash(world)` use that private helper.
- Callers - the only call to `outlineBounds` in this tree is inside `js/spatialHash.js:rebuildSpatialHash`. `js/world.js` does not import `bodyOutline` or `outlineBounds` yet; held `B3` adds those imports for its own use.
- `check.mjs` - one script with no test function; it exercises the spatial hash through `rebuildSpatialHash` and through `stepWorld`, so the existing candidate-pair assertions cover the import switch.
- `docs/` - holds `docs/requirements.md` only; no documentation page describes module internals.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-B3+plan-c-C2.md` - the settled `outlineBounds` contract, the `js/world.js` merge boundary, the merged `check.mjs` union assignment and the release merge-resolution assignment.
- `js/bodies.js` - current header, exports, `bodyOutline` shape and `bodyOutline` error handling.
- `js/spatialHash.js` - current private `outlineBounds`, its import line and `rebuildSpatialHash`.
- `js/world.js` - confirms no current caller of `outlineBounds`; do not edit this phase.
- `check.mjs` - the existing single-script assertions that run the spatial hash; do not edit this phase.
- `AGENT-INSTRUCTIONS/PLANS/plan-b/phases/done/B2-convex-polygon-bodies-and-polygon-outlines.md` and `B2r-spatial-hash-and-sat-contact-detection.md` - frozen `bodyOutline` and spatial hash contracts.
- `AGENT-INSTRUCTIONS/PLANS/plan-b/scope.md` - shared `js/world.js` and `js/vec2.js` change only through coordinator settlement; this phase leaves both unchanged.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md`, `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`, `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - fast gate, conditional browser-load gate under the `toy-physics-serve` lock on port 8912, DOM-free and no-build invariants.
- `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` - present-tense comment and header rules.

**Build plan:**
1. `js/bodies.js` - update line 1 to `// Rigid circle and convex polygon bodies, outlines and bounds with their rigid-body step and floor contact for the world.`. Add exported `outlineBounds(outline)` beside `bodyOutline`, with this exact behavior and doc comment:
   ```js
   /**
    * Return the axis-aligned bounds of an outline as `{ minX, maxX, minY, maxY }`: center ± radius for
    * a circle, the point extremes over `points` for a polygon, and a throw for any other outline kind.
    */
   export function outlineBounds(outline) {
     if (outline.kind === "circle") {
       return {
         minX: outline.center.x - outline.radius,
         maxX: outline.center.x + outline.radius,
         minY: outline.center.y - outline.radius,
         maxY: outline.center.y + outline.radius,
       };
     }
     if (outline.kind === "polygon") {
       let minX = Infinity;
       let maxX = -Infinity;
       let minY = Infinity;
       let maxY = -Infinity;
       for (const point of outline.points) {
         if (point.x < minX) minX = point.x;
         if (point.x > maxX) maxX = point.x;
         if (point.y < minY) minY = point.y;
         if (point.y > maxY) maxY = point.y;
       }
       return { minX, maxX, minY, maxY };
     }
     throw new Error(`no bounds for outline kind ${outline.kind}`);
   }
   ```
   Keep every other export, signature and body written by `makeFallingCircle`, `makeConvexPolygon`, `bodyOutline`, `wakeBody` and `stepRigidBodies` unchanged.
2. `js/spatialHash.js` - change the import on line 2 to `import { bodyOutline, outlineBounds } from "./bodies.js";` and delete the private `outlineBounds` function from lines 7 to 31. Keep `CELL_SIZE`, the `rebuildSpatialHash` doc comment and `rebuildSpatialHash` body unchanged, so cell coverage, pair ordering and the returned `world.candidatePairs` remain identical.
3. Do not edit `js/world.js`, `js/solver.js`, `check.mjs`, any `docs/` page or any other file. The existing `check.mjs` assertions remain the phase's regression proof for the spatial hash path.

**Callers / wiring to update:**
- `js/bodies.js:outlineBounds` - new export; consumed on this branch by `js/spatialHash.js:rebuildSpatialHash` and by `check.mjs` after held `B3` and `C2r3` land.
- `js/spatialHash.js:rebuildSpatialHash` - calls the imported `outlineBounds(bodyOutline(body))` for every body; exported as `rebuildSpatialHash(world)` with unchanged behavior.
- `js/bodies.js:bodyOutline` - unchanged, still the only place that converts a body to a circle or polygon outline.
- Held `B3` later adds `js/world.js:collideBodies`, `js/world.js:stepWorld` and `js/solver.js` consumers of the same export; this phase adds no solver or world wiring.

**Config / schema / migrations:**
- None. No configuration key, schema, saved format or world field is added.
- Retained records and their named consumer/owner: none; no durable record, receipt, hash or log is added.

**Touched files:**
<!-- touched-files:start -->
- `js/bodies.js` - changed: header names outlines and bounds; exports the single `outlineBounds` implementation moved from the spatial hash.
- `js/spatialHash.js` - changed: imports `outlineBounds` from `js/bodies.js` and deletes its private duplicate.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- One outline-bounds implementation only: `js/bodies.js:outlineBounds` is the single source; delete the private copy in `js/spatialHash.js` and add no wrapper, cache or fallback. Unknown outline kinds throw.
- Keep `outlineBounds` behavior exact: circle bounds are `center.x ± radius` and `center.y ± radius`; polygon bounds are the minimum and maximum coordinate over `outline.points`; any other kind throws.
- Keep `js/spatialHash.js` behavior exact: `CELL_SIZE = 48`, each body entering cells from `Math.floor(min / CELL_SIZE)` through `Math.floor(max / CELL_SIZE)` inclusive on both axes, unordered pairs once with `a.id < b.id`, sorted by `a.id` then `b.id`.
- Do not touch `js/world.js`, `js/vec2.js`, `js/solver.js`, `js/narrowphase.js`, `js/cloth.js`, `js/events.js`, `js/render.js`, `js/main.js`, `js/app.js`, `index.html`, `style.css`, `check.mjs`, `README.md` or `docs/requirements.md`; add no `resizeWorld`, solver, material, sleeping or docs work here.
- Keep modules DOM-free with relative imports and no build step, dependency, backend, external asset or absolute path. Leave the seeded generator, fixed ticks and step order unchanged.
- Comments and headers state present behavior only in one-sentence file headers, with no plan or phase identifiers and no history.
- Release-merge assignment: this branch verifies only its own blocks; the merged `check.mjs` union, the merged line-1 header and cross-branch verification of plan-c's `resizeWorld` against real plan-b polygon bodies belong to the release merge-resolution pass.

**Tests:**
- New/changed/deleted: none. `check.mjs` stays its single script with no test functions; its existing candidate-pair assertions, including the 256/512 seeded linearity check, exercise `rebuildSpatialHash` through the new import. Test functions added and deleted: 0 and 0, within the REPO-RULES §3a budget.
- Fast gate: `node check.mjs`; `node --check js/bodies.js`; `node --check js/spatialHash.js`; `node --check check.mjs`; `node --check` once for every remaining `js/` file; `python3 -m py_compile serve.py`; `git diff --check`.
- Conditional gates: browser load, because `js/bodies.js` and `js/spatialHash.js` are served modules and the page module graph changes. Run it at desktop 1280x800 and phone 390x844 from the local static server on port 8912 under the `toy-physics-serve` lock.
- Slow gate: none.

**Acceptance test:**
- **Executor:** agent.
- 1. Run the fast gate and confirm `node check.mjs` prints `ok`, every `node --check` passes, `python3 -m py_compile serve.py` passes and `git diff --check` is clean.
- 2. Take the `toy-physics-serve` lock, serve the root with `python3 serve.py --port 8912` capturing the server PID, open the page at desktop 1280x800 and phone 390x844, confirm the counters advance, the opening scene renders as before and there are zero console errors, record a screenshot at each width, then stop only that captured PID, confirm port 8912 no longer answers and release the lock.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `js/bodies.js` exports `outlineBounds(outline)` with circle `center ± radius` bounds, polygon point-extreme bounds and a throw for any other outline kind; it is the single implementation and every other export is unchanged.
- [ ] `js/spatialHash.js` imports `outlineBounds` from `./bodies.js`, its private copy is deleted, and its `CELL_SIZE`, cell coverage and sorted candidate-pair output are unchanged.
- [ ] Only `js/bodies.js` and `js/spatialHash.js` changed; `js/world.js`, `js/solver.js`, `check.mjs` and all `docs/` pages are untouched and no `resizeWorld` exists on this branch yet.
- [ ] Named checks pass, no test function was added or deleted, and the receipt reports functions added and deleted as 0 and 0.
- [ ] Fast phase gate and the browser-load conditional gate pass; the `toy-physics-serve` lock and the captured server PID were released cleanly.
- [ ] Safety commit on branch `plan-b`; revision-bound verification receipt exists.
- [ ] On passing evidence: compress this file into `phases/done/B3r-shared-outline-bounds-helper.md` (frozen contract only) and flip the `full-plan.md` `B3r` row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the `B3` row and detail it fresh from current code on top of the exported `outlineBounds` contract, without re-adding the helper.

**Exit:** `js/bodies.js` exports the single `outlineBounds` helper for circle and polygon outlines and `js/spatialHash.js` imports it with unchanged spatial hash behavior; the branch gates pass and held `B3` can be re-detailed on this contract.
