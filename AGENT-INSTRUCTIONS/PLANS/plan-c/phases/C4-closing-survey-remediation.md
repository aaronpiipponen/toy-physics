## Phase C4 - Closing survey remediation

**Status:** active.
**Depends on:** C1, C2 and C3 completed contracts (`phases/done/C1-canvas-presentation-and-drag-interaction.md`, `C2-tools-camera-and-touch.md`, `C3-trails-toggles-and-keyboard-control.md`).
**Scope:** three plan-c remediation items only: (1) stop an erased or absent item's trail from drawing while paused by adding one exported `pruneTrails(trails, world)` seam in `js/trails.js`, using it from `recordTrails`, and calling it once per frame in `js/main.js` before overlays draw, with a headless prune-without-stepping assertion in `check.mjs`; (2) correct `docs/interaction.md` to the built reach, drag, erase, camera range, keyboard and touch behavior; (3) comment-only unit wording in `js/interaction.js` for `nearestGrabbable` and `nearestErasable`. No other product, contract, panel, style or event change; the only plan-record edits are the routine closure steps in the completion checklist.
**Gate level:** standard - bounded runtime rendering and documentation changes in an existing DOM-free helper and page module, with no schema, security, persistence or cross-package contract change.
**Simplicity statement:** the phase adds one pruning function in `js/trails.js` and one call per frame in `js/main.js`, and removes the duplicate stale-id deletion loop from `recordTrails`. It does not add state, events, defensive checks, a second pruning path, extra tests, or changes to erase semantics. `pruneTrails` never appends positions, so a paused frame only removes absent ids and cannot grow or duplicate trails. Unsupported inputs remain handled by the existing module errors.

**Current state (verified):**
- `js/trails.js` - line-1 header `// Trail history of recent particle and body positions.` It exports `TRAIL_LENGTH = 48`, `createTrails()` returning a new `Map`, and `recordTrails(trails, world)`, which appends each live particle's and body's current position under its id, caps each trail at `TRAIL_LENGTH`, and deletes ids absent from the world. Stale-id deletion is inline inside `recordTrails`; there is no separate prune export.
- `js/main.js` - imports `{ createTrails, recordTrails }` from `./trails.js`. `stepAndRecord()` calls `stepWorld(world)` then `recordTrails(trails, world)`. `frame()` calls `stepAndRecord()` only inside the unpaused tick loop, clears the canvas, calls `if (toggles.trails) drawTrails(ctx, trails, camera)` before `drawWorld(...)`, then draws collision shapes and calls `controller.update(world)`. While paused, no tick runs, so erasing an item removes it from `world` only and its stored trail remains in `trails` and is drawn by `drawTrails`.
- `js/events.js` - the `erase` case finds the particle or body by `targetId`, clears `world.grab` when its target is that item, removes the item from `world.bodies` or `world.particles` with its constraints, and wakes every remaining body. It does not touch trails.
- `js/render.js` - `drawTrails(ctx, trails, camera)` strokes every trail in the map with at least two positions and has no liveness filter. `drawWorld(ctx, world, width, height, camera)` has the exact doc comment `/** Draw the floor, every constraint, every particle, every body and the grabbed-target mark under the camera view. The caller clears the canvas. */` and its body is unchanged by this phase.
- `js/interaction.js` - `GRAB_RADIUS = 24`. `nearestGrabbable(world, point)` returns the nearest unpinned particle within the radius in world units, else the nearest body whose outline contains the point, else `null`. `nearestErasable(world, point)` does the same including pinned particles. Both doc comments say "within 24 pixels" even though the distance compares world coordinates against `GRAB_RADIUS = 24`; at default zoom 1 that is 24 CSS pixels and across zooms 0.5 to 4 it is 12 to 96 CSS pixels. The code behavior stays unchanged.
- `docs/interaction.md` - Tools Drag says "pulls a pressed particle or body toward the pointer" and Erase says "within 24 pixels of the pointer". Camera says "between zoom 0.5 and zoom 4". Keyboard G says "Grab the nearest target at the view center or release the active grab" and E says "Erase the nearest item at the view center", omitting the 24 world unit reach, pinned-particle rule, body fallback and no-op. Touch says "They operate the tool, camera and toggle buttons", omitting Pause and Reset. The page is not recorded as humanized.
- `check.mjs` - one top-level script ending `console.log("ok")`, line-1 header names its checks, imports `{ createTrails, recordTrails, TRAIL_LENGTH }` from `./js/trails.js`. The trail block records positions, checks the cap and latest point, then calls `recordEvent(..., { type: "erase", targetId: trailBody.id })` followed by `recordTrails(trailStore, trailWorld)`; no assertion calls a prune function directly without a step.
- `GATE-BROWSER` seam - `index.html` has `#trails-button`, `#pause-button`, `#erase-button` and `#reset-button`, and `serve.py` serves the repository root. `docs/requirements.md` items 31, 36, 67 and 69 cover the touch, trail, documentation and console-error outcomes.

