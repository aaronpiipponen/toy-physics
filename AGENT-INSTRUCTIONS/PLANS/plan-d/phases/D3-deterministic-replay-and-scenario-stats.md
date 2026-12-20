## Phase D3 - Deterministic replay and scenario stats

**Status:** active.
**Depends on:** D2 (save, load, export and import) and the D1 and D2r contracts.
**Scope:** deterministic replay from a replay record `{ seed, preset, events }`: a Replay button in the `scenarios` group and `replayRecord` in `js/scenarios.js` that rebuilds the world from the record's seed and preset and applies its events at their ticks through `applyEvent`. A run that began at a load or import has no preset base, so Replay reports that a Reset is needed first. This phase also keeps the existing `section.readout` counters as the stats readout showing body and particle counts and elapsed ticks for the current scenario, creates the User documentation page `docs/scenarios.md`, and fixes the D2 carry-over notice height in `style.css`. It adds no replay persistence, replay animation, event recording UI, tools or camera controls.
**Gate level:** standard - changes the deterministic simulation entry path and a shared page control, with bounded browser-local behavior and no backend, credential, migration or network seam. Targeted headless assertions, the fast gate, the docs style check and the browser load gate at desktop and phone widths bound the risk.
**Simplicity statement:** Replay runs synchronously to the current tick and replaces the world with the rebuilt world; there is no replay-mode animation, scheduler, event sorting, event validation or saved replay record. Recorded events are applied in their recorded tick order and events stamped at the target tick are applied after reaching that tick. A run without a preset base raises a clear error in the scenario notice instead of being reconstructed from a loaded or imported snapshot, and an unknown preset name raises a clear error. The stats readout stays the one `section.readout` region written by `controls.update(world)`; no duplicate counters or telemetry are added. `docs/scenarios.md` documents only behavior present in the current code.

