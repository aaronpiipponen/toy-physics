## Phase D5 - User-test remediation: preset visibility and paused state

**Status:** active (remediation, user-test failures P1 to P5 in `user-stories/report.md`)
**Depends on:** D4 (`phases/done/D4-survey-remediation-import-validation-and-replay-size.md`); frozen D2 and D3 records under `phases/done/`.
**Scope:** Make the five reported expectations true in one phase: Stack Corner and Stress visibly fill the scene as built (P1, P2); the replay-after-a-load story variant A names an importable context file (P3); Load enters paused (P4); switching preset and Reset run the rebuilt scene (P5). Scenario file format, preset names and counts, serialization, and replay are unchanged except for the one contract clause named below.
**Gate level:** standard - bounded runtime changes to preset builds, the paused flag wiring, and one small body-collision step, proven by the headless check and the browser-load gate at desktop and phone widths.
**Simplicity statement:** The collision step is circle against circle positional separation with equal-split velocity removal only: no mass, inertia, friction, restitution, polygon, spatial-hash framework, or sleeping. It does not handle body against particle contact, and a saved scenario whose bodies deeply overlap settles by separation over the following ticks rather than raising an error. No legacy format support is added and no code is deleted; the saved `paused` field stays written for record-shape compatibility and stops deciding the state after a load (see Contract change).

**Contract change (explicit):** The D2 frozen clause "load and import assign the loaded world ... and restore the paused state through `update.setPaused`" and `docs/requirements.md` item 54 ("The paused or playing state survives a save and load round trip") are superseded by this phase. The defect is in that contract, not only in `js/main.js`: a scene saved while playing loads running, so the loaded scene cannot be inspected at its saved tick and the replay-after-a-load story step that expects an unchanged tick after Load cannot pass. From this phase, Load and Import always enter paused. Every other D2 and D3 clause stands: record shape `{ paused, world }`, slot keys, loud errors, constraint endpoints as indices, `replayBase` cleared by load and import, and the `reset a preset before replay` refusal.

**Current state (verified):**

Implemented and sound (do not rebuild):
- `js/app.js:29` `update.setPaused(next)` is the one owner of the paused flag, the Pause and Play button label, and the `hooks.onTogglePause` call that syncs `js/main.js` `paused`. It works; no change there.
- `js/scenarios.js:117` `loadScenario` and `js/scenarios.js:145` `parseScenario` return `{ world, paused }` correctly, and `js/main.js:63` refuses Replay with `reset a preset before replay` after a load because `replayBase` is nulled. Import works headlessly (`check.mjs:124`); P3 is a story-suite gap, not a product gap.
- `js/world.js:19` `serializeWorld` and `js/world.js:48` `deserializeWorld` round trip bodies as `{ kind, position, velocity, radius }`. The collision step below uses only those fields, so saved files stay valid.

Broken (root causes, measured):
- P1 and P2 share one root cause: no body against body collision exists on this branch. `js/bodies.js:11` `stepFallingBodies` applies gravity and a floor bounce per body, and `js/world.js:170` `collideBodies` clamps walls and floor only. Measured in Node at 960 by 540 after 600 ticks: Stack Corner collapses from 30 distinct positions to 6 distinct positions, every body at y 524 (all five rows fallen through each other onto the floor line, one visible row of six). Stress compresses to y range 530 to 536, a strip one largest-radius thick at the floor. `buildStackCorner` (`js/scenarios.js:69`) lays an exact-touch 6 by 5 grid and `buildStress` (`js/scenarios.js:84`) scatters 2000 seeded circles over the upper 60 percent at over-unit density; with nothing to stop them, both end as overlapping floor rows.
- P4: `js/main.js:50` and `js/main.js:60` call `update.setPaused(loadedPaused)`. The story saves while playing, so the slot holds `paused: false`; after the user pauses and presses Load, `setPaused(false)` flips the button back to Pause and the tick advances. Matches the report exactly.
- P5: `js/main.js:36` `onPresetChange` and `js/main.js:33` `onReset` rebuild the world and never touch the paused flag, so a preset chosen while paused stays paused at tick 0. `buildSelectedPreset` (`js/main.js:21`) already zeroes the accumulator.
- P3: `user-stories/replay/replay-after-a-load/A.md` asks for the Import half of its goal but names no context file, and the folder holds none. The exporting story shows the suite convention: `user-stories/exporting/export-and-import-a-scenario/A.md:3` names its provided `imported-scenario.json`.

