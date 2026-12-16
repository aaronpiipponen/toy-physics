## Phase B5 - Opening fall and floor space

**Status:** active (remediation, user-test defects P1 and P2).
**Depends on:** B4 (`phases/done/B4-survey-remediation.md`) and the accepted user test report at `AGENT-INSTRUCTIONS/PLANS/plan-b/user-stories/report.md`.
**Scope:** Two product defects only. One, the opening circles reach the floor in about 1.5 to 2.2 seconds of simulation, before a first screenshot on load, reload or Reset can show the fall. Two, a resting circle ends exactly at the bottom edge of the canvas, so the floor line sits at the extreme bottom of the viewport and the circle bottom reads as clipped flat. This phase lengthens the opening fall through the world gravity setting and reserves clear space below the floor line inside the canvas. Physics rules, makers, solver, sleeping, cloth, HUD and controls stay unchanged.
**Gate level:** standard - bounded runtime behavior in the world setting, the canvas sizing in `js/main.js` and one line position in `js/render.js`, with no security, data or cross-package contract change. The browser screenshot gate at desktop and phone widths is conditional here because `js/main.js` and `js/render.js` change.
**Simplicity statement:** No tester detection, no slowed or duplicated simulation path, no per-kind gravity setting, no new config key and no render offset that draws bodies away from their physics positions. The one world gravity value slows cloth and bodies together, as the single setting already governs both. Nothing is deleted beyond the old gravity value and the old floor line position.

**Current state (verified):**

Implemented and sound (do not rebuild):

- `js/world.js:18` - `createWorld(seed, width, height)` builds the world, sets `settings: { gravityY: 900, damping: 0.99, constraintIterations: 3 }` at line 25 and calls `createOpeningState(world)`.
- `js/world.js:38` - `createOpeningState(world)` places the cloth patch at `{x: 120, y: 60}` and the three circles at `{x: 200, y: 80}` radius 18, `{x: 320, y: 40}` radius 14 and `{x: 420, y: 120}` radius 22, all with zero velocity from `makeFallingCircle`.
- `js/world.js:114` - `stepWorld(world)` advances one fixed tick of `FIXED_DT` 1/120 seconds in 2 substeps through `stepRigidBodies`, contacts, solver, cloth and wall/floor clamps, then increments `world.tick`.
- `js/bodies.js:98` - `stepRigidBodies(world, dt)` applies `world.settings.gravityY * dt` to `velocity.y`, applies `world.settings.damping` per substep at lines 99 to 101 and resolves the floor at `world.height` from line 152.
- `js/main.js:16` - the page creates the world at `createWorld(SEED, canvas.width, canvas.height)`, so `world.height` equals the full canvas backing height. The Reset handler at line 21 repeats the same call, and the resize handler at lines 28 to 32 sets `world.width` and `world.height` to the full canvas size.
- `js/main.js:37` - `frame()` accumulates real elapsed time capped at 0.25 seconds, steps at most 5 ticks per frame, then draws. The fall therefore runs in real time. Measured at HEAD `df0bc82` with `gravityY` 900: the first circle reaches the floor at tick 177 (1.48 seconds) in a 540 unit world and at tick 262 (2.18 seconds) in an 800 unit height world.
- `js/render.js:5` - `drawWorld(ctx, world, width, height)` draws the floor line at `height - 1` with line width 2 at lines 9 to 12, where the caller passes the canvas height. A resting circle bottom sits at `world.height`, which equals the canvas height, so the bottom tip of the circle coincides with the floor line at the canvas edge and no drawn space exists below the line.
- `style.css:51` - `.stage` fills the remaining body height and `#scene` fills the stage at lines 56 to 60, so the canvas bottom edge is the viewport bottom edge apart from the HUD column.
- `check.mjs:23` - the determinism block steps two seeded 960 by 540 worlds 600 ticks and compares snapshots. Later blocks assert floor friction (slip below 30 within 10 ticks at lines 72 to 76), a resting floor body at tick 600 (lines 78 to 81) and a sleeping stack at tick 600 (lines 282 to 291).

Broken / latent (root causes):

- P1 root cause: `gravityY` 900 with damping 0.99 per substep reaches a fall speed near 373 units per second, so the longest opening fall crosses a phone or desktop canvas in under about 2.2 seconds. Screenshot capture after load, reload or Reset starts later than that, so the upper positions and downward motion are never observable. Measured with the setting overridden in a headless run at HEAD: gravity 450 reaches the floor at tick 307 in height 540 and tick 475 in height 800. Gravity 300 reaches the floor at tick 454 (3.78 seconds) in height 540 and tick 688 (5.73 seconds) in height 800. Gravity 300 keeps the existing floor friction block valid (slip below 30 at tick 7) and the stack asleep by tick 600 in the same measured runs.
- P2 root cause: `world.height` equals the canvas height (`js/main.js:16`) and the floor line is drawn at `canvas.height - 1` (`js/render.js:10`). The physics floor and the canvas bottom edge coincide, so a circle at rest touches the floor line at the extreme bottom of the viewport.

