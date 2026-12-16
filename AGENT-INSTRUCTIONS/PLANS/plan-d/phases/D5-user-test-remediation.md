## Phase D5 - User-test remediation

**Status:** active.
**Depends on:** D1, D2, D3, D4 (done; frozen contracts in `phases/done/`). User decisions: problems P1 to P4 in `user-stories/report.md` are all real, all four are non-interactive fixes in this phase (the report marks P1 and P2 `ui-interactive`; the user overrode the kind, so no shadow session is used), and P4 reverses the frozen D2/D3 rule that loading changes neither the selected preset nor `presetName`.
**Scope:** Fix P1 (Rope Drop ropes hang motionless), P2 (Stack Corner collapses to one row of overlapping circles), P3 (re-choosing the selected preset in the Preset select does not rebuild), and P4 (loading or importing leaves the Preset menu and Reset on the previously selected preset). Update `docs/scenarios.md` and `docs/requirements.md` in the same change. The P2 fix adds circle-to-circle positional separation to the falling-circle step, so every preset with falling circles now keeps circles apart instead of passing through each other; preset builds, replay, slot, export, import and stats behaviour do not otherwise change.
**Gate level:** standard - bounded runtime behaviour in the preset build, the falling-circle step, and the select wiring, with no security- or data-access-sensitive change; browser load is the conditional gate because `js/` files change.
**Simplicity statement:** No new module, config key, saved-format version, or test function. The saved shape keeps version 1 and `serializeWorld` keeps its frozen shape; the preset name rides as one optional field added in `js/main.js` only, and a file without it loads exactly as a version 1 file loads today. Unknown or missing preset names raise no error and change no selection. No legacy-format handling beyond that one optional field, which the current deserializer already ignores.

**Current state (verified):**
- `js/scenarios.js:35-36` - Rope Drop builds two 1-column cloth patches (14 rows at `{x: 320, y: 40}`, 10 rows at `{x: 560, y: 40}`, spacing 26) and one falling circle at `{x: 440, y: 90}`. `js/cloth.js:11` pins row 0 only, so each rope is a vertical chain pinned at its top particle, which is an equilibrium under gravity: nothing moves the free particles sideways, and the circle never interacts with particles (`js/bodies.js:12-23` applies gravity and a floor bounce to circles, with no particle contact). Measured from current code: max particle displacement at tick 180 is 0.4 px.
- `js/scenarios.js:56-60` - Stack Corner builds a 4 by 4 grid, radius 18, spacing 37, bottom row at `y = world.height - 18`, right column at `world.width - 60`. `js/bodies.js:12-23` (`stepFallingBodies`) has no body-to-body interaction at all, so every row falls to the same floor y in the same four columns and the 16 circles coincide in groups of four. Measured from current code: 4 distinct positions among 16 bodies at tick 400. No build-only placement in `js/scenarios.js` can hold a vertical arrangement under gravity while bodies pass through each other, so P2 needs the one missing mechanic in the falling-circle step.
- `js/app.js:22-25` - the only preset rebuild path is the select `change` listener calling `hooks.onPresetChange(presetSelect.value)`. A native select fires no `change` event when the already selected option is chosen again, so P3 has no handler at all today.
- `js/main.js:17,58-104` - `presetName` starts at `PRESETS[0].name`, `onPresetChange` sets it, `onReset` rebuilds `presetName`, and `applyLoadedWorld(loadedWorld, pausedState)` (lines 38-44) replaces the world, clears `replayBase`, and applies the paused state through `setPaused`, without touching `presetName` or the select. `js/app.js:122-125` - `mountApp` returns `{ update, setPaused }` beside the internal `applyPaused`; there is no preset setter.
- `js/world.js:58-82` - `serializeWorld(world, paused)` writes the fixed version 1 shape and has no preset field. `js/world.js:85-107` - `deserializeWorld(data, width, height)` validates the known fields and throws on a bad shape or version, and rejects no extra field, so a saved file carrying one extra `preset` field still loads, and a version 1 file without it loads unchanged.
- `index.html:17-24` - the Preset select (`#preset-select`) holds the six preset options with Opening selected. `js/app.js:10` reads it once at mount.
- `docs/scenarios.md:27,29,43` - states that loading does not change the selected preset, that Reset after a load rebuilds the selected preset, and that import does not change the selected preset. `docs/requirements.md:66` (item 49) lists the saved scenario fields without a preset name. The D2 scoped text in `AGENT-INSTRUCTIONS/PLANS/plan-d/full-plan.md:64` states the same frozen rule P4 reverses; the D5 status row in that file already records the reversed behaviour, and this phase does not edit the scoped text.
- `check.mjs:17-44` - builds every preset twice at 960 by 540 and compares snapshots. The file is a sequential script and holds no test functions.