**Current state (verified):**
- `js/world.js` - `createWorld(seed, width, height)` (lines 28-45) builds `{ seed, rng, tick, width, height, nextId, grab: null, recordedEvents: [], settings: { gravityY: 900, damping: 0.99, constraintIterations: 3 }, particles, constraints, bodies }` and populates the opening scene through `createOpeningState(world)` (lines 198-204). `stepWorld(world)` (lines 277-288) advances one fixed tick and increments `world.tick` by 1. `serializeWorld(world)` (line 50) and `deserializeWorld(data, width, height)` (line 94) own the scenario snapshot; a deserialized world starts with `grab: null` and `recordedEvents: []`.
- `js/events.js` - header lines 1-7 defines an event as `{ tick, type, ...fields }`, states a replay record is `{ seed, preset, events }`, and states events stamped tick `t` are applied before the step from tick `t`. `recordEvent(world, event)` (lines 11-16) stamps `world.tick`, appends to `world.recordedEvents`, applies the event and returns it. `applyEvent(world, event)` (lines 19-30) applies `pin` and `unpin` by particle id and throws on an unknown event type or missing particle id.
- `js/scenarios.js` - header `// Built-in seeded presets and named scenario storage and transfer.`; imports `createOpeningState`, `serializeWorld`, `deserializeWorld` from `./world.js`, `makeClothPatch` from `./cloth.js`, and `makeFallingCircle` from `./bodies.js`. Exports `PRESETS` (lines 7-90, six `{ name, build }` entries), `serializeScenario(world, paused)` (line 93), `deserializeScenario(data, width, height)` (line 98), `saveSlot(name, world, paused)` (line 115) and `loadSlot(name, width, height)` (line 121). No replay helper exists. `localStorage` is touched only inside `saveSlot` and `loadSlot`.
- `js/app.js` - `mountApp(document, hooks)` (lines 4-65) reads `#counter-tick`, `#counter-bodies`, `#counter-particles`, `#counter-constraints`, `#pause-button`, `#reset-button`, `#preset-select`, `#slot-name`, `#save-button`, `#load-button`, `#export-button`, `#import-file` and `#scenario-notice`. It wires Pause, Reset, preset change, save, load, export and import; the nested async `runScenarioAction(action)` (lines 31-38) awaits an action, clears `notice.textContent` on success and writes `error.message` on a thrown error or rejection. It calls hooks `onReset`, `onTogglePause`, `onPresetChange`, `onSave`, `onLoad`, `onExport` and `onImport`, and returns `{ update, setPaused }`. `update(world)` (lines 53-58) writes the four readout counters from the world. `setPaused` (lines 59-63) updates the Pause button text and `aria-pressed` without calling a hook. No Replay control or hook exists.
- `js/main.js` - imports `PRESETS, serializeScenario, deserializeScenario, saveSlot, loadSlot` from `./scenarios.js` (line 5). Holds `presetSelect`, `buildPreset(name)` (lines 18-22), `selectedPreset` (line 23), `world` (line 24), `paused` (line 25) and `controls = mountApp(document, { ... })` (lines 26-51) with the D1 and D2 hooks. `applyScenario(scenario)` (lines 53-57) replaces `world`, sets `paused` and calls `controls.setPaused(paused)` without changing `selectedPreset`. `exportScenario()` (lines 59-70) builds the JSON download. `importScenario(file)` (lines 72-81) parses and applies a scenario file. `frame()` (lines 92-109) calls `controls.update(world)` every frame, including while paused. The file does not track whether the current world came from a preset build; `selectedPreset` keeps its value after a load or import.
- `index.html` - `section.readout` (lines 11-16) holds `#counter-tick`, `#counter-bodies`, `#counter-particles` and `#counter-constraints` outputs. `section.panel-group[data-group="scenarios"]` (lines 21-40) holds the Preset label and `#preset-select`, `#reset-button`, the Slot label and `#slot-name`, `#save-button`, `#load-button`, `#export-button`, the Import label and `#import-file`, and `#scenario-notice`; it has no Replay button.
- `style.css` - rules at lines 41-61 style `button`, `input` and `select` with shared font, padding, border, radius and colors, pointer cursor on buttons and the focus-visible outline; `.scenario-notice` (lines 63-66) has `margin: 0; min-height: 1.5em;`.
- `check.mjs` - one script; imports `createWorld`, `stepWorld`, `SEED`, `serializeWorld`, `deserializeWorld` and `PRESETS`, `serializeScenario`, `deserializeScenario` (lines 1-7); defines `snapshot(world)` (lines 9-14); it ends with `console.log("ok")` at line 196 and has no replay assertions.
- `docs/` contains only `docs/requirements.md`. `docs/scenarios.md` does not exist. `AGENT-INSTRUCTIONS/LOCAL/docs-tools.md` states the workspace has no documentation checker, charts or published pages.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/plan-d/full-plan.md` - D3 scope, binding design rules, starting seams (`recordEvent`, `applyEvent`, `world.recordedEvents`, `preset select`, `section.readout`) and the docs page ownership.
- `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/done/D1-seeded-presets-and-exact-reset.md` - exact six `PRESETS` names and build behavior, Reset and preset selection contract.
- `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/done/D2-save-load-export-and-import.md` - serialization, slots, load/import behavior, hooks shape, paused restore and the notice-height carry-over this phase fixes.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-d-D2+plan-c-C2.md` - `mountApp` ownership of all control wiring and hook shape; only plan-d's `scenarios` controls belong on this branch.
- `docs/requirements.md` - items 50, 51, 52, 56 and 67 for replay, stats readout and documentation, plus items 9 and 42 for recorded events.
- `js/events.js` - `recordEvent`/`applyEvent` shapes and the replay record header.
- `js/world.js` - `createWorld`, `stepWorld` and the world field shapes.
- `js/scenarios.js` - `PRESETS` entries and the module's current imports and exports.
- `js/app.js`, `js/main.js` - existing control listeners, hooks, `update`/`setPaused`, `applyScenario` and the frame loop.
- `index.html`, `style.css` - existing control ids, readout markup, button and focus styles and notice rule.
- `check.mjs` - existing assertion style and `snapshot(world)` helper.
- `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` - no accepted reference element exists; starting buttons are pending acceptance.
- `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md`, `AGENT-INSTRUCTIONS/LOCAL/documentation-pages.md`, `AGENT-INSTRUCTIONS/LOCAL/docs-tools.md` - User page rules, page structure and the absence of a documentation checker.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - fast and browser-load gates, port `8912`, `toy-physics-serve` lock and the own-PID server rule.

