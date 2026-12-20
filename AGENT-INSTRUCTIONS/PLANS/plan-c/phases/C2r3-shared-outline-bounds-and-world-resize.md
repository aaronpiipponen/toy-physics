## Phase C2r3 - Shared outline bounds and world resize

**Status:** active.
**Depends on:** C2r2 (`phases/done/C2r2-controller-shape-resolution.md` frozen controller shape, mount calls and merge-target contract) and the landed C1 pointer, event, render and outline contract (`phases/done/C1-canvas-presentation-and-drag-interaction.md`).
**Scope:** implement the plan-c side of the settled pair design `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-B3+plan-c-C2.md` on branch `plan-c`: export `outlineBounds(outline)` from `js/bodies.js` by outline shape (circle and polygon outlines, any other kind throws), import `bodyOutline` and `outlineBounds` into `js/world.js` and add exported `resizeWorld(world, width, height)` that clamps only body positions by their outline bounds, and update `check.mjs` with the outline-bounds polygon and unknown-kind assertions and the `resizeWorld` bounds, field-preservation and no-contact-field assertions. This phase does no `js/app.js`, `js/main.js`, `index.html`, `style.css`, `js/camera.js`, `js/interaction.js`, `js/events.js`, `js/render.js` or `docs/` work. Held `C2` is re-detailed fresh afterwards without `resizeWorld`, `outlineBounds` or the resize check, keeping tools, camera, touch, `js/main.js` and its `resizeWorld` caller. At the release merge the merged `check.mjs` is the union of all branches' independent assertion blocks (plan-b collision assertions, plan-c interaction and controller checks, plan-e E1 clock/cap/mean and control-name scan, and plan-d preset/replay assertions), independent worlds stay isolated, no assertion is deleted or weakened, and the merged line-1 header names all covered checks; cross-branch verification of `resizeWorld` against real plan-b polygon bodies and the full `check.mjs` union is assigned to the release merge-resolution pass, because it needs both branches' landed code. This phase verifies only its own branch's blocks.
**Gate level:** standard - one shared helper, one world resize function and headless assertions over DOM-free modules, with no durable state, configuration, security or deployment seam; the fast gate and the browser-load conditional gate for the changed served modules bound the risk.
**Simplicity statement:** `outlineBounds` handles circle and polygon outlines only and throws on any other kind. `resizeWorld` sets `world.width` and `world.height` and translates only each body's `position` so its outline bounds lie inside `[0, width] × [0, height]`; it writes no velocity, angle, radius or other body field, adds and writes no `contacts` or `candidatePairs`, and does not touch particles, camera, step order or settings. It works for circle and polygon outlines through `bodyOutline` and `outlineBounds`; on this branch worlds contain circles only and no polygon body maker or polygon `bodyOutline` branch is added. There is no second resize path, no clamping of particles or camera, no fallback outline kind and no queued or deferred resize.