**Read first (do not invent):**
- `js/scenarios.js:13-75` - `PRESETS` entries with `build(world)`; P1 and P2 change the Rope Drop and Stack Corner builds only.
- `js/cloth.js:5-32` - `makeClothPatch(world, origin, columns, rows, spacing)` returns the flat particle list in row-major creation order (`grid.flat()`), pins row 0, and computes constraint rest lengths from the positions at creation. A slant applied after creation therefore starts stretched and swings in; the pinned top particle is index 0 of a 1-column patch with no offset.
- `js/bodies.js:4-23` - `makeFallingCircle(world, position, radius)` and `stepFallingBodies(world, dt)`: gravity, integration, floor bounce. P2 adds pairwise circle separation inside `stepFallingBodies` and nowhere else.
- `js/main.js:1-104` - `buildPreset(name)` (lines 20-30), `applyLoadedWorld` (38-44), the `mountApp(document, hooks)` call (58-104) with `onSaveSlot`, `onLoadSlot`, `onExport`, `onImportFile`, and the destructure on line 58 that gains the new preset setter.
- `js/app.js:1-126` - `mountApp(document, hooks)`, the `change` listener (22-25), `applyPaused` and `setPaused` (27-32, 122-125) as the pattern for the new preset setter, and the `return { update, setPaused }` on line 125.
- `js/world.js:34-166` - `SCENARIO_VERSION = 1`, `serializeWorld`, `deserializeWorld`. Both stay unchanged in this phase.
- `docs/scenarios.md` and `docs/requirements.md` items 43 to 56 - the exact statements P4 updates.
- `check.mjs:9-53` - the `snapshot(world)` helper and the preset build loop the new headless blocks extend.

**Build plan:**
1. `js/scenarios.js`, Rope Drop `build` (lines 33-38) - keep the two patches and the circle exactly as they are, and slant each rope after creation so it swings when played. After each `makeClothPatch` call, take the returned particle list and for the particle at index `i` apply `particle.position.x -= i * 10`, then set `particle.previous.x = particle.position.x` and `particle.previous.y = particle.position.y`. Index 0 is the pinned particle and gets a zero offset. The leftward slant keeps the first rope partly in view at phone width (its pinned top stays at x 320 and its free end starts 130 px to the left). The circle stays at `{x: 440, y: 90}` radius 18. No constraint, pin, or spacing change.
2. `js/bodies.js`, `stepFallingBodies(world, dt)` (lines 12-23) - after the existing per-body gravity, integration and floor bounce loop, add one positional separation pass over `world.bodies`. No velocities change in this pass, and no clamp pass is added here: `stepWorld` runs `collideBodies` right after `stepFallingBodies` on every substep (`js/world.js:230,233`), which clamps centres inside the walls and above the floor (`js/world.js:210-223`). Candidate pairs come from a uniform grid rebuilt on each call, never an all-pairs scan: the cell size is twice the largest body radius in the world; each body is bucketed by `(floor(x / cell), floor(y / cell))`; for each body `a` in array order, pairs are tested only against bodies `b` after `a` in the 3 by 3 neighbouring cells. For a tested pair, read `dx = b.x - a.x`, `dy = b.y - a.y` and the centre distance `d`. When `d` is 0 (a loaded scenario can carry coincident circles; `deserializeWorld` does not reject them), use `dx = 1`, `dy = 0`, `d = 1` so the pair separates deterministically along x. When `d` is below `a.radius + b.radius`, move each body half the overlap along the centre line away from the other (`a` by `-overlap / 2` along the unit vector, `b` by `+overlap / 2`). The grid keeps the pass near-linear, so the Stress preset with 2000 bodies stays playable; an all-pairs pass over 2000 bodies twice per tick is prohibited. This pass runs inside `stepFallingBodies`, so it applies on both substeps of every tick.
3. `js/scenarios.js`, Stack Corner `build` (lines 53-62) - keep the 4 by 4 arrangement, radius 18, and the corner anchoring, and tighten the spacing from 37 to 36 in both axes so neighbours touch exactly (`world.width - 60 - column * 36`, `world.height - 18 - row * 36`). The separation pass in step 2 holds the grid; no velocity, pin, or per-body setting is added.
4. `js/app.js`, `mountApp` - add re-choosing support beside the existing `change` listener (lines 22-25):
   - Track `let appliedPreset = presetSelect.value;` and `let presetMenuOpen = false;` before the listeners.
   - In the `change` listener, add `appliedPreset = presetSelect.value;` and `presetMenuOpen = false;` beside the existing message clear and hook call.
   - Add a `click` listener on `presetSelect`: when `presetMenuOpen` is false, set it to true and return (that click opened the menu). When it is true, set it to false, and when `presetSelect.value === appliedPreset`, clear `scenarioMessage.textContent` and call `hooks.onPresetChange(presetSelect.value)` (that click chose the already selected option, which fires no `change`).
   - Add a `focusout` listener on `presetSelect` that sets `presetMenuOpen = false` and does nothing else: closing the menu without a choosing click (Escape, or focus leaving the select) rebuilds nothing and leaves the flag cleared for the next open.
   - Add `function setPreset(name) { presetSelect.value = name; appliedPreset = name; }` beside `setPaused` (lines 122-124), with no change event fired and no hook call, and return it: `return { update, setPaused, setPreset };`.
   - This click pair plus the `focusout` clear is the one mechanism; there is no fallback variant. Choosing a different preset still rebuilds exactly once through `change` (which also clears `presetMenuOpen`), and the Acceptance test drives the menu with real pointer clicks to prove the second click reaches the select in the acceptance browser.