**Read first (do not invent):**
- `js/trails.js` - `TRAIL_LENGTH`, `createTrails()`, `recordTrails(trails, world)`; the new export is `pruneTrails(trails, world)`.
- `js/main.js` - `stepAndRecord()`, `frame()`, the `trails` store and the `toggles.trails` draw branch; this is the only product caller of `recordTrails` and the new per-frame prune.
- `js/events.js` - `erase` case; confirms erasing mutates only `world` and must stay unchanged.
- `js/render.js` - `drawTrails(ctx, trails, camera)` iterates all stored trails; `drawWorld(ctx, world, width, height, camera)` doc comment and signature must stay exact.
- `js/interaction.js` - `nearestGrabbable(world, point)`, `nearestErasable(world, point)`, `nearestParticle`, `applyPointTool`, `toggleGrabAt`; semantics and `GRAB_RADIUS = 24` stay unchanged.
- `js/camera.js` - `screenToWorld(camera, point)`, `ZOOM_FACTOR = 1.25`, `MIN_ZOOM = 0.5`, `MAX_ZOOM = 4`; confirms world units and the zoom range wording.
- `docs/interaction.md` - all current paragraph and table text; every edit must follow `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md`.
- `check.mjs` - import block and trail history block; the file stays one top-level script with no test functions.
- `index.html` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - control ids, labels and `base_url` `http://127.0.0.1:8912/` for the browser gate.

**Build plan:**
1. `js/trails.js`:
   - Change the line-1 header to `// Trail history of recent particle and body positions and removal of trails for absent items.` Keep it one sentence.
   - Add exported `pruneTrails(trails, world)`. Its doc comment states that it deletes every trail whose item id is absent from the particles and bodies of `world`, reads the world without modifying it, and appends no positions. It builds the live id set from `[...world.particles, ...world.bodies]` and deletes from `trails` every key not in that set.
   - Keep `recordTrails(trails, world)` signature unchanged. Its doc comment states that it appends each live particle and body current position, caps each trail at `TRAIL_LENGTH`, and deletes absent trails through `pruneTrails`. Replace the inline stale-id deletion loop with a call to `pruneTrails(trails, world)` after appending and capping live trails, and remove the local `liveIds` set from `recordTrails` because `pruneTrails` owns liveness. Position appends stay only in `recordTrails`.
2. `js/main.js`, import and frame call:
   - Extend the `./trails.js` import to `{ createTrails, recordTrails, pruneTrails }`.
   - In `frame()`, call `pruneTrails(trails, world)` once per frame before drawing overlays, directly before `if (toggles.trails) drawTrails(ctx, trails, camera);`. It runs whether or not the Trails toggle is on and whether the simulation is paused or running. It mutates only the transient `trails` store and does not append positions or step the world.
   - Leave `stepAndRecord()`, reset (`trails = createTrails()`), toggles, hooks, keyboard wiring, canvas sizing and the rest of `frame()` unchanged.
