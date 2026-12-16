## Phase D4 - Survey remediation: import validation and replay size

**Status:** active.
**Depends on:** D3 (`phases/done/D3-deterministic-replay-and-scenario-stats.md`) and D2 (`phases/done/D2-save-load-export-and-import.md`), both done.
**Scope:** exactly three fixes from `findings/survey-2026-12-16.md`: (1) finite and structural numeric validation in `deserializeWorld` in `js/world.js`, (2) `replayBase` in `js/main.js` stores the build-time width and height and Replay rebuilds at those dimensions, (3) `buildSelectedPreset` in `js/main.js` clears the frame accumulator. Nothing else from the survey note is in scope.
**Gate level:** standard. Bounded runtime behavior in two existing modules, no new interface, config, schema or durable record, and the fast gate plus the browser-load conditional gate bound the risk.
**Simplicity statement:** A bad number raises the existing field-naming error from `deserializeWorld` and stops the import. The phase adds no ranges beyond the structural checks named below, no recovery path, no legacy-format handling, and no new helper module. It deletes no code.

**Current state (verified):**
- `js/world.js:48` `deserializeWorld(data)` defines `isNumber` at line 51 as bare `typeof value === "number"`, so `Infinity` and `NaN` pass every numeric check. Its structural checks today cover only the version (line 53), `kind: "circle"` (line 71), boolean `pinned` (line 68) and integer in-range constraint endpoints (lines 78 to 79). `fail(field)` at line 49 throws `invalid scenario field: <field>`.
- `js/world.js:19` `serializeWorld(world)` writes `{ version, seed, tick, width, height, settings, particles, constraints, bodies }` with constraint endpoints as particle indices, and line 84 restores `settings` whole, so extra settings keys survive a round trip by design (D2 contract).
- `js/main.js:20` `buildSelectedPreset()` calls `sizeCanvas()`, builds `createWorld(SEED, canvas.width, canvas.height)`, applies `selectedPreset.build(world)`, then sets `replayBase = { seed: SEED, preset: selectedPreset.name }` at line 24 with no width or height.
- `js/main.js:68` `onReplayScenario` calls `replayScenario(record, world.width, world.height)` with the live world size. The resize handler at lines 78 to 82 mutates `world.width` and `world.height`, so a replay after a resize rebuilds at the resized size. Preset builds read `world.width` and `world.height` (for example `js/scenarios.js:28`, `:60`, `:76`), so the rebuilt run differs from the live run.
- `js/main.js:85` declares `let accumulator = 0` after `mountApp` and after the first `buildSelectedPreset()` call at line 28. Load (line 47), import (line 57) and replay (line 71) each assign `accumulator = 0` inside their hooks. `buildSelectedPreset` assigns it nowhere, and both Reset (`onReset`, line 32) and preset change (`onPresetChange`, line 38) route through `buildSelectedPreset`.
- `js/scenarios.js:154` `replayScenario(record, width, height)` already takes width and height arguments, builds `createWorld(record.seed, width, height)` at line 165 and applies the preset build. Its signature and body do not change.
- `check.mjs:128` and `:133` already assert loud throws for a bad version and an out-of-range constraint index through the existing `expectThrow(fn, label)` helper at line 71. The replay block at lines 135 to 171 asserts equality at `replayScenario(replayRecord, replayWorld.width, replayWorld.height)` for a 960 by 540 world.

**Read first (do not invent):**
- `js/world.js`, `deserializeWorld(data)` lines 47 to 102 and the `fail` helper at line 49. Field names in errors come from this helper.
- `js/main.js`, the whole file. Declaration order matters: `buildSelectedPreset()` runs at line 28 before `let accumulator` at line 85, and both hooks that call `buildSelectedPreset` are registered by `mountApp` at line 30.
- `js/scenarios.js`, `replayScenario(record, width, height)` lines 153 to 177. The width and height parameters already exist.
- `findings/survey-2026-12-16.md`, the three numbered defects. The "Correctly deferred" list at lines 47 to 67 is out of scope for this phase.
- `docs/requirements.md` items 48, 50 and 51. Item 48 requires a loud error on a bad shape. Items 50 and 51 require replay to reproduce positions from the same seed and events.
- `docs/scenarios.md`, the Import and Replay sections. Both paragraphs gain one fact each in this phase.

**Build plan:**