5. `js/main.js` - carry the preset name in saved data and sync the selection on load, without touching `serializeWorld` or `deserializeWorld`:
   - Add a local helper `function serializeActive() { return { ...serializeWorld(world, paused), preset: presetName }; }` above the `mountApp` call. `onSaveSlot` writes `JSON.stringify(serializeActive())` and `onExport` downloads `JSON.stringify(serializeActive(), null, 2)`, replacing the two direct `serializeWorld(world, paused)` calls (lines 78 and 87). `serializeWorld` keeps its version 1 shape.
   - Extend `applyLoadedWorld` with a third parameter `data` and, after the existing assignments, add: `if (PRESETS.some((entry) => entry.name === data.preset)) { presetName = data.preset; setPreset(data.preset); }` A missing, non-string, or unknown preset name matches no entry and leaves both the variable and the select on the current preset, and the load still succeeds. `replayBase = null` and the paused handling stay as they are.
   - Destructure the new setter on line 58: `const { update, setPaused, setPreset } = mountApp(document, { ... });`.
   - Pass the parsed data at both call sites: `applyLoadedWorld(deserializeWorld(data, canvas.width, canvas.height), data.paused, data)` in `onLoadSlot` (line 84) and in `onImportFile` (line 102). Sync happens only after `deserializeWorld` returns, so a rejected file changes no selection.
   - Reset needs no edit: `onReset` already rebuilds `presetName` (line 64), which the load now keeps in step with the loaded scene.
6. `check.mjs` - adapt existing blocks only, zero new test functions (the file holds none; the receipt reports functions added and deleted as 0 and 0):
   - After the preset build loop (after line 44), add a Rope Drop block: build Rope Drop on a 960 by 540 world, snapshot particle positions, step 120 ticks, and throw unless the largest absolute x displacement over all particles exceeds 40 px. The slanted tick zero positions (free end 130 px left of its pin for the 14-row rope) are the start state; the assertion proves the ropes move when played.
   - Add a Stack Corner block: build Stack Corner on a 960 by 540 world, step 400 ticks, and throw unless the body count is 16, the number of distinct rounded body positions is at least 14, and the vertical span (`max y - min y`) is at least 70 px. Rounded positions use the existing `snapshot` helper shape (positions only).
   - Extend the round-trip block (lines 126-199): after `savedData` exists, assert `deserializeWorld` accepts `{ ...savedData, preset: "Stack Corner" }` and returns the same tick and particle count (the optional field is ignored by the deserializer), and accepts `savedData` with a `preset` field of an unknown name without throwing. The selection sync itself is DOM wiring in `js/main.js` and `js/app.js` and is proven by the browser acceptance test, not here.