**Read first (do not invent):**

- `js/world.js` - `createWorld(seed, width, height)` at line 18, the `settings` object at line 25 and `createOpeningState(world)` placements at lines 39 to 42. The gravity value and the opening placements are the only world physics inputs this phase changes.
- `js/bodies.js` - `stepRigidBodies(world, dt)` at line 92 for gravity, damping and the floor contact at `world.height`. No signature changes.
- `js/main.js` - `sizeCanvas()` at line 9, world creation at lines 16 and 21, the resize handler at lines 28 to 32 and the `drawWorld` call at line 52. This file owns the canvas-to-world height mapping.
- `js/render.js` - `drawWorld(ctx, world, width, height)` at line 5 and the floor line at lines 9 to 12. The floor line position is the only render change.
- `check.mjs` - the determinism block at lines 23 to 51, the floor friction block at lines 67 to 81 and the stack block at lines 268 to 295. These blocks bound how far the gravity value may move.
- `index.html` and `style.css` - the canvas element at `index.html:19` and the `.stage`/`#scene` sizing at `style.css:51` to 60. Read to confirm the canvas fills the stage. No edit is planned in either file.
- `docs/bodies.md` - checked for gravity, opening scene and floor line facts. The page states no gravity value, no opening placement and no floor line position, so no statement in it changes.
- `docs/requirements.md` - item 17 (gravity and damping from world settings), item 29 (the canvas renders every body) and item 53 (a preset runs on page load and animates from its built state). No value is stated, so no statement changes.

**Build plan:**

1. `js/world.js`, `createWorld` settings - change `gravityY: 900` to `gravityY: 300` at line 25. Keep `damping: 0.99` and `constraintIterations: 3` and every other field. No signature change. The opening placements in `createOpeningState` stay as they are, because the circles already start in the upper part with the longest fall the canvas allows.
2. `js/main.js`, canvas sizing - add one module constant beside the existing imports with a one line comment stating the fact it encodes in present tense, for example `// Clear space in canvas units below the floor line.` followed by `const FLOOR_MARGIN = 24;`. Add one helper `function worldHeight() { return Math.max(1, canvas.height - FLOOR_MARGIN); }` beside `sizeCanvas()`. Replace `canvas.height` with `worldHeight()` at the initial `createWorld` call (line 16), inside `onReset` (line 21) and in the resize handler assignment `world.height = worldHeight()` (line 31). `canvas.width`, `sizeCanvas()` and the `drawWorld` call stay unchanged, so `world.width` still equals the canvas width and the world coordinate width is unchanged.
3. `js/render.js`, `drawWorld` - draw the floor line at `world.height` instead of `height - 1`. Change the two points at lines 10 and 11 to `ctx.moveTo(0, world.height);` and `ctx.lineTo(width, world.height);`. Keep line width 2, stroke color and every later drawing call unchanged. The `height` parameter stays in the signature because `clearRect` at line 6 still uses it, and the sole caller at `js/main.js:52` passes the canvas size as before. A resting body bottom at `world.height` now touches the line with 24 canvas units of clear space below the line inside the canvas.
4. `check.mjs`, opening fall block - add one inline block after the determinism block (after line 51) with no new function. Build `const fallWorld = createWorld(SEED, 960, 540);`, record the three start heights `const fallStarts = fallWorld.bodies.map((body) => body.position.y);`, step 240 ticks, then throw unless every body satisfies both conditions: `body.position.y > fallStarts[index] + 20` (the fall is under way) and `body.position.y + body.radius < fallWorld.height` (no circle has reached the floor at tick 240, 2 seconds). Measured at gravity 300 the tick 240 displacement is about 197 units and the first floor contact is tick 454, so both bounds hold with margin. Keep the error messages in the file style of the neighboring blocks.
5. `check.mjs`, existing blocks - run the whole file unchanged otherwise. The floor friction block, the resting floor body at tick 600, the stack sleep block and the determinism snapshot must pass at gravity 300 without edits. Measured headless at HEAD with the setting overridden: slip falls below 30 at tick 7, the floor body rests at its tick 600 position with zero vertical velocity, and all three stack squares sleep by tick 600. If any of these blocks fails at the changed value, stop and report the failing block instead of weakening its assertion.
6. Docs - make no edit. `docs/bodies.md` states no gravity value, opening placement or floor line position, and `docs/requirements.md` items 17, 29 and 53 state no value, so nothing a reader relies on becomes false. Re-read both pages during implementation and confirm this before closing the phase. Add no page, and name no phase or plan in any permanent file.

**Callers / wiring to update:**

- `js/main.js:16` - initial `createWorld(SEED, canvas.width, canvas.height)` becomes `createWorld(SEED, canvas.width, worldHeight())`.
- `js/main.js:21` - the `onReset` recreation becomes `createWorld(SEED, canvas.width, worldHeight())`, so Reset shows the same opening fall and floor space as load.
- `js/main.js:31` - the resize handler assignment becomes `world.height = worldHeight();`.
- `js/main.js:52` - `drawWorld(ctx, world, canvas.width, canvas.height)` is unchanged. No other caller of `drawWorld`, `createWorld` or `createOpeningState` exists outside `check.mjs`, whose direct 960 by 540 worlds keep physics floor at their own height and need no edit.
- `js/render.js:10` - floor line points move from `height - 1` to `world.height`.