3. `js/interaction.js`, comment-only:
   - In the doc comments of `nearestGrabbable` and `nearestErasable`, replace "within 24 pixels of point" with "within 24 world units of point". Keep every other comment word and all code unchanged.
4. `check.mjs`, headless assertion:
   - Extend the line-1 header to name the trail-prune check beside trail history (for example, `... trail history and pruning, overlay colors and keyboard shortcuts.`).
   - Extend the `./js/trails.js` import on its existing line to `{ createTrails, recordTrails, pruneTrails, TRAIL_LENGTH }`.
   - Append one isolated top-level assertion block after the existing trail history block, with no test function. Create a fresh world and trail store, capture the ids of one body and one particle, record their trails, call `stepWorld` once and `recordTrails` once so both trails have positions, then capture the remaining particle trail length and position snapshot. Call `recordEvent(pruneWorld, { type: "erase", targetId: pruneBody.id })` without stepping. Call `pruneTrails(pruneStore, pruneWorld)` and assert: the erased body id is absent from the store, the remaining particle id is still present, its trail length and positions are unchanged from before the prune (no duplicate positions appended), and `pruneWorld.tick` is still the tick after the one earlier step (the prune did not step the world). Use distinct top-level names that do not collide with other branches' check names.
   - Leave every existing assertion unchanged.
5. `docs/interaction.md`, update in place (no new page):
   - Tools Drag paragraph: `**Drag** grabs the nearest unpinned particle within 24 world units of the pointer (24 pixels at the default zoom), or else the body under the pointer, and pulls the grabbed target toward the pointer. The grabbed target is marked. A grabbed body wakes. A press with no target in reach does nothing.`
   - Tools Erase paragraph: `**Erase** removes the nearest particle within 24 world units of the pointer (24 pixels at the default zoom), including pinned particles, or else the body under the pointer, and does nothing when no item is in reach. Erase releases a grab on the erased item and wakes every body.`
   - Camera paragraph: replace `between zoom 0.5 and zoom 4` with `from zoom 0.5 to 4`. The paragraph reads `**Pan left**, **Pan right**, **Pan up** and **Pan down** shift the view by 60 CSS pixels. **Zoom in** and **Zoom out** scale the view by 1.25 about the canvas center from zoom 0.5 to 4.`
   - Keyboard table G row: `| **G** | Grab the nearest unpinned particle within 24 world units of the view center or the body under the view center, or release the active grab, and do nothing when no target is in reach and no grab is active |`
   - Keyboard table E row: `| **E** | Erase the nearest particle within 24 world units of the view center, including pinned particles, or else the body under the view center, and do nothing when no item is in reach |`
   - Touch paragraph: `Touch pointers tap and drag the canvas like a mouse. They operate every control, including the tool, camera and toggle buttons, **Pause** and **Reset**. A touch on the canvas does not scroll or zoom the page.`
   - Keep all other lines, the H1, first paragraph, section order, bold interface labels and the two-column table header unchanged. Run the style guide self-check on the changed page: no history or plan words, no dashes as punctuation, no semicolons, no code identifiers, ranges with "to", and interface labels in bold.

**Callers / wiring to update:**
- `js/main.js:7` import from `./trails.js` - add `pruneTrails`.
- `js/main.js`, `frame()` before the `toggles.trails` overlay draw - call `pruneTrails(trails, world)` once per frame.
- `check.mjs:15` import from `./js/trails.js` - add `pruneTrails`; append the isolated top-level assertion block after the trail history block.
- `docs/interaction.md` lines 9, 15, 19, 38, 41 and 47 - apply the exact wording above.
- No other callers: `recordTrails` is called only from `js/main.js` `stepAndRecord` and `check.mjs`; `drawTrails` is called only from `js/main.js` `frame`.

**Config / schema / migrations:**
- None.
- Retained records and their named consumer/owner: none. Trails remain a transient `Map` in `js/main.js`, cleared by reset, never stored on `world` or `world.settings`, never serialized. `pruneTrails` reads `world` without modifying it.

