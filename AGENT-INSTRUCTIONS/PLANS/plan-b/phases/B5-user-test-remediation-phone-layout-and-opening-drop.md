## Phase B5 - User-test remediation: phone layout and opening drop

**Status:** active.
**Depends on:** B4 (`phases/done/B4-survey-remediation-contact-geometry.md`).
**Scope:** Make the page hold at a phone viewport of 390 by 844 CSS pixels and prove it: no horizontal scroll at 390px width, every `.hud` counter and the Pause and Reset buttons readable and reachable inside that width, and every opening body and cloth particle inside a 390px-wide world at tick 0. Prove the opening drop observable before rest with an early-frame capture after reload, at desktop width and at phone width. No simulation behaviour change beyond the opening placement fit in step 2. Problems P1 to P3 in `user-stories/report.md` are the input. P2 (the tester browser viewport was fixed at desktop width) is a tester tooling fact: this phase proves phone conditions with an emulated 390px viewport in the agent browser tooling instead of the fixed tester viewport, and changes no tester configuration.
**Gate level:** standard - a bounded layout and opening-placement change with a browser-load conditional gate at two widths, and no contract, schema, security or data change.
**Simplicity statement:** No camera, zoom, scaling layer, media-query redesign or responsive framework is added. The HUD keeps its wrapped flex row and its current type sizes. The opening placement fit is one clamp of the named x positions to the world width the page already passes in, so desktop positions stay byte-identical and the step loop, solver and frame timing are untouched. No legacy desktop-width behaviour is preserved as a second path and no test is added for widths other than the named phone and desktop proof.

**Current state (verified):**
- `index.html:5` - viewport meta `width=device-width, initial-scale=1` is present. `index.html:10-17` - `.hud` holds the tick, bodies, particles and constraints counters and the Pause (`#pause-button`) and Reset (`#reset-button`) buttons. `index.html:18-20` - `main.stage` holds `canvas#scene`.
- `style.css:20-26` - `.hud` is `display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; padding: 10px 14px;`. No element has a fixed width above the viewport. The desktop projection in P1 (top row to about x=639) is the unwrapped single-row extent at 1280px, not a measured 390px overflow.
- `style.css:51-60` - `.stage` is `flex: 1; min-height: 0;` and `#scene` is `display: block; width: 100%; height: 100%;`. The canvas box therefore follows the viewport width.
- `js/main.js:9-16` - `sizeCanvas()` sets the canvas backing size from `canvas.getBoundingClientRect()`, and `createWorld(SEED, canvas.width, canvas.height)` builds the world at that size on load. A 390px viewport gives a 390px world with no code path to change. `js/main.js:28-32` - a resize updates `world.width` and `world.height` only.
- `js/main.js:37-54` - `frame()` caps elapsed time at 0.25 seconds, runs at most 5 ticks per frame at `FIXED_DT` (`1/120` in `js/world.js:8`), and discards a leftover accumulator at or over one tick. `js/main.js:59-73` - `queueFrame()` runs the same `frame()` from a 34 millisecond timer when the animation frame callback stays pending. A screenshot taken 1500 milliseconds or more after load therefore already shows tick 180 or later, and a resting scene at tick 501 or 951 (P3) is expected under that timing. The falling window itself is about one second: gravity 900 (`js/world.js:24`) over the roughly 550px to 610px desktop drop (canvas height about 675px at a 1280 by 720 viewport) first reaches the floor at about tick 135.
- `js/world.js:35-41` - `createOpeningState(world)` places absolute coordinates regardless of `world.width`: cloth patch at origin `{x: 120, y: 60}` (`makeClothPatch(world, origin, 10, 6, 28)` in `js/cloth.js:5` spans x 120 to 372 and y 60 to 200), and circles at `{x: 200, y: 80}` radius 18, `{x: 320, y: 40}` radius 14 and `{x: 420, y: 120}` radius 22. At width 390 the largest circle outline spans x 398 to 442, outside the world. `collideBodies` (`js/world.js:76-102`) clamps it to the right wall on the first tick and flips its x velocity, so the phone opening starts clipped and clamped.
- `check.mjs:16-43` - the headless check builds 960 by 540 worlds, steps 600 ticks and asserts rest positions and replay equality. It asserts nothing about a 390px world, tick 0 placement, or fall progress before rest.
- `docs/requirements.md:64-65,69-70` - items 64, 65, 69 and 70 already require the phone-width layout, readable counters, a zero-error phone-size load and a final browser check at both widths. No requirement text changes.
- `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md:1` - no accepted reference element exists. The elements this phase touches are the existing `.hud` row, `.counter` spans and Pause/Reset `button` elements in `style.css:20-49`, reused in place. No new element is added, so no reference element is proposed.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - the browser-load gate serves `python3 serve.py --port 8912` under the `toy-physics-serve` lock and requires counters moving, zero console errors and screenshots at desktop width and phone width.

