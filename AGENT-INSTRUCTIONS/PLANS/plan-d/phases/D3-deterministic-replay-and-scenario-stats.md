## Phase D3 - Deterministic replay and scenario stats

**Status:** active.
**Depends on:** D2 (`phases/done/D2-save-load-export-and-import.md`).
**Scope:** add the minimal recorded-events seam this branch lacks (`js/events.js` with `recordEvent` and `applyEvent` for `pin` and `unpin`, and `world.recordedEvents` from `createWorld`); add `replayScenario(record, width, height)` in `js/scenarios.js` and a Replay button wired through `js/main.js` and `js/app.js` that rebuilds the run from its replay base and steps it to the current tick; verify the existing counters as the stats readout with no new readout; extend `check.mjs` with a recorded-event replay equality check; create `docs/scenarios.md`.
**Gate level:** standard - deterministic replay of plain values through existing seams, no new dependency, network seam or storage format; targeted headless replay equality plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase records and replays pin and unpin events only, because those are the only runtime actions this branch has. It adds no pointer recording, no grab state and no replay file format: a replay record lives in memory for one Replay click, and a saved scenario still carries no events. An unknown event type, an out-of-range particle index, an unknown preset or a record with no preset base raises a clear error and changes nothing. The stats readout is the counter row that already exists, so this phase adds no second readout.

**Current state (verified):**
- No recorded-events system exists in this tree: there is no `js/events.js`, no `recordedEvents`, `recordEvent` or `applyEvent` anywhere in `js/`, `index.html`, `style.css` or `check.mjs`, and no runtime pin or unpin function. `particle.pinned` is set only at creation in `makeClothPatch` (`js/cloth.js:11`, `pinned: row === 0`).
- `js/world.js:105` - `createWorld(seed, width, height)` builds `{ seed, rng: createRng(seed), tick: 0, width, height, settings: { gravityY: 900, damping: 0.99, constraintIterations: 3 }, particles: [], constraints: [], bodies: [] }` and then calls `createOpeningState(world)`. `stepWorld(world)` at `js/world.js:179` advances one fixed tick. `serializeWorld` (`js/world.js:19`) and `deserializeWorld` (`js/world.js:48`) carry no events field, and stepping consumes no randomness, so a rebuilt world steps identically from its seed.
- `js/main.js:17` - `let selectedPreset = PRESETS[0]` is the only knowledge of which preset a run was built from. `buildSelectedPreset()` at `js/main.js:19` runs `sizeCanvas()`, `createWorld(SEED, canvas.width, canvas.height)` and `selectedPreset.build(world)`. `onLoadScenario` and `onImportScenario` (`js/main.js:41` and `:50`) assign the loaded world and clear the accumulator without touching `selectedPreset`.
- `js/scenarios.js:153` - `PRESETS` is Opening, Cloth Drape, Rope Drop, Ball Rain, Stack Corner, Stress, each `{ name, build }` with `build(world)`. The D2 record layer (`serializeScenario`, `loadScenario`, `parseScenario`, `exportText`) is frozen in `phases/done/D2-save-load-export-and-import.md`.
- `index.html:11` - the counter row holds `counter-tick`, `counter-bodies`, `counter-particles` and `counter-constraints` outputs. `js/app.js:22` - `update(world)` writes `world.tick` and the three lengths into them every frame. That row already shows per-scenario body and particle counts and elapsed ticks (requirements item 52).
- `index.html:16` - the `scenarios` panel group holds the preset select, Reset, the D2 slot controls and `scenario-status`. `js/app.js:42` - each scenario button follows one pattern: run the hook in `try`/`catch`, write the success text or `error.message` to the status output. `style.css:43` - the element `button` rule styles a new button with no new CSS.
- `check.mjs:38` - `buildPreset(preset)` builds `createWorld(SEED, 960, 540)` plus the preset build. `check.mjs:70` - `expectThrow(fn, label)` is the existing throw assertion helper. All checks are top-level throw-on-failure statements ending in `console.log("ok")`.
- `docs/scenarios.md` does not exist. `docs/` holds only `docs/requirements.md`.

**Read first (do not invent):**
- `docs/requirements.md` items 9, 42, 50, 51, 52, 56 and 67.
- `js/world.js`, `js/cloth.js`, `js/scenarios.js`, `js/app.js`, `js/main.js`, `index.html`, `style.css` and `check.mjs` - the shapes above.
- `phases/done/D1-seeded-presets-and-exact-reset.md` and `phases/done/D2-save-load-export-and-import.md` - the frozen preset, reset and scenario record contracts.
- `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` - binding rules for `docs/scenarios.md` and for the header comment in the new module.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**

