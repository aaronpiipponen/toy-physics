## Phase D3 - Deterministic replay and scenario stats

**Status:** active.
**Depends on:** D1 (`phases/done/D1-seeded-presets-and-exact-reset.md`): six `PRESETS` entries with `build(world)`, looked up by name in `js/scenarios.js`. D2 (`phases/done/D2-save-load-export-and-import.md`): `serializeWorld(world, paused)` and `deserializeWorld(data, width, height)` in `js/world.js`, `applyLoadedWorld` in `js/main.js`, and `mountApp` returning `{ update, setPaused }` with `#scenario-message` reporting outcomes through hooks. D2r (`phases/done/D2r-paused-pressed-state-in-applypaused.md`): `applyPaused` also sets `aria-pressed` and mount applies `Boolean(hooks.initialPaused)`.
**Scope:** add a recorded-event seam and deterministic replay, a Replay button in the `scenarios` group, a scenario stats readout, and `docs/scenarios.md`. Concretely: create `js/events.js` exporting `recordEvent(world, type, index)` and `applyEvent(world, event)` for `pin` and `unpin` events on particle indexes; `createWorld` in `js/world.js` gains `recordedEvents: []`; `js/scenarios.js` gains `replayScenario(record, targetTick)` which builds `createWorld(record.seed, record.width, record.height)`, applies the named preset, then steps to `targetTick` applying each event through `applyEvent` before the step of its tick. `js/main.js` tracks a replay base `{ seed, preset, width, height }` set by every preset build and cleared by every load or import, and its `onReplay` hook rebuilds the active world from `{ ...replayBase, events: world.recordedEvents }` at the current tick, or throws when no base exists. `js/app.js` wires a `#replay-button` through `hooks.onReplay` into `#scenario-message` and updates a stats readout (`#stats-bodies`, `#stats-particles`, `#stats-ticks`) from the world on every counter update. `check.mjs` gains one replay block: a run that records and applies an unpin and a pin during stepping replays to identical positions at the checked tick. No other event type, no pointer recording, no recording persistence in saved scenarios, and no change to preset builds, serialization shape, or save and load behavior.
**Gate level:** standard - deterministic replay over the existing seeded preset builds, with the new event seam confined to `pin` and `unpin` on particle indexes. The headless equality check is the core proof; the browser load gate covers the new button and readout. No durable state, backend or security boundary changes.
**Simplicity statement:** one event shape `{ type, tick, index }`, one recorder and one applier in a new DOM-free `js/events.js`, one replay function beside `PRESETS` in `js/scenarios.js`, and one replay base variable in `js/main.js`. This phase does not handle replaying a run that began at a load or import (Replay throws a clear message and the page reports that a Reset is needed first), events after the target tick, events of any type other than `pin` and `unpin`, stored replay records, replaying across canvas resizes from before the resize, or recording events from pointer input, which the interaction plan owns. Unknown event types, out-of-range particle indexes and unknown preset names raise a plain `Error`.