**Build plan:**
1. `js/scenarios.js`, deterministic replay builder:
   - Change the module header to `// Built-in seeded presets, named scenario storage and transfer, and deterministic replay.` Extend the `./world.js` import to `{ createOpeningState, serializeWorld, deserializeWorld, createWorld, stepWorld }`, and add `import { applyEvent } from "./events.js";`. Keep the existing `cloth.js` and `bodies.js` imports.
   - Add `export function replayRecord(record, targetTick, width, height)` with an imperative doc comment that states the record shape `{ seed, preset, events }`, the preset lookup error, the tick-by-tick application through `applyEvent`, the width and height arguments, and the returned world's copied `recordedEvents`, `grab: null` and fresh generator from the saved seed. Behavior:
     - Look up `record.preset` in `PRESETS`. When no entry matches, throw `new Error(\`unknown preset: \${record.preset}\`)`.
     - Copy `record.events` into a local array. Events are in the recorded order of `world.recordedEvents`, with every tick at most `targetTick`; do not sort or validate them.
     - Build `const world = preset.build(createWorld(record.seed, width, height));`.
     - Set `let index = 0;` and while `world.tick < targetTick`, apply every remaining event whose `tick` equals `world.tick` with `applyEvent(world, events[index])`, advancing `index`, and then call `stepWorld(world)`.
     - After reaching `targetTick`, apply every remaining event whose `tick` equals `targetTick` with `applyEvent`, advancing `index`, so the returned world matches a live world at that tick, which has already applied events stamped at its current tick. Any trailing event with a tick above `targetTick` is left unapplied.
     - Assign `world.recordedEvents = events` and return `world`. The world then has `tick === targetTick`, `seed === record.seed`, `rng` from `createRng(record.seed)`, `width` and `height` from the arguments, `grab: null`, and the rebuilt preset state.
   - `replayRecord` must not call `recordEvent`, must not mutate `record` or `record.events`, must not touch `localStorage` or the DOM, and must not be called at module top level so `check.mjs` can import the module in Node.
2. `index.html`, Replay control:
   - Inside `section.panel-group[data-group="scenarios"]`, add `<button id="replay-button" type="button">Replay</button>` after the `<input id="import-file" ...>` line and before `<p id="scenario-notice" ...>`. Keep every other element, label, option and group unchanged. The button reuses the existing `<button>` element and `#reset-button` as its reference element, pending acceptance.
3. `js/app.js`, Replay wiring:
   - Read `const replayButton = document.getElementById("replay-button");` beside the other control reads.
   - Add `replayButton.addEventListener("click", () => { runScenarioAction(() => hooks.onReplay()); });` after the `importFile` change listener.
   - The hooks this branch invokes become `{ onReset(), onTogglePause(paused), onPresetChange(name), onSave(name), onLoad(name), onExport(), onImport(file), onReplay() }`. Keep the combined header, the Pause, Reset, preset and D2 listeners, `runScenarioAction`, `update`, `setPaused` and the `{ update, setPaused }` return unchanged. Add no tool, camera, stats or toggle hook.
4. `js/main.js`, replay state and handler:
   - Extend the `./scenarios.js` import to `{ PRESETS, serializeScenario, deserializeScenario, saveSlot, loadSlot, replayRecord }`.
   - Add `let presetBase = selectedPreset;` beside `selectedPreset`, `world` and `paused`, holding the preset name the current run was built from or `null` after a load or import.
   - In `onReset()` and `onPresetChange(name)`, after `world = buildPreset(selectedPreset)`, assign `presetBase = selectedPreset;`. In `applyScenario(scenario)`, assign `presetBase = null;` while replacing the world, keeping the existing world, paused and `controls.setPaused(paused)` behavior; do not change `selectedPreset`.
   - Add `onReplay() { replayScenario(); }` to the existing `mountApp` hooks object after `onImport`.
   - Add `function replayScenario()` with this behavior:
     - When `presetBase === null`, throw `new Error("replay needs a Reset first")` before replacing the world.
     - Build `const record = { seed: world.seed, preset: presetBase, events: world.recordedEvents };`.
     - Assign `world = replayRecord(record, world.tick, canvas.width, canvas.height);`.
     - Leave `paused`, the Pause button, `selectedPreset`, the preset select, `presetBase` and the canvas size unchanged. `controls.update(world)` on the next frame shows the replayed world's tick and counts. A thrown error leaves the current world and paused state untouched; `runScenarioAction` in `js/app.js` writes its message to the notice.
   - Leave `buildPreset`, `selectedPreset`, Reset, preset change, Pause, `sizeCanvas`, the resize listener, `accumulator`, `frame()` and `queueFrame()` otherwise unchanged. Replay never reads the saved scenario document or `localStorage`.