7. `docs/scenarios.md` - replace the statements P4 reverses, in the page voice:
   - Line 19: end the field list with the preset name, reading "A saved scenario carries the format version, the seed, the tick, the world settings, the paused or playing state, the preset name the scenario was saved from, the particles, the constraints and the bodies."
   - Lines 27-29: replace with "Loading a scenario with a preset name that matches a preset selects that preset in the **Preset** control. A saved scenario without a preset name, or with a preset name outside the preset list, leaves the selected preset unchanged. **Reset** after a load rebuilds the preset the **Preset** control shows."
   - Line 43: replace "import does not change the selected preset" with "import selects the preset named in the file when the name matches a preset in the list".
   - Line 11: append one sentence, "Selecting the already selected preset builds that preset again at tick zero."
8. `docs/requirements.md` - item 49 (line 66) gains the preset name: "49. A saved scenario carries the seed, bodies, particles, constraints, settings, a format version and the name of the preset it was saved from." Item 44 and the other scenario items do not change; item 44 already reads correctly once the menu follows the load.

**Callers / wiring to update:**
- `js/main.js:58` - destructure gains `setPreset` from the `mountApp` return in step 4.
- `js/main.js:38-44` - `applyLoadedWorld` gains the `data` parameter; both call sites (lines 84 and 102) pass the parsed data.
- `js/main.js:78,87` - save and export serialize through `serializeActive`.
- `js/world.js:230` - `stepWorld` already calls `stepFallingBodies` per substep; no edit there. `serializeWorld` and `deserializeWorld` are untouched.
- No other caller of `stepFallingBodies` exists (only `js/world.js:230`), and no other caller of `mountApp` exists (only `js/main.js:58`).

**Config / schema / migrations:**
- None. No config key, migration, or new file.
- Saved shape: version stays 1. Files written by this phase carry one added top-level `preset` string written by `js/main.js` beside the frozen `serializeWorld` output. Consumer and owner: `js/main.js` reads the field on load and import to set `presetName` and the Preset select, so Reset rebuilds the loaded preset; that is the only reader and the only decision it drives. Files without the field load with the selection unchanged.

**Touched files:**
<!-- touched-files:start -->
- `js/scenarios.js` - changed: Rope Drop ropes slant after creation; Stack Corner spacing tightens from 37 to 36
- `js/bodies.js` - changed: `stepFallingBodies` gains one grid-bucketed positional circle separation pass
- `js/app.js` - changed: re-choosing the selected preset rebuilds through a `click` pair with a `focusout` clear; `mountApp` returns `setPreset`
- `js/main.js` - changed: save and export add the current preset name; load and import sync `presetName` and the select through `setPreset`
- `check.mjs` - changed: Rope Drop motion block, Stack Corner settle block, and optional-preset-field acceptance in the round-trip block; zero new test functions
- `docs/scenarios.md` - changed: saved shape gains the preset name; load and import select the named preset; re-choosing the selected preset rebuilds
- `docs/requirements.md` - changed: item 49 gains the preset name in the saved scenario
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT change `SCENARIO_VERSION`, the `serializeWorld` output shape, or `deserializeWorld` validation in `js/world.js`. A version 1 file with no `preset` field and a file with an unknown `preset` name both load successfully.
- MUST NOT sync any selection when `deserializeWorld` throws: the preset sync runs only after a successful deserialize and world application.
- MUST NOT add a second rebuild path for choosing a different preset: `change` rebuilds exactly once for a new value, and the re-choose path fires only when the chosen value equals the applied preset.
- MUST NOT add body-to-body behaviour beyond the one separation pass in `stepFallingBodies`: no friction, restitution, sleeping, velocity change, or extra clamp pass in the pass (the existing `collideBodies` call after it in `stepWorld` owns wall and floor clamps), and no edit to `js/cloth.js`, `js/render.js`, or the rigid-body seams.
- MUST NOT scan all body pairs: candidate pairs come only from the per-call uniform grid in step 2, so the 2000-body Stress preset keeps an interactive tick rate.
- MUST NOT change any other preset build, the replay record shape, `replayBase` handling, slot storage keys, or the scenario message wording.
- MUST NOT defer any of P1 to P4 to another phase or treat P1 and P2 through a shadow session; the user ruled all four non-interactive fixes for this phase.
- Keep every asset path relative, the DOM-free core modules free of DOM imports, and the one seeded generator and fixed ticks as the only randomness and stepping (`js/main.js` and `js/app.js` stay the only DOM side touched).