**Current state (verified on branch `plan-c`):**
- `js/bodies.js` - line 1 is `// Falling circle bodies with a floor bounce for the world.`. It exports `MATERIALS = { default: { color: "#ececf2" } }`, `makeFallingCircle(world, position, radius, density = 1, material = "default")` appending bodies with `id`, `kind: "circle"`, `position`, `velocity`, `radius`, `density`, `material` and `sleeping: false`, `bodyOutline(body)` returning only `{ kind: "circle", center, radius }` and throwing for any other body kind, `wakeBody(body)` setting `sleeping = false`, and `stepFallingBodies(world, dt)` applying gravity and a circle floor bounce. `outlineBounds` does not exist.
- `js/world.js` - line 1 is `// The DOM free fixed step world and its step loop.`; line 4 imports `makeFallingCircle`, `stepFallingBodies` and `wakeBody` from `./bodies.js`. `createWorld(seed, width, height)` builds `seed`, `rng`, `tick`, `width`, `height`, `nextId`, `grab`, `recordedEvents`, `settings` (`gravityY`, `damping`, `constraintIterations`), `particles`, `constraints` and `bodies`; it has no `contacts` or `candidatePairs` field on this branch. `createOpeningState` adds one cloth patch and three circles at x 200, 320 and 420 with radii 18, 14 and 22 and y 80, 40 and 120. `stepWorld` runs `integrateParticles`, `pullGrab`, `stepFallingBodies`, `solveClothConstraints`, `collideParticles` and `collideBodies`; `collideBodies` clamps bodies by `body.radius` during a step and writes `velocity.x` on side walls. No resize function is exported.
- `js/render.js`, `js/interaction.js`, `js/events.js`, `js/app.js`, `js/main.js`, `index.html` and `style.css` - unchanged by this resolution; `js/main.js` has no `resizeWorld` caller yet, and held `C2` adds that caller and the UI, camera, tool and touch work.
- `check.mjs` - line 1 is `// Headless deterministic check for the opening world state, ids, outlines, pointer lookup, drag events and colors.`. It imports `bodyOutline` and `MATERIALS` from `./js/bodies.js`, `createWorld`, `stepWorld` and `SEED` from `./js/world.js`, `KIND_COLORS` from `./js/render.js`, `recordEvent` and `applyEvent` from `./js/events.js`, and `nearestGrabbable` and `outlineContains` from `./js/interaction.js`. It is one script with no test functions and has no `outlineBounds` or `resizeWorld` assertion.
- `docs/requirements.md` - item 40 states that a canvas resize keeps the world scale and keeps every body inside the resized world; `docs/interaction.md` does not exist and is C3's page. No `docs/` change belongs to this phase.
- Plan-b contract across the merge - `js/bodies.js` on plan-b exports `bodyOutline` with `{ kind: "polygon", points }` world-space outlines and bodies without `radius`; `outlineBounds` by outline shape is ready for those radius-less polygon outlines after the release merge.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-B3+plan-c-C2.md` - exact `outlineBounds` rules, `js/world.js` target shape and resize formula, `check.mjs` assertions, merge boundary and release merge-resolution assignment.
- `js/bodies.js` and `js/world.js` in the plan-c worktree - current imports, body fields, `createWorld` fields and `stepWorld` order listed above.
- `check.mjs` in the plan-c worktree - header, imports, existing assertions and final `console.log("ok")`.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/phases/done/C1-canvas-presentation-and-drag-interaction.md` and `C2r2-controller-shape-resolution.md` - frozen outline, event, controller and merge-target contracts; this phase adds no behavior to them.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/full-plan.md` and `scope.md` - C2r3 scope, the `resizeWorld` and scale intent of item 40, and the shared-file boundary.
- `AGENT-INSTRUCTIONS/PLANS/plan-b/phases/done/B2-convex-polygon-bodies-and-polygon-outlines.md` - frozen plan-b `bodyOutline` polygon shape and radius-less polygon body fields that `outlineBounds` and `resizeWorld` must accept after merge.
- `docs/requirements.md` items 31 to 33, 40, 41 and 42 - tool, touch, camera, resize, device pixel ratio and recorded-event behavior; this phase implements only the resize helper and bounds part of item 40.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md`, `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - fast gate, conditional browser-load gate under the `toy-physics-serve` lock on port 8912, no-build, DOM-free and fixed-tick invariants.
- `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` - present-tense comment and header rules.

**Build plan:**
1. `js/bodies.js` - update line 1 to `// Falling circle bodies with outlines, bounds and a floor bounce for the world.`. Add exported `outlineBounds(outline)` beside `bodyOutline` with this exact behavior and doc comment:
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
   Leave `MATERIALS`, `makeFallingCircle`, `bodyOutline`, `wakeBody` and `stepFallingBodies` unchanged; do not add a polygon body maker or a polygon branch to `bodyOutline`.