**Read first (do not invent):**
- `js/bodies.js` - `makeFallingCircle(world, position, radius)` at line 4 and `stepFallingBodies(world, dt)` at line 11; bodies are plain `{ kind, position, velocity, radius }`, no mass field exists.
- `js/world.js` - `stepWorld(world)` at line 186 runs `stepFallingBodies` per substep then `collideBodies(world)` at line 170 (wall and floor clamp). The new resolution runs inside `stepFallingBodies`, before that clamp.
- `js/scenarios.js` - `seededRange(world, low, high)` at line 15, `buildStackCorner` at line 69, `buildStress` at line 84, `PRESETS` at line 180. Preset builds consume `world.rng` only through `seededRange`, so a build stays reproducible.
- `js/main.js` - hooks at lines 32 to 78; `paused` at line 31 is written only through `onTogglePause`, which `update.setPaused` calls.
- `user-stories/exporting/export-and-import-a-scenario/imported-scenario.json` - the valid scenario record shape to copy for the new context file (version 1, tick 120, `paused: true`).
- `check.mjs:49` - the preset build-twice block to extend; `docs/scenarios.md` lines 16 and 20 for the two sentences this phase replaces.
- `docs/requirements.md` items 24, 27, 53 and 54 - item 24 (a stack settles) and item 53 (a preset runs on page load) already state the expected behavior; item 54 is rewritten by this phase.

**Build plan:**

1. `js/bodies.js`, `stepFallingBodies(world, dt)` - after the existing integrate and floor-bounce loop, add an unexported `resolveCirclePairs(world)` helper in the same file and call it twice. Exact behavior per pass:
   - Return at once when `world.bodies.length < 2`.
   - `cellSize` is twice the maximum body radius in the world. Build a `Map` from cell key `` `${cellX},${cellY}` `` to body indices in body order, with `cellX = Math.floor(body.position.x / cellSize)` and the same for y.
   - For each body index `i` in order, for cell offsets `-1, 0, 1` in both axes in that fixed order, for each index `j` in the cell with `j > i`: `dx`, `dy`, `minDist = bi.radius + bj.radius`, `distSq`. Skip when `distSq >= minDist * minDist`. When `distSq` is 0, use normal `(1, 0)` and `dist` 0; otherwise `dist = Math.sqrt(distSq)` and the normal is `(dx / dist, dy / dist)`.
   - Positional separation: `overlap = minDist - dist`; move `bi` by `-normal * overlap / 2` and `bj` by `+normal * overlap / 2`.
   - Velocity: `approach = (bj.velocity.x - bi.velocity.x) * nx + (bj.velocity.y - bi.velocity.y) * ny`; when `approach < 0`, apply `bi.velocity += normal * approach / 2` component-wise and `bj.velocity -= normal * approach / 2` component-wise, which removes the approach speed and leaves tangential velocity untouched.
   - No signature changes, no new exports, no imports. One present-tense comment states that pairs share the separation equally because a body carries no mass. `collideBodies` in `js/world.js` still runs after each substep and re-clamps walls and floor, so no change there.