5. `check.mjs`, replay assertion block:
   - Extend the `./scenarios.js` import with `replayRecord`.
   - Append one assertion block before `console.log("ok")`, using zero new functions and reusing `snapshot`, `createWorld`, `stepWorld`, `SEED`, `PRESETS`, `recordEvent` and `applyEvent`:
     - Build the `cloth drape` preset at `960x540`, step it 40 ticks, find the first unpinned particle, record a `pin` event for its `id`, step 30 ticks, record an `unpin` event for the same particle, then step 20 ticks more.
     - Assert `recordedEvents` holds both events, then build `{ seed: live.seed, preset: "cloth drape", events: live.recordedEvents }` and call `replayRecord(source, live.tick, 960, 540)`.
     - Assert the replayed `tick` equals the live tick, `snapshot(replayed)` matches `snapshot(live)` in positions, and the replayed world's `recordedEvents` equals the live world's recorded events.
   - Keep all existing assertions and the single final `console.log("ok")`; add no fake storage, DOM fixture or new test function.
6. `style.css`, D2 carry-over notice height:
   - Keep `.scenario-notice` zero margin and keep its text fully visible with no clipping or ellipsis. Reserve enough height that the longest current validation message, `invalid scenario: settings must carry numeric gravityY, damping and constraintIterations` from `js/world.js`, fits without changing the header height or the canvas size: give `.scenario-notice` `min-height: 3em;` and add `@media (max-width: 600px) { .scenario-notice { min-height: 4.5em; } }`. Make no other stylesheet change; the Replay button uses the existing shared button rule.
7. `docs/scenarios.md`, new User documentation page:
   - Create `docs/scenarios.md` as a User page following the documentation style guide: one H1 in sentence case, one self-contained opening paragraph of one sentence at most 30 words with no links or formatting, H2 sections for the subjects below, no front matter, no code identifiers, file paths or internals, interface labels in bold exactly as the page shows them, present tense, no semicolons, no dashes as punctuation, no history or plan references, and no claim beyond the current code.
   - Cover these facts:
     - Presets: the six displayed preset names Opening, Cloth drape, Rope drop, Ball rain, Stack corner and Stress and what each builds (Opening is a cloth patch with a pinned top row and three falling circles, Cloth drape is a 12 by 8 cloth patch, Rope drop is a chain of 14 particles, Ball rain is 24 seeded circles, Stack corner is 12 circles in the bottom-left corner, and Stress is 2,000 seeded circles); Opening is selected at page load; choosing a preset rebuilds it at tick zero; Reset rebuilds the selected preset.
     - Save slots: the Slot field, Save and Load; trimmed names, an empty name or missing slot shows an error in the scenario notice, and saving the same name overwrites that slot; a saved scenario carries the paused or playing state; Load rebuilds the scenario at the current canvas size and restores the Pause or Play button state; Load does not change the Preset selection, so Reset rebuilds the selected preset.
     - Export and import: Export downloads `scenario.json`; it carries the format version, seed, elapsed ticks, next id, settings, particles, constraints with their endpoints and rest lengths, bodies and the paused or playing state, and no canvas size or recorded events; Import reads a `.json` file and rebuilds its scenario at the current canvas size with its paused or playing state, leaves the Preset selection unchanged, clears recorded input events, and reports malformed JSON, an unknown version or a bad shape in the scenario notice without changing the current scene.
     - Replay: Replay rebuilds the current preset from the saved seed and applies the recorded input events at their ticks up to the current tick, keeping the paused or playing state; after a Load or Import the run has no preset base, so Replay shows a notice that Reset is needed first; after Reset, Replay works on the selected preset.
     - Stats readout: the readout shows elapsed ticks, body count, particle count and constraint count for the current scenario and updates after Reset, Load, Import and Replay.
   - Do not mention specific pointer gestures or event types that do not exist in the current code, and do not add links to absent pages. Leave `README.md` and `docs/requirements.md` unchanged.