2. `js/world.js` - change line 4 to `import { makeFallingCircle, stepFallingBodies, bodyOutline, outlineBounds, wakeBody } from "./bodies.js";`. Add exported `resizeWorld(world, width, height)` (after `collideBodies` and before `stepWorld`) with this exact behavior and doc comment:
   ```js
   /**
    * Resize the world to the given width and height and translate each body's position so its
    * outline bounds lie inside `[0, width] × [0, height]`. A body crossing the origin shifts right or
    * down by the negative bound, otherwise a body crossing the far edge shifts left or up by the
    * overshoot. Only `width`, `height` and each body's `position` are written.
    */
   export function resizeWorld(world, width, height) {
     world.width = width;
     world.height = height;
     for (const body of world.bodies) {
       const bounds = outlineBounds(bodyOutline(body));
       if (bounds.minX < 0) body.position.x -= bounds.minX;
       else if (bounds.maxX > width) body.position.x -= bounds.maxX - width;
       if (bounds.minY < 0) body.position.y -= bounds.minY;
       else if (bounds.maxY > height) body.position.y -= bounds.maxY - height;
     }
   }
   ```
   Keep `createWorld`, `createOpeningState`, `stepWorld`, `integrateParticles`, `pullGrab`, `collideParticles`, `collideBodies`, `settings`, `grab`, `FIXED_DT`, `SUBSTEPS`, `SEED`, `GRAB_EASE` and `GRAB_PULL_RATE` unchanged. Do not add `contacts`, `candidatePairs` or any other world field; do not touch `stepWorld`, integration or `createOpeningState`.
3. `check.mjs` - update line 1 to `// Headless deterministic check for the opening world state, ids, outlines, outline bounds, pointer lookup, drag events, colors and world resize.`. Change the `./js/bodies.js` import to `import { bodyOutline, outlineBounds, MATERIALS } from "./js/bodies.js";` and the `./js/world.js` import to `import { createWorld, stepWorld, resizeWorld, SEED } from "./js/world.js";`. Keep the single top-level script and add these top-level assertion blocks before the final `console.log("ok")`, with no test function or loop wrapper:
   - Outline bounds: build a hand-built polygon outline `{ kind: "polygon", points: [{ x: 4, y: -3 }, { x: 12, y: 5 }, { x: -2, y: 8 }] }`, call `outlineBounds` on it and assert the returned `minX`, `maxX`, `minY` and `maxY` are exactly `-2`, `12`, `-3` and `8`. Call `outlineBounds({ kind: "unknown" })` inside `try`/`catch` and assert it throws.
   - Resize world: build `const resized = createWorld(SEED, 960, 540)`. Before the call, record for every body a deep snapshot of every own field except `position` (covering `id`, `kind`, `velocity`, `radius`, `density`, `material`, `sleeping` and any other field on the body), and record for each of `contacts` and `candidatePairs` whether the property exists on the world and a snapshot of its value (`undefined` when absent, otherwise its contents). Call `resizeWorld(resized, 200, 100)`. Assert `resized.width === 200` and `resized.height === 100`. Assert every body's `const bounds = outlineBounds(bodyOutline(body))` satisfies `bounds.minX >= -1e-9`, `bounds.maxX <= 200 + 1e-9`, `bounds.minY >= -1e-9` and `bounds.maxY <= 100 + 1e-9`. Assert each body's non-position fields still match its pre-resize snapshot and that no body was added or removed. Assert the presence and value of `contacts` and `candidatePairs` are unchanged from before the call, so on this branch both fields remain absent and an existing field keeps its existing value (no field is added, replaced or mutated).
4. No `docs/` page changes. `docs/requirements.md` already states item 40, and `docs/interaction.md` belongs to C3. File header and doc-comment changes are the ones named in steps 1 to 3.