1. `js/world.js`, `deserializeWorld(data)` - make `isNumber` reject non-finite values: change line 51 from `typeof value === "number"` to `Number.isFinite(value)`. `Number.isFinite` returns false for non-numbers, `NaN` and both infinities, so every existing `isNumber` call site gains the finite check with its current field name: `seed`, `settings.gravityY`, `settings.damping`, `settings.constraintIterations` (finite only at this step, structural check in step 2), `particles.position` x and y, `particles.previous` x and y, `bodies.position` x and y, `bodies.velocity` x and y, `bodies.radius` (finite at this step, structural check in step 3) and `constraints.rest` (finite at this step, structural check in step 3). No other numeric field exists in the serialized shape. Constraint endpoints `a` and `b` keep their existing `Number.isInteger` and range checks at lines 78 to 79.

2. `js/world.js`, `deserializeWorld(data)` - add integer and non-negative checks for the structural fields, each failing through the existing `fail` helper with the field name the code already uses:
   - `tick`: after the finite check at line 55, fail `"tick"` when `!Number.isInteger(data.tick) || data.tick < 0`.
   - `width`: after line 56, fail `"width"` when `!Number.isInteger(data.width) || data.width < 0`.
   - `height`: after line 57, fail `"height"` when `!Number.isInteger(data.height) || data.height < 0`.
   - `settings.constraintIterations`: after line 61, fail `"settings.constraintIterations"` when `!Number.isInteger(data.settings.constraintIterations) || data.settings.constraintIterations < 0`.
   Write each check in the same one-line style as the surrounding checks. Zero remains valid for tick, width, height and constraintIterations. The finite check makes `Number.isInteger` safe on every value that reaches it, because a non-finite or non-number value already failed at its own line.

3. `js/world.js`, `deserializeWorld(data)` - add the two range checks inside the existing body and constraint loops:
   - In the body loop after line 74, fail `"bodies.radius"` when `body.radius <= 0`. A radius of zero fails. The finite check at line 74 has already rejected `NaN` and infinities.
   - In the constraint loop after line 80, fail `"constraints.rest"` when `constraint.rest < 0`. A rest length of zero passes.
   No other field gains a range check. `seed`, `gravityY`, `damping` and every position and velocity component accept any finite number, positive, negative or fractional. Extra `settings` keys keep surviving the round trip untouched, because line 84 copies `data.settings` whole and no check reads an extra key.

4. `js/main.js`, declaration order - move the accumulator declaration above the first `buildSelectedPreset()` call. Change line 85 `let accumulator = 0;` into a declaration beside `replayBase` at line 18 (for example directly after line 18) and delete the line at its current place. `lastTime` at line 84 stays where it is. Without this move, assigning `accumulator = 0` inside `buildSelectedPreset` throws a temporal dead zone error on the initial call at line 28, before the `let` at line 85 executes.

5. `js/main.js`, `buildSelectedPreset()` - store the build-time size and clear the accumulator. After `selectedPreset.build(world)` at line 23, set `replayBase = { seed: SEED, preset: selectedPreset.name, width: world.width, height: world.height }` and assign `accumulator = 0;`. Reading `world.width` and `world.height` after `createWorld(SEED, canvas.width, canvas.height)` at line 22 gives the canvas size the preset built at. This one assignment covers Reset and preset change, because `onReset` (line 32) and `onPresetChange` (line 38) both call `buildSelectedPreset`. The initial page-load call also assigns zero to an accumulator that already holds zero.

6. `js/main.js`, `onReplayScenario` - rebuild at the stored size. Change line 68 to `replayScenario(record, replayBase.width, replayBase.height)`. The record construction at lines 62 to 67, the `replayed.recordedEvents` restore at line 69, the world replacement at line 70 and `accumulator = 0` at line 71 stay as they are. Do not call `sizeCanvas()` in the replay hook, matching the D3 contract. The resize handler at lines 78 to 82 stays unchanged and keeps updating the live world size, and it does not touch `replayBase`, so a later resize never rewrites the stored build size. `drawWorld` arguments at line 102 stay unchanged.