**Touched files:**
<!-- touched-files:start -->
- `js/trails.js` - changed: add exported `pruneTrails(trails, world)`, route `recordTrails` stale-id deletion through it, update header and doc comments.
- `js/main.js` - changed: import `pruneTrails` and call it once per frame before overlay drawing.
- `js/interaction.js` - changed: comment-only unit wording in `nearestGrabbable` and `nearestErasable`.
- `check.mjs` - changed: header and import updated, one top-level prune-without-stepping assertion block appended, zero test functions.
- `docs/interaction.md` - changed: reach, drag target, erase, camera range, keyboard G and E rows, and touch controls wording.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Preserve `drawWorld(ctx, world, width, height, camera)` in `js/render.js` with its exact doc comment and body unchanged. Do not edit `js/render.js`.
- Keep the single paused, selected-tool and toggle DOM sync in `js/app.js`; do not edit `js/app.js`, `index.html`, `style.css`, `js/camera.js`, `js/keyboard.js`, `js/events.js`, `js/world.js` or `js/bodies.js`.
- Do not change erase event behavior or add trail cleanup to `js/events.js`. The one prune seam is `pruneTrails` in `js/trails.js`, called by `recordTrails` and once per frame by `js/main.js`.
- `pruneTrails` must not append positions or modify `world`; only `recordTrails` appends positions and it stays called only from `stepAndRecord`, so no duplicate positions are recorded while paused.
- Keep `js/interaction.js` runtime behavior unchanged: `GRAB_RADIUS = 24`, `distance <= GRAB_RADIUS` for eligibility with strict `<` for the nearest choice, unpinned-only for `nearestGrabbable`, pinned included for `nearestErasable`, body fallback through `outlineContains`, no-op when no target.
- No plan-a, plan-b, plan-d or plan-e code; no solver, clock, scenario, preset, replay, stats, panel wrapper or styling code; no `FLOOR_BAND_HEIGHT`; the world keeps the full `viewport.height`.
- No build step, backend, dependency or external asset; every asset path stays relative. `js/trails.js` stays DOM-free so `check.mjs` can import it in Node. No new randomness; any random output stays from `js/rng.js`.
- Do not add test functions: `check.mjs` stays one top-level script ending `console.log("ok")` with zero added or deleted test functions and every existing assertion unchanged.
- Documentation stays current-behavior prose: no plan, phase or survey ids, no history or future wording, no em or en dashes, no semicolons, no code identifiers or file paths in `docs/interaction.md`, interface labels in bold where named.
- No scratch files left in the repository after checks; remove any temporary files the browser or test run creates.

**Tests:**
- New/changed/deleted: `check.mjs` - no test functions (the file is one top-level script, zero added and zero deleted). One appended top-level assertion block proves `pruneTrails(trails, world)` removes an erased body's trail and preserves a remaining particle's trail and length without stepping the world. Existing trail history and all earlier assertions stay unchanged. Test budget: 0 new test functions (REPO-RULES §3a).
- Fast gate: `node check.mjs` (expect `ok`), `node --check` once per `js/` file including `js/trails.js`, `js/main.js` and `js/interaction.js`, `python3 -m py_compile serve.py`, `git diff --check`; changed-file reread and style-guide self-check for `docs/interaction.md`, `js/trails.js`, `js/main.js`, `js/interaction.js` and `check.mjs`.
- Conditional gates: Browser load gate, required because `js/main.js` and `js/trails.js` are page modules and the page behavior is checked at desktop and phone widths. Sole execution owner: phase implementer, one run against the final tested head. Before starting the server, take the `toy-physics-serve` lock. Start the server from the worktree with its own PID captured on port 8912:
  ```bash
  cd /home/opc/toy-physics-runs/px-deepseek-v4.1-flash-003/parallel/plan-c
  python3 serve.py --port 8912 > /tmp/opencode/plan-c-c4-serve.log 2>&1 & pid=$!
  ```
  At desktop width 1280x800: open `http://127.0.0.1:8912/`, confirm the counters move and the scene animates with zero console errors. Click **Trails** (`aria-pressed="true"`), wait about one second for trails to draw, click **Pause** (label changes to **Play**, `aria-pressed="true"`), and capture a screenshot showing the paused state with trails. Select **Erase** and click an item that has a visible trail. Without stepping or resuming, capture a screenshot and observe that the erased item and its trail are gone immediately while the other trails remain and the body or particle counter drops, with zero console errors. At phone width 360x640: open the page, confirm it loads and counters move with zero console errors. Using touch input, tap **Trails**, wait about one second, tap **Pause**, tap **Erase**, then tap a trail-bearing item. Observe immediately that the erased item and its trail are gone while the other trails remain, capture a screenshot before and after, and confirm zero console errors. Tap **Reset** to confirm the touch controls rebuild the world, then confirm zero console errors. Save screenshots under `/tmp/opencode/` and report what each shows. Stop only the server started by this run with `kill "$pid"`, confirm port 8912 no longer listens with `ss -ltn` or a failing `curl`, then release the `toy-physics-serve` lock. If the port already answers before starting, do not kill that listener, record its port and PID from `ss -ltnp` when visible and report it.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** not required.