**Current state (verified):**
- `js/world.js:16-30` - `createWorld(seed, width, height)` returns `{ seed, rng, tick: 0, width, height, settings: { gravityY: 900, damping: 0.99, constraintIterations: 3 }, particles: [], constraints: [], bodies: [] }` and calls `createOpeningState(world)`. There is no `recordedEvents` field, no `js/events.js` file, and grep finds no `recordEvent`, `applyEvent` or recorded-event use anywhere in `js/` or `check.mjs`.
- `js/scenarios.js:12-74` - `PRESETS` holds six `{ name, build }` entries (`Opening`, `Cloth Drape`, `Rope Drop`, `Ball Rain`, `Stack Corner`, `Stress`); every `build(world)` clears particles, constraints and bodies through the local `clearWorld` helper, then fills through `createOpeningState`, `makeClothPatch` or `makeFallingCircle`. `Ball Rain` and `Stress` consume `world.rng` in a fixed call order, so a replay must rebuild at the width and height the run was built at. No replay function exists.
- `js/cloth.js:5-31` - `makeClothPatch(world, origin, columns, rows, spacing)` appends particles in row order, `pinned: row === 0`, so in `Cloth Drape` (14 columns) particle index 0 is pinned and indexes 14 onward are free. `js/bodies.js:4-8` - a falling circle body is `{ kind: "circle", position, velocity: { x: 0, y: 0 }, radius }`.
- `js/main.js:19-27` - `buildPreset(name)` sizes the canvas, builds `createWorld(SEED, canvas.width, canvas.height)` and applies the preset; `presetName` starts at `PRESETS[0].name`. `js/main.js:33-38` - `applyLoadedWorld(loadedWorld, pausedState)` replaces the world and paused flag, syncs the label and `aria-pressed` through `setPaused` (D2r) and zeroes the accumulator, without touching `presetName`. Hooks passed to `mountApp` are at `js/main.js:52-91`; `onReset` calls `buildPreset(presetName)` at `js/main.js:57-59` and `onPresetChange` at `js/main.js:53-56`.
- `js/app.js:97-105` - the returned `update(world)` at `js/app.js:97-102` writes the tick, bodies, particles and constraints counters; `setPaused` at `js/app.js:103-105` shares `applyPaused` (`js/app.js:22-26`, including the D2r `aria-pressed` write at `:25` and the mount call at `:27`) with the Pause click handler. Scenario handlers at `js/app.js:50-96` (Save `:50-63`, Load `:64-76`, Export `:77-84`, Import `:85-96`) write outcomes to `#scenario-message` in the pattern `Could not <verb> scenario: <error.message>` on a thrown error.
- `index.html:15-37` - the `scenarios` group holds `#preset-select`, `#slot-name`, `#save-slot`, `#slot-select`, `#load-slot`, `#export-scenario` and `#import-file`, followed by `#scenario-message` in the header. There is no Replay button and no `section.readout` region; the HUD counter spans at `index.html:11-14` are the reference element for readout values.
- `check.mjs:8-13` - `snapshot(world)` copies particle and body positions; the script already builds `Cloth Drape`, steps it 120 ticks, and compares a D2 serialize round trip at `check.mjs:78-146`, all inside one script with zero test functions.
- `docs/requirements.md` items 50, 51, 52 and 56 state replay from seed and events, identical positions at a tick, the per-scenario stats readout, and the headless replay check. Item 67 assigns scenario documentation to `docs/scenarios.md`. No `docs/` page other than `requirements.md` exists.

**Read first (do not invent):**
- `docs/requirements.md` items 50, 51, 52, 56 and 67.
- `js/scenarios.js` - `PRESETS`, `clearWorld`, and which builds consume `world.rng` (`Ball Rain` at `js/scenarios.js:43-48`, `Stress` at `js/scenarios.js:66-71`).
- `js/world.js` - `createWorld` field list and `stepWorld(world)` tick advance at `js/world.js:226-236`; a replay applies an event before the step that moves the world from that event's tick to the next.
- `js/cloth.js:11` - particle order and the pinned first row, for choosing check indexes.
- `js/main.js` - `buildPreset`, `applyLoadedWorld`, the resize handler at `js/main.js:93-97` (it rewrites only `world.width` and `world.height`, so a replay base captured at build time keeps the build size after a resize), and the hooks object.
- `js/app.js` - `update(world)` counters and the scenario message pattern.
- `index.html` and `style.css:36-62` - the button reference element for Replay and the counter span reference element for the readout.

**Build plan:**
1. `js/events.js` - create the module with a one-line header in the file style of the other `js/` modules. Export two functions:
   - `recordEvent(world, type, index)` - build `{ type, tick: world.tick, index }`, push it onto `world.recordedEvents`, apply it through `applyEvent(world, event)`, and return the event. Recording and applying happen together so a recorded run is the run that happened.
   - `applyEvent(world, event)` - when `event.type === "pin"`, set `world.particles[event.index].pinned = true`; when `event.type === "unpin"`, set it to `false`. Throw a plain `Error` naming the problem when `event` is not an object, when `type` is neither `pin` nor `unpin`, when `tick` is not a non-negative integer, or when `index` is not an integer inside `world.particles`. No other event type is handled or accepted.