**Callers / wiring to update:**
- `js/bodies.js:outlineBounds` - new export; called by `js/world.js:resizeWorld` and the `check.mjs` bounds assertion on this branch. After the release merge the plan-b spatial hash, solver and `collideBodies` can consume the same helper; this phase adds no caller in those files.
- `js/world.js:resizeWorld` - new export; called by `check.mjs` on this branch. Held `C2` wires it as the sole product caller in the `js/main.js` resize listener; this phase does not edit `js/main.js`.
- `js/bodies.js:bodyOutline` - consumed by `resizeWorld` for each body; unchanged and circle-only on this branch, polygon-capable after the release merge with plan-b.
- `check.mjs` - imports `outlineBounds` and `resizeWorld`; all existing assertions and expected values stay unchanged.
- `js/app.js`, `js/main.js`, `index.html`, `style.css`, `js/camera.js`, `js/interaction.js`, `js/events.js`, `js/render.js` - no updates in this phase; held `C2` owns them.

**Config / schema / migrations:**
- None. No configuration key, schema, saved format or world field beyond the existing `width` and `height` assigned by `resizeWorld`; camera state and resize wiring belong to held `C2`.
- Retained records and their named consumer/owner: none; no durable record, receipt, hash or log is added.

**Touched files:**
<!-- touched-files:start -->
- `js/bodies.js` - changed: header names outlines and bounds; exports `outlineBounds` for circle and polygon outlines with a throw for other kinds; other exports unchanged.
- `js/world.js` - changed: imports `bodyOutline` and `outlineBounds` from `js/bodies.js`; exports `resizeWorld(world, width, height)` translating body positions into the new width and height by outline bounds; step, integration, settings and `createOpeningState` unchanged.
- `check.mjs` - changed: header names outline bounds and world resize; imports `outlineBounds` and `resizeWorld`; adds polygon bounds and unknown-kind throw assertions and the `resizeWorld` bounds, non-position-field and no-contact-field assertions; existing assertions unchanged.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- `js/bodies.js:outlineBounds` is the single outline-bounds implementation: circle bounds are `center.x ± radius` and `center.y ± radius`, polygon bounds are the minimum and maximum coordinate over `outline.points`, and any other outline kind throws. Add no duplicate helper, fallback, cache or polygon body maker.
- `resizeWorld` sets `world.width` and `world.height` and translates only `body.position` using `outlineBounds(bodyOutline(body))`: x shifts by `-bounds.minX` when `minX < 0`, otherwise by `-(bounds.maxX - width)` when `maxX > width`; y shifts by `-bounds.minY` when `minY < 0`, otherwise by `-(bounds.maxY - height)` when `maxY > height`. It never writes `velocity`, `angle`, `radius` or any other body field, never adds or writes `contacts` or `candidatePairs`, and works for circles and polygons.
- Do not touch `stepWorld`, integration, `settings`, `grab`, `createOpeningState`, `collideBodies` or `collideParticles`; this phase adds no resize of particles, camera or UI. Do not edit `js/app.js`, `js/main.js`, `index.html`, `style.css`, `js/camera.js`, `js/interaction.js`, `js/events.js`, `js/render.js`, `README.md`, `docs/requirements.md` or create `docs/interaction.md`.
- Keep the modules DOM-free with relative imports and no build step, backend, dependency, external asset or absolute path. Leave the seeded generator, fixed ticks and existing event, render and controller contracts unchanged.
- Keep `check.mjs` a single top-level script with no test functions; preserve every existing assertion and expected value, and keep the new assertions independent with no shared mutable world.
- Comments and headers state present behavior only in one-sentence file headers, with no plan or phase identifiers and no history.
- Release-merge assignment: this branch verifies only its own assertion blocks; the merged `check.mjs` union and line-1 header, and cross-branch verification of `resizeWorld` against real plan-b polygon bodies and the full merged `check.mjs`, belong to the release merge-resolution pass. No assertion is deleted or weakened at merge.