2. `js/scenarios.js`, `buildStackCorner(world)` - keep radius 16, 6 columns and 5 rows (30 bodies). Change placement to nested rows: `x = radius + column * radius * 2 + 2 + (row % 2 === 1 ? radius : 0)` and `y = world.height - radius - row * radius * Math.sqrt(3)`, so each upper row sits in the pockets of the row below instead of directly on top of it. Everything else in the function stays.
3. `js/scenarios.js`, `buildStress(world)` - replace the scattered placement with seeded rows built upward from the floor, still exactly 2000 bodies:
   - `let placed = 0; let bottom = world.height; let row = 0;`
   - `while (placed < 2000)`: `r = seededRange(world, 6, 10)`; `y = bottom - r`; `offset = (row % 2 === 1 ? r : 0)`; `prevR` is the previous row radius, `0` on row 0.
   - Inner loop `for (let x = r + offset; x <= world.width - r && placed < 2000; x += r * 2)`: `makeFallingCircle(world, { x, y }, r)`, `placed += 1`.
   - After the row: `bottom -= (r + prevR) * 0.9`, where `prevR` is the previous row radius and `0` before the first row. Row 1 therefore sits `(r1 + r0) * 0.9` above row 0, a slight nestling overlap that the pair resolution in step 1 separates within the first ticks. Then set `prevR = r` and `row += 1`.
   - At 960 by 540 this builds about 34 rows averaging radius 8, a pile about 470 units tall from the floor, which is the visible fill P2 expects. At phone width the pile rises past the top of the canvas; the visible part still fills the scene, and no body is clamped at the top. Supported viewports are far wider than `4 * 10`, so every row places at least the first column and `bottom` decreases every row: the loop always terminates.
   - One `seededRange` call per row keeps the build reproducible (`check.mjs:53` build-twice equality) and keeps replay-after-reset deterministic.
4. `js/main.js`, `onLoadScenario` (line 45) and `onImportScenario` (line 55) - destructure only `{ world: loadedWorld }` from `loadScenario` and `parseScenario`, and replace `update.setPaused(loadedPaused)` with `update.setPaused(true)` in both. Loaded and imported scenes enter paused at their saved tick, button reading Play. `replayBase = null` and `accumulator = 0` stay.
5. `js/main.js`, `onPresetChange` (line 36) and `onReset` (line 33) - after `buildSelectedPreset()`, call `update.setPaused(false)` in both handlers, so a preset switch or a Reset starts the rebuilt scene running (P5). Do not put this inside `buildSelectedPreset`: it also runs at startup (line 30) before `mountApp` returns `update`. `accumulator = 0` inside `buildSelectedPreset` stays, so the rebuilt scene starts stepping from tick 0 on the next frame.
6. `AGENT-INSTRUCTIONS/PLANS/plan-d/user-stories/replay/replay-after-a-load/imported-scenario.json` - create a context file copied from the exporting story record (`paused: true`, version 1, tick 120, 4 particles, 2 bodies, 960 by 540). No product change serves P3.
7. `AGENT-INSTRUCTIONS/PLANS/plan-d/user-stories/replay/replay-after-a-load/A.md` - add one sentence naming the provided file, following the exporting story convention: "A file provided with this story, `imported-scenario.json`, is a saved scene you can upload through the Import control." The goal sentence already states the Import expectation; keep it. Do not edit `user-stories/report.md` (the merged evidence this phase answers) or any other story.
8. `check.mjs` - extend the existing preset block (after line 59, inside the same script flow, no new functions):
   - Stack Corner: build via `buildPreset`, step 600 ticks, then assert at least 28 distinct rounded body positions (`Math.round(x)` and `Math.round(y)` pairs in a `Set`) and `maxY - minY > 60`. Before the fix this measured 6 distinct positions and range 0; a nested settled stack measures 30 distinct and about 111 to the top row.
   - Stress: build via `buildPreset`, step 600 ticks, then assert `maxY - minY > world.height * 0.55` and more than 1800 distinct rounded positions. Before the fix the range measured 6; the row-built pile at 960 by 540 measures about 470.
   - The existing build-twice equality assert at line 53 covers reproducibility of both new builds unchanged.
9. `docs/scenarios.md` - in Presets, add that Stack Corner builds nested rows of circles in the lower left corner and Stress builds seeded rows of circles from the floor upward (2000 bodies). In Saving and loading, replace "with its paused or playing state" with the behavior from step 4: Load restores the scene paused, with Play shown, at the saved tick, and Import does the same. Keep the line that loading does not change the selected preset.
10. `docs/requirements.md` - rewrite item 54 to: "Loading a saved slot or importing a scenario file leaves the scene paused at the saved tick, with the Play button shown." No other requirement text changes; items 24, 27, 43, 44, 49, 50, 51, 53, 55 and 56 already state what this phase makes true. `README.md` holds no statement about presets or paused state (grep returns nothing), so it is not touched.