**Read first (do not invent):**
- `style.css:20-60` - the `.hud`, `.counter`, `button`, `.stage` and `#scene` rules named above. This is the whole layout surface.
- `index.html:5,10-20` - the viewport meta, the six HUD children in order, and the canvas element.
- `js/world.js:17-41` - `createWorld(seed, width, height)` and `createOpeningState(world)` with the exact absolute placements. `world.width` and `world.height` are the values the clamp reads.
- `js/cloth.js:5-16` - `makeClothPatch(world, origin, columns, rows, spacing)` places particles at `origin.x + column * spacing`. The patch extent is `origin.x` to `origin.x + 9 * spacing`.
- `js/main.js:9-32,37-54` - `sizeCanvas()`, the load and resize wiring, and the capped frame loop. The 5-tick cap and 0.25 second elapsed cap are the settled timing and stay.
- `js/bodies.js:7` - `makeFallingCircle(world, position, radius, density = 1, material = "default")`. Signature unchanged.
- `check.mjs:1-43` - the import block, `snapshot(world)` and the opening replay block the new assertions sit beside.
- `docs/requirements.md:64-65,69-70` - the requirement clauses this phase makes true.

**Build plan:**

1. `style.css`, `.hud` and `.stage` - measure first at the emulated phone viewport in step 5, then apply only a measured fix. Pass criteria: `document.documentElement.scrollWidth` is at most 390, every `.hud` child bounding box lies within x 0 to 390 with no overlap between siblings, and Pause/Reset are visible and clickable inside the viewport. The current wrapped row (`style.css:20-26`) is expected to pass as-is at 390px, since the six children wrap onto two lines inside the padded row. If, and only if, a measured child exceeds 390px or siblings overlap, fix it inside `style.css` by tightening `.hud` padding and gap for narrow widths with one block:
   ```css
   @media (max-width: 480px) {
     .hud {
       padding: 8px 10px;
       gap: 6px 12px;
     }
   }
   ```
   and add `min-width: 0;` to `.stage` only if the measured overflow is traced to the stage. Counter and button font sizes, colours, borders and radii stay as they are. Do not add `overflow-x: hidden` to `html`, `body` or `.stage`: clipping an overflowing row is a masking fix, not a fit, and the measurement in step 5 must show every child inside the viewport with no clipping rule present.
2. `js/world.js`, `createOpeningState(world)` (`js/world.js:35-41`) - clamp the opening x placements to `world.width` so every opening outline starts inside the world at any width the page passes in. Keep the y placements, radii, densities, materials and the cloth patch shape (10 columns, 6 rows, spacing 28) unchanged. Replace the three `makeFallingCircle` position literals and the cloth origin literal with:
   - cloth origin: `{ x: Math.min(120, Math.max(0, world.width - 9 * 28)), y: 60 }`
   - circle 1: `{ x: Math.min(200, Math.max(18, world.width - 18)), y: 80 }`, radius 18
   - circle 2: `{ x: Math.min(320, Math.max(14, world.width - 14)), y: 40 }`, radius 14
   - circle 3: `{ x: Math.min(420, Math.max(22, world.width - 22)), y: 120 }`, radius 22
   At width 960 and at width 540 every value equals the current literal, so desktop and headless behaviour is unchanged. At width 390 the results are cloth origin x 120 (patch spans 120 to 372, inside), circles at x 200, 320 and 368, each outline fully inside 0 to 390, and no two circles overlap (circle 2 at `{x: 320, y: 40}` radius 14 and circle 3 at `{x: 368, y: 120}` radius 22 are about 93px apart centre to centre). No new helper, no parameter, no signature change. `js/world.js` step order in `stepWorld` is untouched.