**Callers / wiring to update:**
- `js/app.js:12-17` control reads - add `#replay-button`; line 39-51 listener area - add the click listener through `runScenarioAction`.
- `js/app.js:4` `mountApp(document, hooks)` - hooks shape gains `onReplay()`; return `{ update, setPaused }` is unchanged.
- `js/main.js:5` scenario import - add `replayRecord`; lines 23-25 state - add `presetBase`; lines 26-51 hooks - add `onReplay`; lines 27-38 `onReset` and `onPresetChange` - set `presetBase` on rebuild; lines 53-57 `applyScenario` - clear `presetBase`.
- `js/main.js:92-109` `frame()` - unchanged; `controls.update(world)` refreshes the readout after a Replay replaces `world`.
- `js/scenarios.js:2-4` imports - add `createWorld`, `stepWorld` and `applyEvent`; new `replayRecord` is called only by `js/main.js` and `check.mjs`.
- `index.html:21-40` scenarios group - add only `#replay-button` before `#scenario-notice`.
- `style.css:63-66` `.scenario-notice` - raise reserved height for desktop and phone; all other rules unchanged.
- `check.mjs:1-7` imports - add `replayRecord`; appended block before line 196 uses only existing helpers plus `replayRecord`.
- No other caller of `replayRecord`, `onReplay`, `presetBase` or `#replay-button` exists in the repository.

**Config / schema / migrations:**
- None. No new configuration key, schema change, migration, generated file or `localStorage` item is added; the D2 scenario document and slot keys are unchanged.
- Replay record `{ seed, preset, events }` is transient memory state derived from the live world (`world.seed`, the preset base name, `world.recordedEvents`); its consumer is `replayRecord` and `replayScenario`. It is never persisted, logged or copied into a saved scenario.
- Retained records and their named consumer/owner: unchanged from D2; the only persisted record remains the version 1 scenario document in `localStorage` consumed by `loadSlot`.