1. `js/events.js` - create the recorded-events module, whose first line is the one-sentence header `// Recorded runtime events that apply to and replay on a world.`:
   - `applyEvent(world, event)` sets one particle's pinned flag without recording anything. A `type` other than `"pin"` or `"unpin"` throws ``Error(`unknown event type "${event.type}"`)``. An `index` that is not an integer in `[0, world.particles.length)` throws ``Error(`event particle index out of range: ${event.index}`)``. Otherwise it writes `world.particles[event.index].pinned = event.type === "pin"`.
   - `recordEvent(world, event)` applies the event through `applyEvent(world, event)` first, so an invalid event records nothing, then pushes `{ tick: world.tick, type: event.type, index: event.index }` onto `world.recordedEvents` and returns that recorded object. The caller supplies only `type` and `index`; the tick stamp comes from the world.

2. `js/world.js` - add `recordedEvents: []` to the `createWorld` literal at `js/world.js:106`. Nothing else changes: `serializeWorld` does not carry the field, so a saved scenario still has no events, and `deserializeWorld` builds through `createWorld` and overwrites only tick, settings, particles, bodies and constraints, so a loaded world holds an empty `recordedEvents` list. Preset `build(world)` functions do not clear the field; every construction path (`buildSelectedPreset`, `replayScenario`, `buildPreset` in `check.mjs`) goes through `createWorld`, which starts it empty.

3. `js/scenarios.js` - add `replayScenario(record, width, height)` after `exportText`:
   - Extend the existing `js/world.js` import with `createWorld` and `stepWorld`, and import `applyEvent` from `./events.js`.
   - A replay record is `{ seed, preset, events, tick }`: the seed and preset name of the run being rebuilt, the recorded events in record order, and the tick to step the rebuilt world to.
   - Validation throws before anything is built: a non-object record, a non-number `seed`, a non-array `events`, a `tick` that is not a non-negative integer, or any event whose `tick` is not an integer in `[0, record.tick]` throws `Error("replay record has a bad shape")`. A `preset` name with no entry in `PRESETS` throws ``Error(`unknown preset "${record.preset}"`)``, the same message `js/main.js` throws.
   - Build with `const world = createWorld(record.seed, width, height)` and `preset.build(world)`. For each tick from `0` to `record.tick - 1`, apply every event with `event.tick === tick` in record order through `applyEvent(world, event)`, then call `stepWorld(world)`. After the loop, apply every event with `event.tick === record.tick` in record order. Return the world; its `recordedEvents` stays the empty list from `createWorld`.

4. `js/main.js` - track the replay base and supply the replay hook:
   - Import `replayScenario` from `./scenarios.js` beside the D2 imports.
   - Declare `let replayBase = null;` beside `selectedPreset` at `js/main.js:17`. In `buildSelectedPreset()` at `js/main.js:19`, after the build, set `replayBase = { seed: SEED, preset: selectedPreset.name };`.
   - In `onLoadScenario` and `onImportScenario`, set `replayBase = null;` after the world assignment. A loaded or imported run has no preset base, and the selected preset stays untouched as D2 froze it.
   - Add `onReplayScenario()` beside the D2 hooks. It throws `Error("reset a preset before replay")` when `replayBase` is null. Otherwise it builds `const record = { seed: replayBase.seed, preset: replayBase.preset, events: world.recordedEvents.map((event) => ({ ...event })), tick: world.tick }`, calls `const replayed = replayScenario(record, world.width, world.height)`, sets `replayed.recordedEvents = record.events.map((event) => ({ ...event }))` so the replayed run can be replayed again, assigns `world = replayed`, and clears `accumulator = 0`. The paused state is not touched.

5. `js/app.js` and `index.html` - add the Replay control following the Save and Load pattern:
   - `index.html` - add `<button id="replay-button" type="button">Replay</button>` in the `scenarios` panel group after the import file input and before the `scenario-status` output.
   - `js/app.js` - read `replay-button` beside the existing element lookups. Its click handler runs `hooks.onReplayScenario()` inside `try`/`catch`, writing `replayed scenario` on success and `error.message` on failure to the status output through the existing `showStatus`. No styling changes: the reference element is the Save button, and the element `button` rule in `style.css` carries it.