3. `js/main.js` - no change. `sizeCanvas()` already sizes the world from the canvas box at load (`js/main.js:15-16`) and on Reset (`js/main.js:20-21`), so a phone reload rebuilds the opening scene through the clamped placement in step 2. The frame loop caps (`js/main.js:40,45,50`) and the 34 millisecond timer fallback (`js/main.js:67-72`) stay exactly as they are. The early-frame proof in step 5 is a capture-timing method, not a timing change.
4. `check.mjs` - add one phone-world assertion block after the opening replay block (`check.mjs:39-43`), using the existing imports. No new test function, no new file. The block:
   - builds `const phoneWorld = createWorld(SEED, 390, 844);`
   - asserts at tick 0 that every body outline lies inside the world: for each body, `position.x - radius >= 0`, `position.x + radius <= 390`, `position.y - radius >= 0` and `position.y + radius <= 844`, throwing with the body index and the values on failure. This fails on the current code for the third circle (398 to 442) and passes after step 2.
   - asserts at tick 0 that every cloth particle has `0 <= position.x <= 390`.
   - asserts the third circle starts clamped and the first circle starts falling observable: step `phoneWorld` 30 ticks with `stepWorld`, then assert every body has `position.y` greater than its tick 0 `position.y` (capture the tick 0 positions in a local array before stepping) and every body still has `position.y < 844 - radius` (not yet at rest). Record tick 0 positions before stepping the phone world, since `stepWorld` mutates them.
   No existing assertion changes. Desktop placement is already covered by the 960 by 540 replay block, and step 2 keeps those values identical at width 960.
5. Browser proof (agent-executed, step 6 of the acceptance test) - serve the root under the `toy-physics-serve` lock on port 8912, then at each width (desktop 1280 by 720 and emulated phone 390 by 844):
   - load the page and confirm zero console errors and moving counters,
   - for the early-frame capture: reload the page and take the screenshot as the first capture after load with no settle wait and no intervening page-changing action, recording the tick counter value visible in that screenshot. Pass bound at both widths: the tick counter in the capture is at most 60 (0.5 seconds of simulation at `FIXED_DT` 1/120) and no circle touches the stage floor in the image. At tick 60 the circles have dropped about 112px from their starts and remain hundreds of pixels above the floor at both the desktop canvas height (about 675px at 1280 by 720) and the phone canvas height (about 754px at 390 by 844), so the bound does not depend on the exact floor-arrival tick at either width. If a capture shows a tick above 60, reload and capture again as the first action after navigation, at most 3 attempts per width, recording the tick value of every attempt. If no attempt lands at or under 60, report that as a capture-tooling blocker in the receipt with the recorded tick values, and rely on the step 4 headless block for the falling-window proof. The headless block is the deterministic proof, the browser capture the on-screen corroboration. Report the passing tick value in the early capture in the receipt.
   - for the phone width: measure `document.documentElement.scrollWidth`, confirm it is at most 390, confirm every `.hud` child (4 counters, Pause, Reset) has a bounding box inside x 0 to 390, and confirm no two `.hud` children overlap (pairwise bounding-box intersection of the six children is empty). Click Pause and confirm the tick counter stops advancing. Click Reset: Reset rebuilds the world but does not clear the paused state (`js/main.js:19-25` recreates the world without touching `paused`, and `js/app.js:12-15` keeps the button labelled Play), so the tick counter reads 0 with the circles static in the air. Then click the same button again (labelled Play while paused, `js/app.js:14`) and confirm the tick counter advances and the circles fall inside the stage.