**Callers / wiring to update:**
- `js/world.js:190` - `stepWorld` calls `stepFallingBodies(world, dt)` per substep; signature unchanged, no edit. The pair resolution runs inside it, before `collideBodies` at line 193.
- `js/scenarios.js:180` `PRESETS` - build function references unchanged; `buildStackCorner` and `buildStress` keep their names and signatures. `replayScenario` (line 154) builds through `preset.build`, so replay of a fresh run uses the new placements with no change.
- `js/main.js` hooks only: `onLoadScenario`, `onImportScenario`, `onPresetChange`, `onReset`. `js/app.js` has no changes; `mountApp` hooks and `setPaused` are untouched.
- `check.mjs` imports (`PRESETS`, `saveScenario`, `loadScenario`, `parseScenario`, `replayScenario`) unchanged; only inline asserts are added in the preset block.
- Story suite wiring: the new context file sits beside `A.md` in its story folder, which is the location the suite presents as provided files (the exporting story folder is the precedent).

**Config / schema / migrations:**
- None. No config keys, no migrations, no new files in product code.
- Scenario record shape unchanged: `serializeScenario(world, paused)` still writes `paused` and `loadScenario` and `parseScenario` still return it, so files exported before this phase import after it. The retained `paused` field has no load-time consumer after step 4; it stays because it is part of the frozen D2 record shape other branches read. No new retained field, log, or receipt.

**Touched files:**
<!-- touched-files:start -->
- `js/bodies.js` - changed: `stepFallingBodies` gains two passes of circle-pair separation and approach-velocity removal per substep.
- `js/scenarios.js` - changed: `buildStackCorner` nests its rows; `buildStress` builds seeded floor-up rows, still 2000 bodies.
- `js/main.js` - changed: load and import enter paused; preset change and Reset enter running, through `update.setPaused`.
- `check.mjs` - changed: Stack Corner and Stress settle asserts added to the existing preset block; zero new test functions.
- `docs/scenarios.md` - changed: preset build descriptions and the load and import paused behavior.
- `docs/requirements.md` - changed: item 54 rewritten to the load and import paused behavior.
- `AGENT-INSTRUCTIONS/PLANS/plan-d/user-stories/replay/replay-after-a-load/A.md` - changed: names the provided context file.
- `AGENT-INSTRUCTIONS/PLANS/plan-d/user-stories/replay/replay-after-a-load/imported-scenario.json` - created: valid scenario record for the Import half of variant A.
- Adds: nothing (no migrations, generated files, or configuration keys).
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT change preset names, panel order, or counts: Stack Corner stays 30 bodies and 0 particles, Stress stays 2000 bodies and 0 particles, Opening stays 3 bodies and 60 particles.
- MUST NOT change the scenario record shape, `SCENARIO_VERSION`, slot keys, or any `js/world.js` serialization. The only superseded clause is the D2 paused-restore behavior named under Contract change.
- MUST NOT add a second paused owner: `update.setPaused` in `js/app.js` remains the only writer of the flag and the button label, reached through the hooks as now.
- MUST NOT use `Math.random` or time anywhere in the new placement or resolution code; order of pair checks is body index and fixed cell offsets, so replays stay identical at a tick.
- MUST NOT build a general rigid-body solver, spatial-hash module, or mass model. The equal-split pair step in `js/bodies.js` is the whole collision change; anything larger belongs to the rigid-body plan, not this remediation.
- MUST NOT edit `user-stories/report.md`, other story files, or the passed exporting story. Its `paused: true` context file still imports paused under step 4, so its expectations hold unchanged.
- MUST NOT add test functions. `check.mjs` grows inline asserts only (REPO-RULES §3a cap for D5 is 3; this phase uses 0 new functions).
- MUST NOT write plan narration into code comments or docs. Comments state present behavior only, per `DOCUMENTATION-STYLE-GUIDE.md`.