- Not required - the automated phase gates prove acceptance: `node check.mjs` proves trail pruning without stepping, and the browser-load conditional gate above (one execution by the implementer) proves load, counters, paused Erase trail removal at 1280x800 and 360x640, and zero console errors.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a `standard` are satisfied.
- [ ] `js/trails.js` exports `pruneTrails(trails, world)`, `recordTrails` calls it instead of its inline stale-id loop and local `liveIds` set, the line-1 header and doc comments state current behavior, and `pruneTrails` appends no positions and does not modify `world`.
- [ ] `js/main.js` imports `pruneTrails` and calls it once per frame before `drawTrails`; paused Erase leaves no trail for the erased id and no duplicate positions are recorded while paused.
- [ ] `js/interaction.js` doc comments for `nearestGrabbable` and `nearestErasable` say 24 world units, with runtime code unchanged.
- [ ] `drawWorld` doc comment and five-argument signature are exact and unchanged; single paused, tool and toggle DOM sync is untouched; no plan-a, plan-b, plan-d or plan-e code; no `FLOOR_BAND_HEIGHT`; world height stays the full `viewport.height`.
- [ ] `check.mjs` stays one top-level script ending `console.log("ok")` with zero added or deleted test functions; its header and import are updated; the isolated assertion proves `pruneTrails` removes an erased body trail without a step, keeps a remaining particle trail unchanged with no appended positions, and leaves the tick unchanged; every existing assertion is unchanged; `node check.mjs` prints `ok`.
- [ ] `docs/interaction.md` has the exact Drag, Erase, camera range, keyboard G, keyboard E and Touch wording above, no other lines changed, and passes the style-guide self-check with no plan references.
- [ ] Named tests pass.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports 0 test functions added and 0 deleted. Any line counts are observations, not gates.
- [ ] Fast phase gate and the browser-load conditional gate from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` §1 pass at the final tested head; the browser gate ran once by the implementer under the `toy-physics-serve` lock, showed paused Erase removing the erased item's trail immediately at 1280x800 and 360x640 with zero console errors, and stopped its own server PID and released the lock.
- [ ] The named `docs/` page `docs/interaction.md` is updated in this change, none is stale or wrong, and none refers to a plan.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; separate acceptance was not required.
- [ ] On passing evidence: compress this file into `phases/done/C4-closing-survey-remediation.md` (frozen contract only) and flip the `full-plan.md` C4 status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: the next row UT is the user-test phase with no phase document, so leave its `UT` row `ready` and report it instead of detailing another phase.

**Exit:** erased or absent items leave no trail while the simulation is paused and running; `docs/interaction.md` matches the built reach, drag, erase, camera range, keyboard and touch behavior; `check.mjs` proves `pruneTrails` without stepping with zero new test functions; the fast gate and browser-load gate pass at desktop and phone widths with zero console errors.