6. Docs - no `docs/` page changes. `docs/requirements.md` items 64, 65, 69 and 70 already state the required behaviour, and no page states opening coordinates, viewport sizes or capture timing. `README.md` names no layout behaviour. If step 1 applies the media query, no page text changes either, since no page describes HUD spacing.

**Callers / wiring to update:**
- `js/main.js:16,21` - `createWorld(SEED, canvas.width, canvas.height)` on load and Reset. No edit: the clamped placements read `world.width`, which these calls already supply.
- `js/main.js:28-32` - resize handler updates `world.width`/`world.height` only. No edit: a resize after load does not re-place the opening scene, and `collideBodies` already keeps bodies inside the resized world (requirement 40). Re-placing on resize is out of scope.
- `js/world.js:30` - `createWorld` calls `createOpeningState(world)` after setting `world.width` (`js/world.js:22-23`). No edit: the clamp reads the already-set width.
- `check.mjs` - no caller change. The phone block added in step 4 reuses `createWorld`, `stepWorld` and `SEED` from the existing import at `check.mjs:3`.

**Config / schema / migrations:**
- None. No config key, setting, migration, generated file or storage change.
- Retained records and their named consumer/owner: none. The phase adds no persisted fact, log or receipt field.

**Touched files:**
<!-- touched-files:start -->
- `js/world.js` - changed: `createOpeningState` clamps the cloth origin x and the three circle x placements to `world.width`, desktop values unchanged.
- `style.css` - changed only if the step 5 phone measurement shows a child past 390px or overlapping siblings: one narrow-width `.hud` padding and gap block, plus `min-width: 0` on `.stage` only if the overflow traces there. Expected to need no change.
- `check.mjs` - changed: one phone-world assertion block (tick 0 containment and fall-before-rest at 390 by 844) beside the opening replay block.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT change `stepWorld` step order, `FIXED_DT`, `SUBSTEPS`, gravity, damping, contact solving, sleeping or any `js/bodies.js`, `js/collision.js` or `js/cloth.js` behaviour. The only simulation-adjacent edit is opening placement.
- MUST NOT change `js/main.js` frame timing: the 0.25 second elapsed cap, the 5 tick per frame cap, the accumulator discard and the 34 millisecond timer fallback all stay.
- MUST NOT mask overflow with `overflow-x: hidden` on `html`, `body` or `.stage`, and MUST NOT shrink `.counter` or `button` font size below the current 15px counter size. A fit that hides or shrinks the readouts fails requirements 64 and 65.
- MUST NOT add a camera, zoom, world scaling, device-pixel-ratio handling or a second layout path for phone widths. The world is the canvas box at every width.
- MUST NOT rename, move or restructure `.hud` children, the counters or the Pause/Reset buttons. Reuse the existing elements in place (no accepted reference element exists; see ui-reference).
- MUST NOT touch `js/vec2.js`, the shared floor and wall clamps, tester configuration in `AGENT-INSTRUCTIONS/LOCAL/user-test.json`, or any `user-stories/` file. P2 is answered by the emulated viewport proof, not by editing the tester setup.
- No build step, backend, dependency or external asset. Every path stays relative (hard invariant 1). All randomness stays in `js/rng.js` and the tick advances in fixed steps (hard invariant 2). The phase is completable on this branch in table order and defers nothing to another plan (hard invariant 4).