**Tests:**
- Changed: `check.mjs` (single script, no new test functions) - adds `outlineBounds` on a hand-built polygon outline with exact bounds and an unknown outline kind throwing, plus `resizeWorld(world, 200, 100)` asserting the new size, every body's outline bounds inside `[0, 200] × [0, 100]`, every non-position body field unchanged, no body added or removed, and no `contacts` or `candidatePairs` field added, replaced or mutated. Test functions added and deleted: 0 and 0, within the REPO-RULES §3a budget.
- Fast gate: `node check.mjs`; `node --check js/bodies.js`; `node --check js/world.js`; `node --check check.mjs`; `node --check` once for every remaining `js/` file; `python3 -m py_compile serve.py`; `git diff --check`.
- Conditional gates: browser load, because `js/bodies.js` and `js/world.js` are served modules and the page module graph changes. Run it at desktop 1280x800 and phone 390x844 from the local static server on port 8912 under the `toy-physics-serve` lock; the page load proves the opening scene and counters still work on this branch, and no resize UI is wired yet.
- Slow gate: none.

**Acceptance test:**
- **Executor:** agent.
- 1. Run the fast gate and confirm `node check.mjs` prints `ok`, every `node --check` passes, `python3 -m py_compile serve.py` passes and `git diff --check` is clean.
- 2. Take the `toy-physics-serve` lock, serve the root with `python3 serve.py --port 8912` capturing the server PID, open the page at desktop 1280x800 and phone 390x844, confirm the counters advance, the opening scene renders as before and there are zero console errors, record a screenshot at each width, then stop only that captured PID, confirm port 8912 no longer answers and release the lock.
- 3. Confirm the branch diff touches only `js/bodies.js`, `js/world.js` and `check.mjs`; cross-branch polygon `resizeWorld` verification and the full `check.mjs` union are deferred to the release merge-resolution pass by the settled design.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `js/bodies.js` exports `outlineBounds(outline)` with circle `center ± radius` bounds, polygon point-extreme bounds and a throw for any other outline kind; all other exports and body fields are unchanged and no polygon body maker or polygon `bodyOutline` branch was added.
- [ ] `js/world.js` exports `resizeWorld(world, width, height)` using `outlineBounds(bodyOutline(body))`, sets width and height, translates only body positions by the exact shared formula, never writes velocity, angle, radius, `contacts` or `candidatePairs`, and leaves `stepWorld`, integration, settings and `createOpeningState` unchanged.
- [ ] `check.mjs` header, imports and new bounds and resize assertions are present with every existing assertion unchanged and no new test function; the receipt reports functions added and deleted as 0 and 0.
- [ ] Only `js/bodies.js`, `js/world.js` and `check.mjs` changed; no `js/app.js`, `js/main.js`, `index.html`, `style.css`, `js/camera.js`, `js/interaction.js`, `js/events.js`, `js/render.js` or `docs/` file changed.
- [ ] Fast phase gate and the browser-load conditional gate pass; the `toy-physics-serve` lock and the captured server PID were released cleanly.
- [ ] Safety commit on branch `plan-c`; revision-bound verification receipt exists.
- [ ] On passing evidence: compress this file into `phases/done/C2r3-shared-outline-bounds-and-world-resize.md` (frozen contract only) and flip the `full-plan.md` `C2r3` row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the `C2` row and detail it fresh from current code without `resizeWorld`, `outlineBounds` or the resize check assertion, keeping tools, camera, touch, `js/main.js` and its `resizeWorld` caller; record the release merge-resolution assignment for plan-b polygon bodies and the merged `check.mjs` union.

**Exit:** branch `plan-c` exports the single `outlineBounds` helper for circle and polygon outline shapes and `resizeWorld(world, width, height)` that keeps every body inside the new bounds by outline bounds without touching any other body field or contact field; `check.mjs` proves the helper and resize behavior, the branch gates pass, and held `C2` can be re-detailed on this contract.