7. `check.mjs`, deserialize block - extend the existing throw assertions near lines 128 to 133 with zero new test functions. Add a small table of mutated clones of `serialized`, each clone made fresh so one mutation cannot leak into the next, and assert `expectThrow` for each case:
   - `tick: Infinity` and `tick: 1.5` and `tick: -1`, each failing.
   - `width: -1` and `width: 1.5`, each failing.
   - `height: NaN`, failing.
   - `settings.constraintIterations: -1` and `settings.constraintIterations: 2.5`, each failing.
   - a particle position x of `Infinity`, failing.
   - a body velocity y of `NaN`, failing.
   - a body `radius: 0` and a body `radius: -2`, each failing.
   - a constraint `rest: -1`, failing.
   Also assert the valid boundary: a clone with the first constraint `rest: 0` deserializes without throwing and the loaded constraint reads `rest === 0`. Label each case with the field it breaks, in the style of the existing labels at lines 128 and 133.

8. `check.mjs`, replay block - extend the existing replay assertions near lines 153 to 156 with zero new test functions. After the same-size equality assertion at lines 153 to 156, assert that `replayScenario(replayRecord, 480, 270)` returns a world whose `width` is 480 and whose serialization differs from the 960 by 540 replayed world. `Cloth Drape` builds the same particle count at both sizes, so the recorded pin and unpin indices stay in range. This proves the width and height arguments drive the replayed world size and preset build, which is the seam `js/main.js` now feeds from `replayBase`. The browser acceptance test covers the `replayBase` wiring itself, because `js/main.js` imports DOM APIs at module load and `check.mjs` cannot import it.

9. `docs/scenarios.md` - update two paragraphs in the same change:
   - Export and import section: the sentence at line 24 gains the bad-number case, reading that a file with a bad shape, a bad version or a bad number shows an error in the status output and leaves the displayed scene in place.
   - Replay section: add one sentence stating that Replay rebuilds the run at the size in place when that run was built, so a window resize after the build does not change the replayed run.

**Callers / wiring to update:**
- `js/main.js`, `onReplayScenario` line 68 - pass `replayBase.width` and `replayBase.height` instead of `world.width` and `world.height`. This is the only caller of `replayScenario` outside `check.mjs`.
- `js/main.js`, `onReset` (line 32) and `onPresetChange` (line 38) - no edit. Both already call `buildSelectedPreset`, which now clears the accumulator and stores the size.
- `js/main.js`, `onLoadScenario` (line 47), `onImportScenario` (line 57) and `onReplayScenario` (line 71) - no edit. Each already assigns `accumulator = 0`.
- `js/scenarios.js`, `loadScenario` and `parseScenario` - no edit. Both call `deserializeWorld` and its field-naming errors reach the status output through the existing app wiring. The duplicated JSON parse block stays as it is.
- `js/app.js` and `index.html` - no edit. No hook signature changes.

**Config / schema / migrations:**
- none. The serialized scenario shape is unchanged. No config key, migration or generated file is added.
- Retained records and their named consumer/owner: `replayBase.width` and `replayBase.height` in `js/main.js` are in-memory fields of the existing `replayBase` object. The consumer is `onReplayScenario` in the same file, which passes them to `replayScenario`. The owner is `buildSelectedPreset`, the only writer. Nothing is persisted.

**Touched files:**
<!-- touched-files:start -->
- `js/world.js` - changed: `deserializeWorld` gains finite checks on every numeric field and structural integer, non-negative and range checks on tick, width, height, constraintIterations, radius and rest.
- `js/main.js` - changed: accumulator declaration moves above the first preset build, `buildSelectedPreset` clears it and stores width and height in `replayBase`, and `onReplayScenario` replays at the stored size.
- `check.mjs` - changed: deserialize throw table and a replay size assertion, extended in place with no new test function.
- `docs/scenarios.md` - changed: import paragraph names bad numbers, replay paragraph names the build-time size.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT widen the serialized shape, add a field to it, or reject a shape that `serializeWorld` writes. Every world `serializeWorld` produces must still deserialize, including a constraint with `rest: 0` when a live world holds one.
- MUST NOT add a range check beyond step 2 and step 3. A finite negative `gravityY`, a fractional `damping` or a negative particle coordinate loads exactly as it loads today.
- MUST NOT reject extra `settings` keys. Settings restore whole at `js/world.js:84`.
- MUST NOT update `replayBase` in the resize handler, and MUST NOT make Replay read the live world size. The stored size comes from the build only.
- MUST NOT call `sizeCanvas()` from `onReplayScenario` or change what the resize handler does to the live world.
- MUST NOT touch the deferred survey items: no UI event producer for `recordEvent`, no preset-name generation from a single list, no parse-block dedupe in `js/scenarios.js`, no `URL.revokeObjectURL` timing change, and no link from `README.md` to `docs/scenarios.md`.
- MUST NOT add a dependency, a build step or an external asset. All randomness stays in `js/rng.js` and all paths stay relative.
- MUST NOT write plan history or phase ids into `js/world.js`, `js/main.js`, `check.mjs` or `docs/scenarios.md`.