6. `check.mjs` - extend the top-level script after the D2 block and before `console.log("ok")`, with zero new test functions:
   - Extend the imports: `recordEvent` and `applyEvent` from `./js/events.js`, and `replayScenario` from `./js/scenarios.js`.
   - Build `const replayWorld = buildPreset(drapePreset)` reusing the existing helper and the `drapePreset` constant from step 6 of D2. Assert `replayWorld.recordedEvents.length === 0`.
   - Step 30 ticks, call `recordEvent(replayWorld, { type: "pin", index: Math.floor(replayWorld.particles.length / 2) })`, step 50 ticks, call `recordEvent(replayWorld, { type: "unpin", index: Math.floor(replayWorld.particles.length / 2) })`, then step 80 ticks to tick 160. Assert the recorded events carry ticks 30 and 80.
   - Build the record `{ seed: replayWorld.seed, preset: "Cloth Drape", events: replayWorld.recordedEvents.map((event) => ({ ...event })), tick: replayWorld.tick }`, run `replayScenario(record, replayWorld.width, replayWorld.height)`, and assert `JSON.stringify(serializeWorld(replayed))` equals the same string for `replayWorld`. Assert `replayed.recordedEvents.length === 0`.
   - Assert an empty replay at tick 0 equals a fresh build: `replayScenario({ seed: SEED, preset: "Ball Rain", events: [], tick: 0 }, 960, 540)` re-serializes equal to `buildPreset` of the Ball Rain preset.
   - Assert loud throws through `expectThrow`: `replayScenario` with preset `"Nope"`, `replayScenario` with one event whose tick is `record.tick + 1`, and `recordEvent(replayWorld, { type: "pin", index: replayWorld.particles.length })`.
   - Assert `deserializeWorld(serialized).recordedEvents.length === 0`, where `serialized` is the D2 constant, so a load still clears recorded events.

7. `docs/scenarios.md` - create the scenarios page with exactly these sections and facts, written to `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` (one H1, a first paragraph of one sentence with no links or formatting, H2 sections, interface labels in bold, present tense, no plan or phase names):
   - H1 `Scenarios`. First paragraph states that the page describes the preset scenes and the saving, export, import and replay of a scenario.
   - `## Presets` - the six preset names in panel order (Opening, Cloth Drape, Rope Drop, Ball Rain, Stack Corner, Stress), that each preset builds from the world seed, that selecting a preset builds it, and that **Reset** rebuilds the selected preset at its starting tick.
   - `## Saving and loading` - **Save** stores the scenario under the name typed in the scenario name field, **Load** restores the named scenario with its paused or playing state, loading does not change the selected preset, and a missing name or a missing slot shows an error in the status output.
   - `## Export and import` - **Export** downloads the scenario as a JSON file, **Import** reads a JSON scenario file, and a file with a bad shape or a bad version shows an error and leaves the scene unchanged.
   - `## Replay` - **Replay** rebuilds the current run from its preset and seed and applies the recorded pin and unpin events at their ticks, so the run reaches the same positions at the current tick. After a load or an import, **Replay** reports that a Reset is needed first.
   - `## Counters` - the counter row shows the tick, body count, particle count and constraint count of the current scenario, updated every frame.

**Callers / wiring:**
- `js/main.js` is the only caller of `mountApp` and now supplies `onReplayScenario` beside the D2 hooks. `js/app.js` calls it from the Replay button and catches its errors into the status output.
- `js/scenarios.js` is the only caller of `applyEvent` besides `recordEvent`, and the only caller of `createWorld` and `stepWorld` added by this phase. `js/events.js` is imported by `js/scenarios.js` and `check.mjs` only.
- `js/app.js` and `index.html` are shared with the interaction plan and change only through a coordinator resolution (plan scope), exactly as D1 and D2 changed them on this branch; the release merge settles the overlap.
- Verify-only, no edit: the counter row in `index.html` and `update(world)` in `js/app.js` already satisfy the stats readout, and `style.css` needs no rule for the Replay button.

**Config / schema:**
- The replay record schema is `{ seed: number, preset: string, events: Array<{ tick, type, index }>, tick: number }`, held in memory only. No file, slot or storage schema changes, and no config key, migration or generated file is added.
- Retained records and their named consumer/owner: `world.recordedEvents` is owned by the live world in `js/world.js` and consumed only by `onReplayScenario` in `js/main.js` and by `replayScenario` through the record it builds. Nothing else is retained.