**Tests:**
- New/changed/deleted: `check.mjs` - one added phone-world assertion block (not a test function; `check.mjs` is a single script): tick 0 containment of every opening body outline and cloth particle at 390 by 844, and after 30 ticks every body below its tick 0 `position.y` and still above the floor. Zero new test functions (REPO-RULES §3a budget untouched), zero deleted. No existing assertion adapted, because the desktop values step 2 preserves are already asserted by the 960 by 540 replay block.
- Fast gate (per `AGENT-INSTRUCTIONS/LOCAL/gates.md`): `node check.mjs`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, and `git diff --check`.
- Conditional gates: browser load (page and `js/` module changed) at desktop width and phone width per step 5, under the `toy-physics-serve` lock. Agent-generation gate: none, no agent material changes.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Steps:
  1. Run `node check.mjs` and confirm it prints `ok`, including the new phone-world block (the block fails on the pre-change code for the third circle at x 420 in a 390 world).
  2. Serve the root with `python3 serve.py --port 8912` under the `toy-physics-serve` lock. At desktop width 1280 by 720, reload the page and capture the first frame with no settle wait and no intervening action: the screenshot shows the three circles in the air with none touching the floor, and the tick counter visible in it is at most 60 (record the value; up to 3 reload-and-capture attempts, per step 5 of the build plan). Confirm zero console errors and advancing counters.
  3. At the emulated phone viewport 390 by 844, load the page: confirm `document.documentElement.scrollWidth` is at most 390, all four counters and Pause/Reset have bounding boxes inside x 0 to 390 with pairwise-empty intersections, and zero console errors. Take the early-frame capture after reload with no settle wait under the same tick-at-most-60 bound: circles visible in the air inside the stage edges, none clipped at the right edge. Confirm the circles then fall and rest on the visible floor.
  4. At phone width, click Pause and confirm the tick counter stops advancing. Click Reset and confirm the tick counter reads 0 with the circles static in the air (Reset does not unpause). Click the same button again, labelled Play while paused, and confirm the tick counter advances and the circles fall inside the stage. Take the settled phone screenshot after they rest.
  5. Save the four screenshots (desktop early frame, desktop settled, phone early frame, phone settled) and name what each shows in the receipt, including the tick value in each early frame.
- Browser proof at objective level only (UI-BUILDING §6): measured scroll width, measured child bounding boxes inside the viewport, and the tick values in the captures. Subjective look and feel judgment remains the user's at the next user test.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `createOpeningState` in `js/world.js` clamps the cloth origin x and all three circle x placements to `world.width` exactly as step 2 states, with y placements, radii and patch shape unchanged, and desktop-width values identical to the literals they replace.
- [ ] `style.css` is unchanged, or carries only the step 1 narrow-width `.hud` block (and `.stage` `min-width: 0` only if traced), with no `overflow-x` clipping rule and no font size reduction.
- [ ] `js/main.js`, `js/bodies.js`, `js/collision.js`, `js/cloth.js` and `js/vec2.js` are untouched.
- [ ] `node check.mjs` prints `ok` with the new phone-world block, and the block is confirmed to fail on the pre-change placement.
- [ ] Browser load passes at desktop 1280 by 720 and emulated phone 390 by 844 under the `toy-physics-serve` lock: zero console errors, counters move, phone `scrollWidth` at most 390, every HUD child inside the viewport with no pairwise overlap, Pause stops the tick counter, Reset returns the tick counter to 0, and the Play-labeled button resumes the fall at phone width.
- [ ] Early-frame captures at both widths show the circles in the air before rest with the tick counter at most 60 in each capture, with every attempt tick value recorded (at most 3 attempts per width).
- [ ] Test budget respected (REPO-RULES §3a); receipt reports functions added/deleted (0 added, 0 deleted). Any line counts are observations, not gates.
- [ ] Fast phase gate and the browser-load conditional gate pass; slow gates: none.
- [ ] The named `docs/` pages are updated in this change, none is stale or wrong, and none refers to a plan. (Named set: none. `docs/requirements.md` items 64, 65, 69, 70 already state the behaviour.)
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence.
- [ ] On passing evidence: compress this file into `phases/done/B5-user-test-remediation-phone-layout-and-opening-drop.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** At a 390 by 844 phone viewport the page loads with zero console errors, no horizontal scroll, all counters and Pause/Reset readable and reachable inside the width, and the opening cloth and circles start fully inside the world. A reload at desktop width and at phone width observably shows the circles falling before they rest, captured in an early frame, and the settled scene is unchanged from the pre-phase behaviour at desktop width.