2. `js/world.js` - `createWorld`: add `recordedEvents: []` to the returned world object, beside `bodies`. `deserializeWorld` builds through `createWorld` and then clears particles, constraints and bodies, so a loaded world carries an empty `recordedEvents` with no further change. `serializeWorld` output is unchanged: recorded events are not part of a saved scenario.
3. `js/scenarios.js` - import `createWorld`, `stepWorld` from `./world.js` (beside the existing `createOpeningState` import) and `applyEvent` from `./events.js`. Export `replayScenario(record, targetTick)`:
   - Validate before building: throw a plain `Error` when `record` is not an object, `record.seed` is not a finite number, `record.width` or `record.height` is not a positive finite number, `record.events` is not an array, or `targetTick` is not a non-negative integer.
   - Find the preset by `record.preset` in `PRESETS`; throw `Error("Unknown preset: <name>")` when absent, matching `buildPreset` in `js/main.js:21`.
   - Build `const world = createWorld(record.seed, record.width, record.height)`, call `preset.build(world)`, then clear `world.recordedEvents` with `length = 0` (empty already; stated so a preset build can never leak events into the replay).
   - Step `for (let tick = 0; tick < targetTick; tick += 1)`: before each `stepWorld(world)`, apply every event in `record.events` whose `event.tick === tick`, in array order, through `applyEvent(world, event)`, and push a copy `{ type: event.type, tick: event.tick, index: event.index }` onto `world.recordedEvents`. Events with a tick at or after `targetTick` are never applied or copied. Return `world`. The replayed world therefore carries exactly the events it applied, so a later Replay from it reproduces the same run.
4. `js/main.js`:
   - Add a module variable `let replayBase = null;` near `presetName`. In `buildPreset(name)`, after `preset.build(world)`, set `replayBase = { seed: SEED, preset: name, width: canvas.width, height: canvas.height };` and clear `world.recordedEvents` with `length = 0` (a fresh world already holds an empty array; the assignment states the invariant at the build seam).
   - In `applyLoadedWorld`, set `replayBase = null;` beside the world and paused replacement. A load or import therefore has no preset base until the next Reset or preset change rebuilds one through `buildPreset`.
   - Add an `onReplay()` hook: when `replayBase === null`, throw `Error("Replay needs a preset build. Reset or choose a preset first.")`. Otherwise call `world = replayScenario({ ...replayBase, events: world.recordedEvents }, world.tick);` and set `accumulator = 0;`. Paused state and `presetName` are untouched: a replayed world keeps the page's paused or playing state and the selected preset, so Reset after a replay still rebuilds the selected preset. Import `replayScenario` from `./scenarios.js` beside `PRESETS`.
   - The resize handler is unchanged: it rewrites `world.width` and `world.height` only, and `replayBase` keeps the size captured at build time, which is the size the replay must rebuild at.
5. `js/app.js`:
   - Read `#replay-button` and the three stats outputs `#stats-bodies`, `#stats-particles`, `#stats-ticks` beside the other element lookups.
   - Wire the Replay click through the existing message pattern: call `hooks.onReplay()` in `try/catch`; success writes `Replayed scenario.`; a thrown error writes `Could not replay scenario: <error.message>`. `onReplay` is a required hook in this tree's only caller, called directly like `onReset`.
   - In `update(world)`, beside the four counter writes, write `String(world.bodies.length)` to `#stats-bodies`, `String(world.particles.length)` to `#stats-particles` and `String(world.tick)` to `#stats-ticks`. The stats readout is a second view of the same world fields the HUD counters show; it adds no stored state.