**Touched files:**
<!-- touched-files:start -->
- `js/scenarios.js` - changed: module header, world and events imports, `replayRecord(record, targetTick, width, height)` rebuilding a preset and applying events at their ticks.
- `js/app.js` - changed: `#replay-button` read and click listener calling `hooks.onReplay()` through `runScenarioAction`.
- `js/main.js` - changed: `replayRecord` import, `presetBase` tracking and clearing, `onReplay` hook and `replayScenario()` handler.
- `index.html` - changed: Replay button in the scenarios group before the notice.
- `style.css` - changed: `.scenario-notice` reserved height for desktop and phone widths from the D2 carry-over.
- `check.mjs` - changed: replay import and appended replay assertion block; zero new test functions.
- `docs/scenarios.md` - created: User page describing presets, save slots, export and import, replay and the stats readout.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- One replay path: `replayRecord` builds `createWorld(record.seed, width, height)`, applies the matching `PRESETS` build, steps with `stepWorld`, applies events through `applyEvent` at their ticks and returns the world. Do not add a second event application path, call `recordEvent` during replay, sort or validate recorded events, add replay animation or scheduling, or persist a replay record.
- Replay record shape is `{ seed, preset, events }`, with `seed` from the world, `preset` from the preset base and `events` from `world.recordedEvents`. Never include a replay record in saved scenarios, slots or export.
- A run that began at Load or Import has no preset base; Replay throws `replay needs a Reset first` and never reconstructs from loaded particles or a saved document. Reset and preset change establish a preset base. A failed Replay leaves the current world, tick, paused state and selected preset unchanged.
- Replay applies events stamped at the reached target tick so a replayed world matches a live world at that tick, and the returned world carries a copy of the record's events in `recordedEvents` so later Replay from a continued run keeps earlier events. The replayed world has `grab: null`, a fresh generator from `record.seed`, and the width and height arguments.
- The stats readout remains the one `section.readout` region updated by `controls.update(world)` with `#counter-tick`, `#counter-bodies`, `#counter-particles` and `#counter-constraints`; do not add duplicate counters, a second stats update path, hidden state or telemetry. Keep those ids and the readout region unchanged.
- Shared files `js/app.js` and `index.html`: keep the combined header, D1 preset and Reset behavior, D2 save/load/export/import controls, `{ update, setPaused }` return and the existing tools, toggles and camera groups. Add only the Replay button in the scenarios group and the `onReplay` hook on this branch. Do not touch tool or camera controls or hooks, `js/render.js`, `js/cloth.js`, `js/bodies.js`, `js/events.js`, `js/world.js`, `serve.py`, `README.md` or `docs/requirements.md`.
- Error messages from Replay and existing controls stay visible in `#scenario-notice` through `textContent`, never `innerHTML`; the notice reserves its full height at desktop and phone widths and its text is never clipped or ellipsized.
- `js/scenarios.js` must import and run in Node for `check.mjs`: no `localStorage`, `document` or other DOM access at module top level and none inside `replayRecord`.
- No build step, backend, dependency, external asset or absolute path; every page asset path stays relative.
- Determinism invariant: replay draws all randomness from `createRng(record.seed)` through `createWorld` and preset builds, and steps in fixed ticks. No `Math.random`, time or device value enters replay, and events apply in recorded order.
- No new test functions (REPO-RULES §3a) and no DOM or fake-storage tests; append assertions to `check.mjs` only, reusing its helpers. The notice carry-over adds no test.
- Permanent comments and docs name no plan or phase and follow the documentation style guide. `docs/scenarios.md` is a User page and states only current behavior; leave `README.md` and `docs/requirements.md` unchanged.

**Tests:**
- New/changed/deleted: `check.mjs` - no new test functions; appended assertion block records `pin` and `unpin` events during a `cloth drape` run, replays it with `replayRecord` at the checked tick, and asserts matching tick, positions and preserved recorded events; all existing assertions stay.
- Fast gate: `node check.mjs`, `node --check js/scenarios.js`, `node --check js/app.js`, `node --check js/main.js`, `python3 -m py_compile serve.py`, `git diff --check`. Reread `docs/scenarios.md` and changed files against the documentation style guide; the workspace has no documentation checker.
- Conditional gates: browser load, required because `index.html`, `style.css`, `js/app.js`, `js/main.js` and `js/scenarios.js` change. Take the `toy-physics-serve` lock, serve the root from the plan-d worktree on the port in `user-test.json` (`8912`), or the next free port when another worktree's server holds `8912`, and stop only the PID this run's `serve.py` returned while holding the lock. Agent-generation gate: none, no generator files change.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`; run the fast gate commands above; reread `docs/scenarios.md` against the style guide and current source.
- Take the `toy-physics-serve` lock, start `python3 serve.py --port <port>` from the plan-d worktree (the `user-test.json` port or the next free port when another worktree holds it), hold the lock until the PID returned by your own `serve.py` is stopped, and stop no other listener.
- Desktop (`1280x800`), open the page with zero console errors:
  - Confirm the readout shows tick, bodies, particles and constraints for the opening scene and the tick advances; switch Preset to `cloth drape` and confirm all four readout values update.
  - Confirm the Replay button is in the scenarios group with accessible name `Replay`. Compare computed styles of `#replay-button` against `#reset-button` (font family, size and weight, padding, border, radius, colors and focus outline), focus it and confirm the visible outline, and record alignment and that nothing overlaps or clips.
  - With `cloth drape` selected and tick above zero, click Pause so the button reads `Play` with `aria-pressed="true"` and the tick freezes; note the tick and counts. Click Replay and confirm the notice stays empty, tick and counts stay unchanged, and there is no console error.
  - Type `alpha` in Slot and click Save while paused; click Load with Slot set to `alpha` and confirm the `cloth drape` world and paused state return while Preset still shows `cloth drape`. Click Replay and confirm the notice shows the visible error `replay needs a Reset first` while the scene, tick and counts stay unchanged. Click Reset and confirm the selected `cloth drape` preset rebuilds at tick zero with matching readout counts and the notice still shows the error until the next action. Click Replay and confirm the notice clears with no error and the world stays at tick zero. Click Play and confirm the tick advances. Confirm no duplicate stats readout exists.
  - Import a copy of an exported scenario whose `settings.gravityY` is a string and confirm `#scenario-notice` shows the visible settings error and the current scene stays unchanged.
