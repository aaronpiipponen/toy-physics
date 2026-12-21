## Phase E6 - User-test remediation

**Status:** active.
**Depends on:** E1, E2, E4, E5, E3 and SV frozen contracts in `phases/done/`, the `UT` row, and the user-test report `AGENT-INSTRUCTIONS/PLANS/plan-e/user-stories/report.md`.
**Scope:** Resolve the four user-test report problems P1 to P4 in one remediation phase. P1 records the tester-browser viewport gap for the harness owners without adding tester or product resize UI. P2 makes the opening scene fit the world at phone and desktop width. P3 stops empty panel groups from showing unfinished headings or blank bordered space. P4 makes settled bodies and the floor line fully visible above the bottom edge. The user test is closed and is not retried, and no story result in the report changes.
**Gate level:** standard - bounded UI, world-layout and canvas-rendering behavior with no security, durable-data or cross-package contract change.
**Simplicity statement:** The layout is derived from the world width and height with fixed sizes, not a second physics mode or a per-viewport branch. Resize moves only items that fall outside the new bounds and keeps their world scale. No tester UI, preset, control, camera, dependency or legacy path is added, and no geometry is handled beyond realistic phone and desktop canvas sizes.

**Current state (verified):**
- `js/world.js:28-54` - `createWorld(seed, width, height)` stores `width` and `height`, then `createOpeningState(world)` places the cloth patch at fixed `{ x: 120, y: 60 }` with 10 columns, 6 rows and spacing 28 (x 120 to 372) and circles at fixed x 200, 320 and 420, ignoring `world.width` and `world.height`. At phone width the canvas backing store is about 265 by 844, so the cloth is cropped and circles at x 320 and 420 are clamped to the right wall by `collideParticles` and `collideBodies` (lines 92-124), piling the scene at the right edge.
- `js/main.js:10-35` - `sizeCanvas()` sets the backing store from the CSS box; `createWorld(SEED, canvas.width, canvas.height)` builds the world at load and in `onReset`; the `resize` listener only assigns `world.width` and `world.height`, so pinned particles and resized items can remain outside the new bounds.
- `js/bodies.js:36-47` - `stepFallingBodies(world, dt)` bounces circles at `world.height` and clamps `position.y` to `world.height - radius`. E6 is not authorized to edit `js/bodies.js`; `world.height` must remain the floor coordinate.
- `js/world.js:92-124` - `collideParticles` and `collideBodies` clamp against `world.height` as the floor, without any margin above the canvas bottom edge.
- `js/render.js:5-12` - `drawWorld(ctx, world, width, height)` strokes the floor line at `height - 1` with line width 2, directly under the bottom edge of the canvas. Bodies rest tangent to that edge, so their lower arcs touch the canvas boundary and the floor line sits at the very bottom under the bodies.
- `index.html:20-22` and `31-33` - the `tools` and `camera` `section.panel-group` elements hold only an `h2.panel-label`, and `style.css:38-41` gives every `.panel-group` `padding-top: 10px` and a top border, so the empty groups show headings and blank bordered panel area.
- `style.css:30-48,127-140` - `.panel-group` and `.panel-label` layout and phone rules define the panel contract that the fix keeps for groups holding controls.
- `check.mjs:17-42` - the opening-state block builds two `createWorld(SEED, 960, 540)` worlds, checks unique deterministic ids and identical positions after 600 ticks. Lines 116-132 check accessible names of every `button`, `select` and `input` in `index.html`. There are zero test functions.
- `js/main.js:44-62` - the frame loop calls `drawWorld(ctx, world, canvas.width, canvas.height)` and `update(world, stepStats.stepMs, fps)`; E1 counters and the fixed-tick clock are unchanged.
- `README.md:36,48,76` - README states the panel has **Readout**, **Tools**, **Toggles**, **Scenarios** and **Camera** sections and describes the floor and opening scene. The panel sentence and the presentation description change with P2 and P3.
- `AGENT-INSTRUCTIONS/PLANS/plan-e/user-stories/report.md:16-45` - defines P1 to P4 as the four real, non-interactive problems. P1 is tester-browser tooling with no product-code root cause.
- Playwright Chromium is available to the agent at viewports 960x540 and 390x844, so objective browser evidence is not blocked by the P1 tester-browser gap.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/plan-e/full-plan.md` - binding design rules including the E6 allowance for `js/world.js` and `js/render.js`, and the E6 row.
- `AGENT-INSTRUCTIONS/PLANS/plan-e/user-stories/report.md` - the four problem statements P1 to P4.
- `js/world.js` - `createWorld(seed, width, height)`, `createOpeningState(world)`, `collideParticles(world)`, `collideBodies(world)`, `stepWorld(world)`, `FIXED_DT`, `SUBSTEPS`, `SEED`.
- `js/main.js` - `sizeCanvas()`, `createWorld` calls at lines 17 and 24, the `resize` listener at lines 31-35, and the `frame()` draw call at line 60.
- `js/render.js` - `drawWorld(ctx, world, width, height)` floor stroke at lines 7-12.
- `js/bodies.js` - `stepFallingBodies(world, dt)` uses `world.height` as the floor; read-only for E6, which keeps `world.height` as the floor coordinate.
- `js/cloth.js` - `makeClothPatch(world, origin, columns, rows, spacing)` and constraint solving; unchanged.
- `js/app.js` and `js/clock.js` - unchanged HUD, Pause/Reset wiring and clock contract.
- `style.css` - `.panel-group` block and phone-width block.
- `index.html` - panel groups and controls; unchanged.
- `check.mjs` - opening-state block, deterministic trace and accessible-name block.
- `README.md` - Features and Data and limits sections.
- `AGENT-INSTRUCTIONS/PLANS/plan-e/phases/done/E1-performance-counts-and-the-stress-preset.md`, `E2-responsive-layout-and-accessibility.md`, `E4-grouped-panel-and-visible-control-states.md`, `E5-finished-presentation-at-desktop-and-phone-width.md` - frozen contracts to preserve.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - fast gate, browser-load gate, port 8911 and `toy-physics-serve` lock.

**Build plan:**
1. `AGENT-INSTRUCTIONS/PLANS/plan-e/findings/tester-viewport-gap-2026-12-21.md`, P1 - create this plan-folder note recording that the tester visual browser exposed no viewport-resize or device-emulation control and stayed at 1280x720, so the phone-width 390x844 and 960x540 steps could not be exercised there. Record that product verification uses Playwright Chromium at both viewports against the local server, no tester or product resize UI is added, no story result in the user-test report changes, and the user test is closed and not retried. This note is the harness-owner record for P1. Add no product code, UI or test for P1.
2. `js/world.js`, opening layout for P2 - add module constants after `GRAB_PULL_RATE` (line 19): `const OPENING_CLOTH = { columns: 10, rows: 6, spacing: 28, top: 60 };` and `const OPENING_CIRCLES = [{ xFraction: 0.3, yFraction: 0.15, radius: 18 }, { xFraction: 0.55, yFraction: 0.07, radius: 14 }, { xFraction: 0.78, yFraction: 0.22, radius: 22 }];`. Rewrite `createOpeningState(world)` (lines 48-54) with the same signature to compute `const clothWidth = (OPENING_CLOTH.columns - 1) * OPENING_CLOTH.spacing;` and `const originX = Math.max(0, (world.width - clothWidth) / 2);`, call `makeClothPatch(world, { x: originX, y: OPENING_CLOTH.top }, OPENING_CLOTH.columns, OPENING_CLOTH.rows, OPENING_CLOTH.spacing)`, then for each entry of `OPENING_CIRCLES` call `makeFallingCircle(world, { x: world.width * xFraction, y: world.height * yFraction }, radius)`. Keep the loop order radius 18, 14, 22 so ids, 60 particles, 104 constraints and 3 bodies stay in the same order. Do not use `world.rng` for placement and do not branch on viewport width. At a 265 by 820 phone world the cloth spans x 6.5 to 258.5 with top row y 60 and circles sit at x 79.5, 145.75, 206.7 and y 123, 57.4, 180.4. At a 960 by 540 world the cloth spans x 354 to 606 and circles sit at x 288, 528, 748.8 and y 81, 37.8, 118.8. All particles and bodies lie inside the world.
3. `js/world.js`, resize fence for P2 and requirement 40 - add exported `resizeWorld(world, width, height)` after `createWorld`. It assigns `world.width = width` and `world.height = height` as the floor coordinate, then walks every `world.particles` entry including pinned particles: clamp `position.x` to `[0, width]` and `position.y` to `[0, height]`; when either coordinate changes, set `particle.position` and `particle.previous` to the clamped coordinates so the moved particle keeps zero velocity. Then walk every `world.bodies` entry and clamp `position.x` to `[radius, width - radius]` and `position.y` to `[radius, height - radius]`. Leave ids, constraints, settings, recorded events, tick, seed and in-bounds positions unchanged. This keeps the world scale and moves only out-of-bounds items. Also update the `collideBodies` doc comment at line 110 to "Clamp bodies inside the world walls and floor."
4. `js/main.js`, floor margin and resize wiring for P4 and P2 - change the `./world.js` import at line 2 to `import { createWorld, stepWorld, SEED, resizeWorld } from "./world.js";`. Add a module constant `FLOOR_MARGIN = 24;` with a short comment stating the floor sits 24 px above the canvas bottom edge so resting circles and the floor line stay visible. Replace the two `createWorld(SEED, canvas.width, canvas.height)` calls at lines 17 and 24 with `createWorld(SEED, canvas.width, canvas.height - FLOOR_MARGIN)`. Replace the `resize` listener body at lines 31-35 with `sizeCanvas(); resizeWorld(world, canvas.width, canvas.height - FLOOR_MARGIN);`. Do not change `sizeCanvas`, the clock, `paused`, `mountApp`, `frame`, `FRAME_RATE_SMOOTHING` or the draw call. Because `js/world.js` collisions and `js/bodies.js` `stepFallingBodies` use `world.height` as the floor, this moves the physics floor and every resting circle 24 px above the canvas bottom edge without editing `js/bodies.js`.
5. `js/render.js`, floor line for P4 - in `drawWorld(ctx, world, width, height)` (lines 5-12), keep `ctx.clearRect(0, 0, width, height)`, `strokeStyle = "#a3a4b8"` and `lineWidth = 2`, and change the floor line end points from `(0, height - 1)` and `(width, height - 1)` to `(0, world.height)` and `(width, world.height)`. Keep the line drawn before constraints, particles and bodies so bodies cover only their tangent contact point. The floor line at `world.height` spans the full canvas width and sits 24 px above the canvas bottom edge in the browser.
6. `style.css`, P3 - add after the `.panel-group` rule (lines 38-41) the selector `.panel-group:not(:has(button, select, input)) { display: none; }`. It selects groups by `section.panel-group` and controls by element selector, so a named group with no `button`, `select` or `input` is omitted from layout and the accessibility tree, while a group holding a control keeps the existing `.panel-group` flex, padding, top border and `.panel-label` styling. Do not edit `index.html`.
7. `README.md`, P2, P3 and P4 prose - in the Seed fixed-tick section at line 36, after the sentence ending "floor and side walls.", add "The opening layout is placed from the world width and height, and a floor line marks the boundary above the bottom edge of the canvas." Replace the panel sentences at line 48 with "The panel is an `aside` named **Controls**. It shows a labeled section for each group that holds controls, and a group with no controls is not shown. **Pause** sits under **Toggles** and **Reset** under **Scenarios**." Keep the remaining panel, control, phone-width and stage sentences and all links unchanged. Follow `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md`: present tense, no history, no semicolons, no dashes as punctuation and no plan identifiers.
8. `check.mjs`, test adaptation for P2 and requirement 40 - import `resizeWorld` from `./js/world.js` at line 4. In the opening-state block around lines 17-42, add one local helper `assertInside(world)` that throws when any particle position is outside `[0, width]` by `[0, height]` or any body has `x - radius < 0`, `x + radius > width`, `y - radius < 0` or `y + radius > height`. Call it on `first` at tick 0, on a fresh `createWorld(SEED, 265, 844)` phone world, and on a fresh `createWorld(SEED, 729, 516)` world after `resizeWorld(resized, 265, 820)`. Keep the existing two-world deterministic trace, id, 600-tick, grab, event, clock, cap, step-mean and accessible-name assertions unchanged. Add no new test function and delete none. Add no timing assertion.

**Callers / wiring to update:**
- `js/main.js:2` - import `resizeWorld` beside `createWorld`, `stepWorld` and `SEED`.
- `js/main.js:17` - initial world height becomes `canvas.height - FLOOR_MARGIN`; `createOpeningState` consumes the world width and height.
- `js/main.js:24` - Reset world height becomes `canvas.height - FLOOR_MARGIN`; `createOpeningState` centres the opening scene at the canvas dimensions.
- `js/main.js:31-35` - resize listener calls `resizeWorld(world, canvas.width, canvas.height - FLOOR_MARGIN)` instead of assigning `world.width` and `world.height` directly.
- `js/world.js:43` - `createWorld` calls the rewritten `createOpeningState(world)`; no signature change. `createWorld` callers `js/main.js:17,24` and `check.mjs:17,18,46,55,71,72` keep the same signature.
- `js/world.js:48-54` - `createOpeningState(world)` is called only by `createWorld`.
- `js/world.js` `resizeWorld` callers - `js/main.js` resize listener and `check.mjs` bounds block only.
- `js/render.js:5-12` - `drawWorld(ctx, world, width, height)` is called only at `js/main.js:60`; keep the signature and use `world.height` for the floor line.
- `style.css:38-41` - the new selector applies to every `section.panel-group`; no HTML selector, `data-group` name or control id is added.
- `README.md:36,48` - rewrite the two statements listed in build step 7; no other README section changes.
- `js/bodies.js`, `js/cloth.js`, `js/app.js`, `js/clock.js`, `index.html`, `serve.py` and `docs/requirements.md` - no changes; `js/bodies.js` keeps using `world.height` as the floor and `docs/requirements.md` stays for the release docs pass.

**Config / schema / migrations:**
- None. No new config key, schema, migration or persistent record is added. The P1 findings note is one plan-folder record for the harness owners, not product state.
- Retained records and their named consumer/owner: none in product code.

**Touched files:**
<!-- touched-files:start -->
- `js/world.js` - changed: opening layout from world dimensions and `resizeWorld` bounds clamping
- `js/main.js` - changed: 24 px floor margin in world height and resize listener wiring
- `js/render.js` - changed: floor line drawn at `world.height`
- `style.css` - changed: empty `.panel-group` sections omitted
- `README.md` - changed: panel section and opening-scene and floor-line statements
- `check.mjs` - changed: opening bounds and resize bounds assertions in the existing opening-state block
- `AGENT-INSTRUCTIONS/PLANS/plan-e/findings/tester-viewport-gap-2026-12-21.md` - created: P1 tester-browser viewport gap record for the harness owners
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not edit `js/bodies.js`, `js/cloth.js`, `js/app.js`, `js/clock.js`, `index.html`, `serve.py` or `docs/requirements.md`. Keep `world.height` as the floor coordinate so `js/bodies.js` needs no change.
- Preserve deterministic seeded replay and fixed ticks: no change to `SEED`, `FIXED_DT`, `SUBSTEPS`, `createRng`, `stepWorld`, `advanceClock`, `recordStepMs`, `drawWorld` arguments or timing state, and no timing assertion in any check.
- Preserve the E1 clock and counter contract, the E2 accessible-name check, focus outline and reduced-motion start, the E4 panel landmark, labelled groups, layout values, control height and gaps, element-selector control styling and `aria-pressed` accent, and the E5 control hover and active colors and canvas radial backdrop.
- Do not invent a viewport-resize control, device-emulation UI, new story result, or a retry of the user test. Do not edit `user-stories/report.md` or mark any story pass or fail.
- Do not add a phone-specific layout branch, uniform world scaling on resize, a second physics path, or a fallback branch for tiny canvas dimensions. Layout derives from `world.width` and `world.height`; resize moves only out-of-bounds items and keeps the world scale.
- Do not add history or plan identifiers to `README.md`, source headers or comments. Governed prose follows the documentation style guide.
- Do not retain any new product log, receipt, hash or telemetry.

**Tests:**
- New/changed/deleted: no new test functions and no deleted test functions (REPO-RULES §3a budget 0 new). Adapt the existing `check.mjs` opening-state block by adding the `assertInside` helper calls for the 960x540 world, the 265x844 phone world and the resized world, while keeping every existing deterministic, clock and accessible-name assertion. No test file is created.
- Fast gate: `node check.mjs`; `node --check js/world.js`; `node --check js/main.js`; `node --check js/render.js`; `python3 -m py_compile serve.py`; `git diff --check`.
- Conditional gates: Browser load gate, required because `js/` modules, `style.css` and the page rendering path change. Serve the root on port 8911 from the plan-e worktree with `python3 serve.py --port 8911` while holding `toy-physics-serve`, open in Playwright Chromium at 960x540 and 390x844, confirm counters move and zero console errors, and inspect screenshots at both widths. Agent generation gate: not required, no subagent or model material changes.
- Slow gate: none.

**Acceptance test:**
- **Executor:** agent - Playwright Chromium sets viewports 960x540 and 390x844 directly and observes pixel and DOM measurements, so the P1 tester-browser gap does not block this check and the user test is not retried.
1. Take the `toy-physics-serve` lock, start the server from the plan-e worktree on port 8911 with its PID captured, and confirm the page responds.
2. Open the page in Playwright Chromium at 960x540 and wait until the three circles settle. Assert zero console errors, the tick counter advances, `step ms` and `fps` show numeric values, and Pause toggles between `Pause` with `aria-pressed="false"` and `Play` with `aria-pressed="true"`. Measure the canvas backing store as 729 by 540 and the floor line near y 516, with the bottom 24 px rows below the floor line clear of bright pixels; confirm the panel shows no Tools or Camera heading and no blank bordered group. Save `/tmp/opencode/e6/desktop.png` and open it to confirm the cloth and circles read clearly, every settled circle arc is fully visible above the floor line, and the floor line spans the canvas.
3. Open the page in Playwright Chromium at 390x844 and wait until the circles settle. Assert zero console errors, advancing tick counters and numeric `step ms` and `fps`. Measure the canvas backing store as 265 by 844, the opening cloth particles within x 6.5 to 258.5 and the three circles fully inside the canvas without any pile at the right edge, and the floor line near y 820 with the bottom 24 px clear below it. Assert `section.panel-group[data-group="tools"]` and `section.panel-group[data-group="camera"]` have computed `display: none`, the Toggles and Scenarios sections are visible with 40 px controls, the panel is no wider than one third of 390 px, and `document.documentElement.scrollWidth` equals 390. Save `/tmp/opencode/e6/phone.png` and open it to confirm the whole opening scene fits the phone stage, settled circles are fully visible above the floor line, the floor line spans the canvas, and the panel shows no empty headings or blank area.
4. Stop the server by the captured PID, confirm port 8911 no longer listens, and release the `toy-physics-serve` lock. Confirm `AGENT-INSTRUCTIONS/PLANS/plan-e/findings/tester-viewport-gap-2026-12-21.md` exists and `user-stories/report.md` is unchanged.

**Completion checklist (gate):**
- [ ] Standard gate requirements from `AGENT-INSTRUCTIONS/PLANNING/PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] P1 findings note exists with the tester-browser viewport gap, Playwright verification method and closed user test, no resize UI was added, and `user-stories/report.md` is unchanged.
- [ ] P2 opening layout fits 960x540 and 390x844, all particles and circles start inside the world, and `resizeWorld` keeps every particle and body inside resized bounds.
- [ ] P3 empty Tools and Camera groups have computed `display: none`; Toggles and Scenarios keep their E4 styling and 40 px controls; no blank panel group remains.
- [ ] P4 floor line draws at `world.height`, settled circles rest 24 px above the canvas bottom edge with full arcs visible, and the floor line is visible across the canvas at both widths.
- [ ] `check.mjs` passes and reports zero test functions added or deleted; no timing assertion was added.
- [ ] Fast phase gate passes (`node check.mjs`, `node --check` on changed `js/` files, `py_compile serve.py`, `git diff --check`).
- [ ] Browser-load conditional gate ran once at 960x540 and 390x844 with zero console errors and screenshots `/tmp/opencode/e6/desktop.png` and `/tmp/opencode/e6/phone.png` inspected.
- [ ] The named README statements are updated in this change, follow the documentation style guide, and contain no plan identifier; `docs/requirements.md` is unchanged.
- [ ] Only the listed files changed; `js/bodies.js`, `js/cloth.js`, `js/app.js`, `js/clock.js`, `index.html`, `serve.py` and `docs/requirements.md` are untouched.
- [ ] Safety commit exists on branch `plan-e` with a revision-bound verification receipt; server PID stopped, port 8911 clear and `toy-physics-serve` released.
- [ ] On passing evidence: compress this file into `phases/done/E6-user-test-remediation.md` (frozen contract only) and flip the `full-plan.md` E6 row to `done`, leaving the `REL` row ready for the user's release.

**Exit:** P1 is recorded for the harness owners, the opening scene fits the phone and desktop stage, empty panel groups no longer show unfinished headings or blank space, settled circles and the floor line are fully visible above the bottom edge, README matches the behavior, all four user-test problems are addressed, and the gate evidence is green with screenshots at 960x540 and 390x844.