6. `index.html` - inside the `scenarios` group, after `#import-file`, add `<button id="replay-button" type="button">Replay</button>`. After the scenarios group and before `#scenario-message`, add `<section class="readout" aria-label="Scenario stats">` holding three counter spans in the HUD counter shape: `bodies <output id="stats-bodies">0</output>`, `particles <output id="stats-particles">0</output>`, `ticks <output id="stats-ticks">0</output>`. No other markup changes.
7. `style.css` - no rule changes: Replay reuses the `button` rule at `style.css:36-44` and the readout spans reuse the `.counter` rule at `style.css:28-34`. This step exists only to record that decision.
8. `check.mjs` - import `recordEvent` and `applyEvent` from `./js/events.js` and `replayScenario` from `./js/scenarios.js`, and append one block after the D2 round trip block, still inside the one script with zero new test functions:
   - Build `Cloth Drape` in `createWorld(SEED, 960, 540)`. Step 5 ticks, then `recordEvent(world, "unpin", 0)` (particle 0 is pinned by the first row, `js/cloth.js:11`). Step to tick 20, then `recordEvent(world, "pin", 0)`. Step to tick 60. Keep `recordEvents = [...world.recordedEvents]` and `expected = snapshot(world)` at tick 60.
   - Build `replayed = replayScenario({ seed: SEED, preset: "Cloth Drape", width: 960, height: 540, events: recordEvents }, 60)`. Throw a plain `Error` unless `replayed.tick === 60`, `JSON.stringify(snapshot(replayed)) === JSON.stringify(expected)`, and `replayed.recordedEvents.length === recordEvents.length`.
   - Throw unless a record with `preset: "No Such Preset"` makes `replayScenario` throw. Catch with `try/catch` and throw a failing `Error` when no error was raised.
   - The block is one coherent behavior (a recorded run replays to identical positions) with its one negative check; it does not add a per-event-type test matrix.
9. `docs/scenarios.md` - create the page describing presets, saving, export and import, replay and the stats readout as built. Structure per `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md`: one H1 in sentence case naming the subject, a first paragraph of one sentence of at most 30 words with no links or formatting, H2 sections for presets, saving and loading, export and import, replay, and scenario stats. State the saved shape fields, the version 1 rejection, the paused state round trip, Reset rebuilding the selected preset after a load, the replay base rule (a load or import leaves no preset base, so Replay reports that a Reset or preset choice comes first), event application before the step of its tick, and the stats readout values. Name controls by their interface labels and the saved file as `scenario.json`. No code identifiers, file paths or plan references on the page. Naming the page in `README.md` is out of scope unless `README.md` gains a documentation index in the same change; it has none today.

**Callers / wiring to update:**
- `js/main.js:52` - the only `mountApp` caller; it passes the new required `onReplay` hook and imports `replayScenario`. `buildPreset` (also reached by `onReset` and `onPresetChange`) sets the replay base; `applyLoadedWorld` clears it.
- `js/app.js` - `update(world)` gains the three stats writes; the Replay handler follows the Save, Load, Export and Import handlers at `js/app.js:50-96`.
- `js/scenarios.js` - `replayScenario` is a new export; `PRESETS` entries and builds are unchanged.
- `js/world.js` - `createWorld` gains the `recordedEvents` field; every existing caller (`buildPreset`, `deserializeWorld`, `check.mjs` builds) receives the empty array without a signature change.
- No other caller reads `recordEvent`, `applyEvent` or `replayScenario` (all new). `serializeWorld` and `deserializeWorld` are unchanged.

**Config / schema / migrations:**
- Replay record shape (in memory only, never stored or exported): `{ seed, preset, width, height, events: [{ type: "pin" | "unpin", tick, index }] }`. Its consumer is `replayScenario`; its owner is the `replayBase` variable in `js/main.js` plus the active world's `recordedEvents`.
- Retained records and their named consumer/owner: `world.recordedEvents` is retained on the active world because Replay is its consumer; `replayBase` is retained in `js/main.js` because `onReplay` is its consumer. Neither is written into a saved scenario, a slot or an export. No hash, receipt or log is added.
- No config key, migration or schema change. The saved scenario shape stays version 1 exactly as frozen in D2.