- Phone (`390x844`), open the page with zero console errors:
  - Confirm counters advance and the scenario controls including Replay are operable without horizontal scroll, overlap, clipping or unexpected wrapping.
  - Record the header height and canvas bounding rectangle. Click Load with Slot `alpha`, then click Replay and confirm the notice shows `replay needs a Reset first` with the header height and canvas rectangle unchanged. Import the modified settings file and confirm the long settings error wraps inside the notice without clipping or ellipsis and with the header height and canvas rectangle still unchanged. Reset, Replay and confirm the notice clears. Take screenshots at both widths and state what each shows.
- Re-read `js/scenarios.js`, `js/app.js`, `js/main.js`, `index.html`, `style.css`, `check.mjs` and `docs/scenarios.md` and confirm replay, preset-base clearing, the notice height, the single readout and the docs claims match this phase.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `replayRecord(record, targetTick, width, height)` builds `createWorld(record.seed, width, height)` plus the matching `PRESETS` entry, applies events through `applyEvent` at their ticks, applies events stamped at `targetTick` after reaching it, returns a world at `targetTick` with copied `recordedEvents`, `grab: null`, a generator from the seed and the given width and height, and throws `unknown preset: <name>` for an unknown preset.
- [ ] `js/main.js` tracks `presetBase`, sets it on initial build, Reset and preset change, clears it in `applyScenario`, wires `onReplay` and `replayScenario()`, throws `replay needs a Reset first` without a preset base, replaces `world` with the replayed world at `world.tick` otherwise, and leaves paused state, Pause button and `selectedPreset` unchanged.
- [ ] `js/app.js` reads `#replay-button` and calls `hooks.onReplay()` through the notice runner; `index.html` adds only the Replay button in the scenarios group; shared headers, groups, hooks and `{ update, setPaused }` stay intact.
- [ ] The stats readout remains the single `section.readout` region updated by `controls.update(world)` and shows tick, body, particle and constraint counts after Reset, Load, Import and Replay.
- [ ] `style.css` reserves enough notice height that the longest validation message at desktop and phone widths does not change the header height or canvas size and stays fully visible.
- [ ] `check.mjs` replays recorded `pin` and `unpin` events and asserts matching tick, positions and recorded events at the checked tick with zero new test functions; the receipt reports functions added/deleted.
- [ ] `docs/scenarios.md` exists as a User page matching the style guide and current source behavior for presets, save slots, export and import, replay and the stats readout; `README.md` and `docs/requirements.md` are unchanged and no page or comment names a plan.
- [ ] Fast phase gate and the browser-load conditional gate pass with desktop and phone evidence, computed-style comparison, notice-stability measurements, zero console errors, and the server stopped by its own PID under the lock.
- [ ] Test budget respected (REPO-RULES §3a); no crammed or duplicate assertions.
- [ ] Safety commit on branch `plan-d` and a revision-bound verification receipt exist.
- [ ] On passing evidence: compress this file into `phases/done/D3-deterministic-replay-and-scenario-stats.md` (frozen contract only) and flip this `full-plan.md` status row to `done`. The next row, `SV` closing survey, is a cleanup row with no phase document and is reported ready to the orchestrator; the `cleanup` skill holds its instructions.

**Exit:** clicking Replay rebuilds the selected preset from its seed and recorded events at the current tick, a run loaded or imported without a preset base reports that Reset is needed first, reset then restores replay, the existing readout shows body and particle counts and elapsed ticks for the current scenario, notice errors no longer resize the canvas at phone width, `docs/scenarios.md` describes the scenarios behavior, and the rest of the playground behaves as before.