**Tests:**
- New/changed/deleted: `check.mjs` changed in place. Zero new test functions. The deserialize block near line 128 gains `expectThrow` assertions for non-finite `tick`, `width`, `height`, a particle position, a body velocity, structural failures on `tick`, `width`, `settings.constraintIterations`, `bodies.radius` and `constraints.rest`, plus one valid `rest: 0` load. The replay block near line 153 gains one assertion that `replayScenario` at 480 by 270 returns a world of width 480 whose serialization differs from the 960 by 540 replay. No test is deleted.
- Fast gate: `node check.mjs`, `node --check js/main.js`, `node --check js/world.js`, `python3 -m py_compile serve.py`, `git diff --check`. Run `node --check` once per changed `js/` file.
- Conditional gates: browser load, because `js/main.js` changed. Serve the root with `python3 serve.py --port <port from AGENT-INSTRUCTIONS/LOCAL/user-test.json>` while holding the `toy-physics-serve` lock, open the page, confirm the counters move, confirm zero console errors, and look at a screenshot at desktop width and at phone width.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Browser load at desktop width and at phone width with zero console errors and moving counters, per the conditional gate above.
- Resize replay check at desktop width: build the opening preset on page load, let the tick counter advance, shrink the browser window, then select **Replay**. Expected result: the status output reads `replayed scenario`, the tick counter shows the tick the run had reached, and the scene matches the pre-resize build layout instead of the resized layout. Restore the window size after the check.
- Import rejection check at desktop width: import a JSON file whose world carries `"tick": 1e999`. Expected result: the status output shows an error naming the tick field, and the displayed scene keeps running in place.
- The accumulator clear in `buildSelectedPreset` has no distinct visual signal. Its proof is the code path itself: `onReset` and `onPresetChange` both call `buildSelectedPreset`, which assigns `accumulator = 0`.

**Completion checklist (gate):**
- [ ] Gate level standard requirements from `PLAN-PHASE-DETAILING.md` section 3a are satisfied.
- [ ] `deserializeWorld` rejects every non-finite numeric field with the existing field-naming error, and accepts every finite value outside the structural checks in steps 2 and 3.
- [ ] Fractional or negative `tick`, `width`, `height` and `settings.constraintIterations` fail. Zero `rest` loads and zero `radius` fails.
- [ ] `serializeWorld` output from a live world still round trips through `deserializeWorld` with identical re-serialization, as asserted in `check.mjs`.
- [ ] `replayBase` holds `width` and `height` from its build, the resize handler never writes them, and `onReplayScenario` passes them to `replayScenario`.
- [ ] `buildSelectedPreset` assigns `accumulator = 0` on every call, and the declaration sits above the first call so the page-load build runs without a dead zone error.
- [ ] Named tests pass. Test budget respected: zero new test functions added, zero deleted, receipt reports both counts. No line or count gate applies.
- [ ] Fast phase gate and the browser-load conditional gate pass. Slow gates: none.
- [ ] `docs/scenarios.md` import and replay paragraphs match the built behavior, and no other page is stale.
- [ ] No deferred survey item changed: `js/scenarios.js` parse blocks, preset name lists and export code are untouched.
- [ ] Safety commit on branch `plan-d` holding the tested head.
- [ ] Revision-bound verification receipt exists. The acceptance test above has passing evidence from the agent browser run.
- [ ] On passing evidence: compress this file into `phases/done/D4-survey-remediation-import-validation-and-replay-size.md` as a frozen contract only and flip the `full-plan.md` status row for D4 to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: the next row is SV, the closing survey, which is never detailed. Leave the UT row `ready` and report it, because the user-test phase has no phase document, advancer or implementer.

**Exit:** Importing a scenario with a non-finite or structurally bad number shows a field-naming error and leaves the scene in place. Replay after a window resize rebuilds the run at the size in place when that run was built. Reset and preset change start the next tick from a cleared accumulator.