**Touched files:**
<!-- touched-files:start -->
- `js/events.js` - created: `recordEvent(world, type, index)` and `applyEvent(world, event)` for pin and unpin particle events.
- `js/world.js` - changed: `createWorld` gains `recordedEvents: []`.
- `js/scenarios.js` - changed: exports `replayScenario(record, targetTick)` beside `PRESETS`.
- `js/main.js` - changed: `replayBase` set in `buildPreset`, cleared in `applyLoadedWorld`; `onReplay` hook rebuilds through `replayScenario`.
- `js/app.js` - changed: Replay button wiring through `#scenario-message`; stats readout outputs written in `update(world)`.
- `index.html` - changed: `#replay-button` in the scenarios group; `section.readout` with `#stats-bodies`, `#stats-particles`, `#stats-ticks`.
- `check.mjs` - changed: replay block recording an unpin and a pin, replaying to tick 60, comparing positions, plus an unknown-preset throw assertion.
- `docs/scenarios.md` - created: presets, saving, export and import, replay and scenario stats as built.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Replay rebuilds only through `createWorld(record.seed, record.width, record.height)` plus the named preset build, and steps only through `stepWorld`. No second simulation path, no `Math.random`, no wall-clock stepping.
- Events apply through `applyEvent` before the step of their tick, in recorded order. `recordEvent` applies what it records; no event is recorded without being applied or applied in a run without being recorded.
- A load or import clears the replay base. Replay with no base throws and changes nothing; the message output reports that a Reset or preset choice comes first. No silent fallback to the current world presented as a replay.
- Recorded events are not serialized into saved scenarios and `recordedEvents` clears on every preset build and load. The version 1 saved shape is unchanged.
- No pointer recording, no tools group, no Drag button and no interaction code on this branch; the interaction plan records pointer events through this same seam at its own merge.
- No build step, backend, dependency, external asset or absolute path. Relative imports only.
- Permanent comments never name a plan or a phase. `docs/scenarios.md` names no plan and describes only the built behavior.

**Tests:**
- New/changed/deleted: `check.mjs` gains one replay block inside the one script and zero new test functions (REPO-RULES §3a). No test file is created or deleted.
- Fast gate: `node check.mjs`, `node --check` on every `js/` file and `check.mjs`, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because `index.html`, `js/app.js`, `js/main.js`, `js/world.js`, `js/scenarios.js` and the new `js/events.js` change the page. Run it under the `toy-physics-serve` lock with a server this session starts.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Serve the root with `python3 serve.py` on the configured port under the `toy-physics-serve` lock, open the page at desktop width and at phone width, and confirm zero console errors and advancing counters, with the Replay button in the scenarios group and the stats readout showing the same tick, body count and particle count as the HUD counters.
- Let the opening preset run, note the tick and counts, then click Replay and confirm the message reads `Replayed scenario.`, the tick continues from the value it had, and the scene keeps animating from the rebuilt run.
- Save a named slot, switch the preset, then Load the slot and click Replay. Confirm the message reads `Could not replay scenario: Replay needs a preset build. Reset or choose a preset first.` and the loaded scene, tick and paused state are unchanged. Click Reset, confirm the selected preset rebuilds at tick zero, then click Replay again and confirm `Replayed scenario.`.
- Confirm no horizontal scroll and no overlapping controls at either width.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `js/events.js` exports `recordEvent` and `applyEvent` for pin and unpin with loud errors on an unknown type, a bad tick or an out-of-range index; `createWorld` carries `recordedEvents: []`.
- [ ] `replayScenario(record, targetTick)` rebuilds from seed, preset, width and height, applies each event before the step of its tick, and leaves the applied events on the returned world; unknown preset and bad record fields throw.
- [ ] `check.mjs` passes with the replay block: unpin at tick 5 and pin at tick 20 recorded during a `Cloth Drape` run replay to identical positions at tick 60.
- [ ] Replay button sits in the `scenarios` group reusing the `button` element and reports through `#scenario-message`; a load or import clears the base so Replay reports that a Reset or preset choice comes first and changes nothing.
- [ ] The stats readout (`section.readout`) shows bodies, particles and ticks from the active world on every update, reusing the `.counter` spans.
- [ ] `docs/scenarios.md` exists and describes presets, saving, export and import, replay and stats as built, with no plan references and no code identifiers.
- [ ] Test budget respected (REPO-RULES §3a). The receipt reports functions added and deleted (zero and zero for this phase).
- [ ] Fast phase gate and the browser load conditional gate pass. Slow gates: none.
- [ ] Safety commit on branch `plan-d` with a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/D3-deterministic-replay-and-scenario-stats.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** a run built from a preset can be replayed from its seed, preset, build size and recorded pin and unpin events to identical positions at the current tick; a run that began at a load or import reports that a Reset is needed first; the stats readout shows the active scenario's counts and ticks; and `docs/scenarios.md` describes the built behavior.