**Tests:**
- New/changed/deleted: `check.mjs` - changed, inline asserts in the existing preset block: Stack Corner after 600 ticks has at least 28 distinct rounded positions and y range over 60; Stress after 600 ticks has y range over 0.55 of world height and over 1800 distinct rounded positions. Zero new test functions, zero deleted (REPO-RULES §3a; maximum 3 new, not a quota).
- Fast gate: `node check.mjs`; `node --check` on `js/main.js`, `js/scenarios.js`, `js/bodies.js` and every other `js/` file; `python3 -m py_compile serve.py`; `git diff --check`. Plus re-read of the two changed docs pages for accuracy.
- Conditional gates: browser load (a `js/` module changed) at desktop width and at phone width, under the `toy-physics-serve` lock, server on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` (`base_url` port 8911), started and stopped by the implementer with its own PID only. Zero console errors at both widths.
- Slow gate (>2 minutes): none. The 600-tick Stress settle in `check.mjs` is expected to take seconds.

**Acceptance test:**
- **Executor:** agent.
- Serve the root with `python3 serve.py --port 8911` under the `toy-physics-serve` lock (take the lock first; stop only the server PID this session started).
- Desktop width: select Stack Corner, wait several seconds, screenshot: a nested block of circles about 5 rows tall stands in the lower left corner, counters 30 bodies, 0 particles, tick rising. Select Stress: circles fill most of the canvas height from the floor up, counters 2000 bodies, tick rising, Pause still responds. Phone width: repeat both selects; both scenes visibly fill their visible area with no horizontal scroll and no overlapping controls.
- P4 replay: run any preset a few seconds, type `replay after load`, Save, press Pause, press Load. Expected: status `loaded scenario "replay after load"`, button reads Play, tick holds still over several seconds. Press Replay: status `reset a preset before replay`, tick and counters unchanged. Press Reset, then Replay: status `replayed scenario`.
- P5 replay: pause Ball Rain, choose Opening. Expected: Opening replaces it (3 bodies, 60 particles), button reads Pause, tick rises from 0 without pressing Play.
- P3 replay: upload the story context file `user-stories/replay/replay-after-a-load/imported-scenario.json` through Import, then press Replay. Expected: status `imported scenario` on upload, scene paused with Play shown, then `reset a preset before replay`.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `js/bodies.js` pair resolution runs inside `stepFallingBodies` with the exact pass structure in step 1; deterministic order; equal split; no new exports or imports.
- [ ] Stack Corner builds 30 nested bodies in 6 columns by 5 rows; Stress builds 2000 bodies in seeded floor-up rows; preset names, order, and counts unchanged.
- [ ] Load and Import enter paused through `update.setPaused(true)`; preset change and Reset enter running through `update.setPaused(false)`; saved `paused` field still written and returned.
- [ ] The replay-after-a-load story folder holds `imported-scenario.json` and `A.md` names it; `report.md` and all other stories untouched.
- [ ] Named tests pass (`node check.mjs` including the two new settle asserts) and previously passing asserts still pass.
- [ ] Test budget respected (REPO-RULES §3a): 0 new test functions added, 0 deleted; receipt reports both numbers. Any line counts are observations, not gates.
- [ ] Fast phase gate and the browser-load conditional gate at desktop and phone widths pass with zero console errors; slow gates: none.
- [ ] `docs/scenarios.md` and `docs/requirements.md` item 54 updated in this change; no stale paused-restore statement remains; neither page refers to a plan.
- [ ] Safety commit on branch `plan-d` naming the touched files.
- [ ] Revision-bound verification receipt exists; the acceptance test above has passing evidence from the agent run.
- [ ] On passing evidence: compress this file into `phases/done/D5-user-test-remediation-preset-visibility-and-paused-state.md` (frozen contract only, recording the superseded D2 paused-restore clause) and flip the `full-plan.md` D5 row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: the next row is the UT user-test phase; leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** Stack Corner shows a settled nested stack of its 30 bodies and Stress fills most of the playground height, at desktop and phone widths; Load and Import leave the scene paused at the saved tick; switching preset or pressing Reset runs the rebuilt scene; the replay-after-a-load story variant A can be checked through Import with its provided file; all gates green on a committed head.