**Tests:**
- New/changed/deleted: `check.mjs` - Rope Drop motion block (largest particle x displacement over 40 px at tick 120), Stack Corner settle block (16 bodies, at least 14 distinct rounded positions, vertical span at least 70 px at tick 400), round-trip block accepts an added known and an unknown `preset` field. Zero new test functions, zero deleted; blocks are added to the existing sequential script. This is the whole test budget for the phase and it does not consume D3 or D4 budget, because no test function is added.
- Fast gate: `node check.mjs`, `node --check` once per `js/` file (`js/scenarios.js`, `js/bodies.js`, `js/app.js`, `js/main.js`, plus the rest unchanged on request), `python3 -m py_compile serve.py` (unchanged file, run for the gate), `git diff --check`.
- Conditional gates: browser load, because `js/` modules and the page behaviour change. Desktop width and phone width, under the `toy-physics-serve` lock on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` (8912), serving with `python3 serve.py --port 8912` and stopping only the server this session started, by its own PID.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Serve the page root on port 8912 under the `toy-physics-serve` lock. At desktop width, then repeated at phone width:
  1. Rope Drop moves when played: choose **Rope Drop**, let it play from tick 0, and capture screenshots at load and about 2 seconds later. The tick counter advances and both ropes visibly swing away from their starting slant; zero console errors. (Headless proof: largest particle x displacement over 40 px at tick 120.)
  2. Stack Corner is a recognisable stack: choose **Stack Corner**, let it run past tick 400, and capture a screenshot. Sixteen circles stand in four rows in the bottom corner of the canvas, not one row of four; the body counter reads 16. (Headless proof: at least 14 distinct rounded positions and a vertical span of at least 70 px at tick 400.)
  3. Re-choosing rebuilds: with **Opening** selected and the scene played to a nonzero tick, pause, then open the Preset menu with a real pointer click and click **Opening** again. The tick counter returns to 0 at once and counts up from 0 after Play. Choosing a different preset afterwards still rebuilds that preset exactly once.
  4. Load makes the menu and Reset follow: save the paused Opening scene as a named slot, choose **Stack Corner** and let it run, load the slot, and confirm the Preset select shows **Opening** and the loaded scene shows its saved tick. Click **Reset** and confirm Opening rebuilds at tick 0. Repeat the sync check through **Export** and **Import** with the exported file when the browser flow allows it.
  5. Stress stays playable: choose **Stress** and confirm over about 2 seconds that the body counter reads 2000, the tick counter keeps advancing, and the page shows no console errors and no multi-second freeze. (Desktop width suffices for this item; the separation grid must not turn Stress into an all-pairs pass.)
- At both widths: counters move while playing, no control overlaps or wraps unexpectedly, no horizontal scroll, and zero console errors. Save the screenshots and state what each one shows.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] Rope Drop ropes visibly swing when played (headless displacement assertion and browser screenshots at both widths).
- [ ] Stack Corner holds at least 14 distinct body positions with a vertical span of at least 70 px at tick 400 (headless), and reads as a four-row stack in the corner in browser screenshots at both widths.
- [ ] Re-choosing the selected preset rebuilds at tick zero in the browser through real pointer clicks at both widths, and choosing a different preset still rebuilds exactly once.
- [ ] Load and import of a scenario with a known preset name select that preset in the menu and make Reset rebuild it; a scenario with a missing or unknown preset name loads with the selection unchanged.
- [ ] The Stress preset still animates at an interactive rate in the browser (2000 bodies, tick advancing, no console errors).
- [ ] `serializeWorld`, `deserializeWorld`, and `SCENARIO_VERSION` are unchanged; version 1 files with and without the `preset` field both load (headless round-trip block).
- [ ] Named tests pass.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports functions added and deleted (0 and 0). Any line counts are observations, not gates.
- [ ] Fast phase gate and the browser-load conditional gate pass; slow gates ran once by named owner (none).
- [ ] The named `docs/` pages are updated in this change, none is stale or wrong, and none refers to a plan.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence only when separate acceptance was required.
- [ ] On passing evidence: compress this file into `phases/done/<id>-<title>.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** All four user-test problems are fixed: Rope Drop swings when played, Stack Corner stands as a recognisable stack in the corner, re-choosing the selected preset rebuilds it at tick zero, and a load or import makes the Preset menu and Reset follow the loaded scene, with the saved preset name carried in slot and export files and both docs pages stating the new behaviour.