**Touched files:**

<!-- touched-files:start -->
- `js/events.js` - created: `applyEvent(world, event)` and `recordEvent(world, event)` for pin and unpin.
- `js/world.js` - changed: `createWorld` adds `recordedEvents: []`.
- `js/scenarios.js` - changed: `replayScenario(record, width, height)`; imports of `createWorld`, `stepWorld` and `applyEvent`.
- `js/app.js` - changed: Replay button wiring through `hooks.onReplayScenario` into the status output.
- `js/main.js` - changed: `replayBase` tracking in `buildSelectedPreset`, load and import; `onReplayScenario` hook.
- `index.html` - changed: **Replay** button in the `scenarios` panel group.
- `check.mjs` - changed: recorded-event replay equality, empty replay equality and loud-throw assertions.
- `docs/scenarios.md` - created: presets, saving, loading, export, import, replay and counters as built.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Replay rebuilds from the seed and the preset build only. It never reads positions out of a saved scenario, and a saved scenario never carries recorded events.
- A load or an import clears the replay base. Replay in that state raises the Reset error and leaves the world, the selected preset and the paused state untouched.
- `recordEvent` applies through `applyEvent`, so an invalid event is neither applied nor recorded. No error is caught and ignored in the new paths.
- Replay does not change the paused state, the selected preset or the canvas size. It replaces the world and clears the frame accumulator.
- Every randomness source stays `js/rng.js` through the world seed. No build step, backend, dependency, external asset or absolute path is added.
- Permanent comments and `docs/scenarios.md` never name a plan or a phase, and describe behavior as built.
- The existing counter row is the stats readout. Do not add a second readout or a stats store.

**Tests:**
- Adapt `check.mjs` as step 6 describes: recorded pin and unpin events at stated ticks, replay re-serialization equality at the checked tick, empty replay equality at tick 0, an empty `recordedEvents` list on the replayed and loaded worlds, and loud throws for an unknown preset, an out-of-range event tick and an out-of-range recorded index. Zero new test functions; this phase extends the one script within the existing style.
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load, because the scenarios module, the panel and the wiring change. Serve the root under the `toy-physics-serve` lock, open the page, let the opening scene run, click Pause, record the counters, click **Replay** and confirm the status reads `replayed scenario` with the counters unchanged while paused. Save the scene, move to a different preset, load the slot, click **Replay** and confirm the status shows the Reset error with the scene unchanged. Click **Reset**, click **Replay** again and confirm `replayed scenario`. Check desktop width and phone width for overlap or overflow, with zero console errors.

**Acceptance test:**
- Executor: agent. Run `node check.mjs` and confirm it prints `ok`. Serve the root with `python3 serve.py --port 8911` under the `toy-physics-serve` lock, open the page and let the opening scene run for a few seconds. Click Pause, record the tick, body and particle counters, click **Replay**, and confirm the status reads `replayed scenario` and the counters still show the same tick, body and particle counts, with the scene still paused because replay does not change the paused state. Name the scene `replay-slot`, click **Save**, switch the preset select to Ball Rain, click **Load**, then click **Replay**: the status shows the Reset error and the loaded scene does not change. Click **Reset**, then **Replay**, and confirm `replayed scenario` returns. Repeat the panel check at phone width with no overflow and no console errors.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `recordEvent` and `applyEvent` handle pin and unpin only, stamp events with the world tick, and throw loudly on an unknown type or an out-of-range index.
- [ ] A replay record rebuilds the preset world from its seed, applies each event before the step of its tick and reproduces the serialized positions at the checked tick; a load or import leaves no replay base, and Replay then reports that a Reset is needed first.
- [ ] The counters show tick, body, particle and constraint counts with no new readout added.
- [ ] `docs/scenarios.md` exists with the five sections named in step 7 and describes the built controls, and no other permanent page is stale or wrong.
- [ ] Named checks pass and the browser load exercises Replay before and after a load and a Reset at desktop and phone widths.
- [ ] Safety commit on branch `plan-d` and a verification receipt.

**Exit:** a run rebuilt from its seed, preset and recorded pin and unpin events reaches identical positions at the checked tick, a run begun at a load or import refuses replay until Reset, and the counters plus `docs/scenarios.md` describe the scenarios panel as built.