**Config / schema / migrations:**

- None. No config file, key, schema or migration. The gravity value is the existing `settings.gravityY` field in `createWorld`.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/world.js` - changed: `gravityY` 900 to 300 in `createWorld` settings.
- `js/main.js` - changed: `FLOOR_MARGIN` constant and `worldHeight()` helper, used at creation, Reset and resize.
- `js/render.js` - changed: floor line drawn at `world.height`.
- `check.mjs` - changed: one inline block asserting the opening fall is under way and unfinished at tick 240.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**

- Do not edit `js/vec2.js`, the solver, the narrowphase, `js/bodies.js` physics, makers, materials or sleeping values. The only physics input that changes is `settings.gravityY`.
- Do not add a tester or screenshot detection branch, a delay before stepping, a second frame loop or a time scale. The opening state steps through the same `stepWorld` path from tick 0 on load and on Reset.
- Do not offset drawing of bodies, cloth or particles. Every body renders at its physics position. The visible change comes from reserving canvas space below the floor in `js/main.js` and drawing the floor line at `world.height`.
- Do not change `createOpeningState` placements, radii, the cloth patch or the seed. Determinism of `check.mjs` rests on identical `createWorld` calls, and the fall lengthens through gravity alone.
- Do not commit `AGENT-INSTRUCTIONS/` paths with Git from the worktree, and name no plan or phase identifier in code comments, `check.mjs` messages or docs.
- Keep the `FLOOR_MARGIN` comment and any touched comment in present tense stating a fact about the layout, with no history and no banned filler wording from the documentation style guide.

**Tests:**

- New/changed/deleted: `check.mjs` - no new test function (the file is a script of inline blocks). One new inline block after line 51 asserts that at tick 240 of a fresh 960 by 540 opening world every circle has moved down more than 20 units from its start and no circle bottom has reached `world.height`. No existing block changes. Zero new test functions against the phase budget of at most 3.
- Fast gate: `node check.mjs`, `node --check js/main.js`, `node --check js/render.js`, `node --check js/world.js`, `python3 -m py_compile serve.py`, `git diff --check`. Run `node --check` once per touched `js/` file plus `js/app.js` is untouched and needs none.
- Conditional gates: browser load gate from `AGENT-INSTRUCTIONS/LOCAL/gates.md`, because `js/main.js` and `js/render.js` change. Serve under the `toy-physics-serve` lock with `python3 serve.py --port <port from AGENT-INSTRUCTIONS/LOCAL/user-test.json>`, stop only the server this session started by its own PID while holding the lock, and capture desktop and phone width screenshots as the Acceptance test states. No agent-generation gate: no `instructions/SUBAGENTS/` file changes.
- Slow gate (>2 minutes): none.

**Acceptance test:**

- **Executor:** agent.
- Browser load gate under the `toy-physics-serve` lock. Serve the tree root, open the page at desktop width, and screenshot within the first 2 seconds of load: the three circles appear in the upper part of the canvas, clear of the floor, and a second screenshot about 1 second later shows them lower. Then let the scene run to rest and screenshot again: each resting circle shows its complete round outline sitting on the floor line, with clear canvas space below the floor line to the bottom edge of the canvas. Click Reset and screenshot within 2 seconds: the circles are again in the upper part and falling. Repeat the load screenshot at phone width: circles start in the upper part and are visibly falling, and at rest they render complete on the floor line with space below it. Zero console errors at both widths, and the HUD tick counter advances during the fall.

**Completion checklist (gate):**

- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `gravityY` is 300 in `createWorld` and no other physics value, placement or signature changed.
- [ ] `worldHeight()` derives the world height at creation, Reset and resize, and the floor line in `drawWorld` sits at `world.height` with 24 units of canvas below it.
- [ ] The new `check.mjs` fall block passes, and every pre-existing block passes unedited at the changed value.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports functions added/deleted (0 added, 0 deleted). Any line counts are observations, not gates.
- [ ] Fast phase gate and the browser load conditional gate pass at desktop and phone widths; slow gates: none.
- [ ] `docs/bodies.md` and `docs/requirements.md` re-read and confirmed to state no gravity value, opening placement or floor line position that this change falsifies; no permanent file names a plan or a phase.
- [ ] Safety commit on branch `plan-b` naming only the owned paths in Touched files.
- [ ] Revision-bound verification receipt exists; acceptance screenshots pass at both widths.
- [ ] On passing evidence: compress this file into `phases/done/B5-opening-fall-and-floor-space.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** On load, reload and Reset the opening circles start in the upper part and fall visibly for several seconds before the first one reaches the floor, and a resting circle renders as a complete circle sitting on the floor line with clear space below the line inside the canvas at desktop and phone widths.
