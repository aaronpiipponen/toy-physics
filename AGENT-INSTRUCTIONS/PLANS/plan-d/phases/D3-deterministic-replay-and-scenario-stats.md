## Phase D3 - Deterministic replay and scenario stats

**Status:** active.
**Depends on:** D3r (`phases/done/D3r-shared-world-base-and-serialization-seam-contract.md`), D2 (`phases/done/D2-save-load-export-and-import.md`), D2r (`phases/done/D2r-controller-app-state-and-paused-transition.md`), D1 (`phases/done/D1-seeded-presets-and-exact-reset.md`) and the shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-d-D3.md`.
**Scope:** deterministic replay from the replay record `{ seed, preset, events }`, the `Replay` control and its live playback, the existing `check.mjs` serialization fixture adapted from `Cloth drape` to `Opening`, the existing readout proof, and the new `docs/scenarios.md` page. It adds no plan-a particle kind, opening-scene change, `createBaseWorld` settings key or serialization field, and performs none of the release merge-only work D3r assigns.
**Gate level:** standard - bounded runtime behavior in DOM-free `js/` modules plus one control on the page, with no security boundary, durable format or cross-plan contract change; matches the plan row and the D1/D2 bar.
**Simplicity statement:** Replay validates only the one internal error it can receive, an unknown preset name, and otherwise trusts the in-memory record built from the live run. Replay has no persisted record, no pause control of its own, no speed selector and no scrub bar; malformed imported data stays on D2's validation path. No legacy record shape, fallback message or defensive re-validation of `serializeWorld`/`deserializeWorld` or `PRESETS` is added, and no existing behavior is replaced.

**Current state (verified):**
- `js/world.js` - `createWorld(seed, width, height)` returns `createOpeningState(createBaseWorld(seed, width, height))`; `stepWorld(world)` advances one fixed tick and increments `world.tick`; `SEED` is `1234`; `serializeWorld` and `deserializeWorld` keep the D2 record shape and validation; `createOpeningState(world)` holds the 10 by 6 cloth patch at `{ x: 120, y: 60 }` and three falling circles.
- `js/scenarios.js` - imports `createOpeningState`, `serializeWorld` and `deserializeWorld` from `./world.js`, plus `makeClothPatch` and `makeFallingCircle`; exports `PRESETS` (six `{ name, build }` entries in panel order `Opening`, `Cloth drape`, `Rope drop`, `Ball rain`, `Stack corner`, `Stress`), `serializeScenario(world, paused)` and `deserializeScenario(data, width, height)`. It imports neither `createWorld`, `stepWorld` nor `applyEvent`, and has no replay helper.
- `js/events.js` - `recordEvent(world, event)` stamps `tick: world.tick`, appends to `world.recordedEvents`, calls `applyEvent(world, stamped)` and returns the stamped event; `applyEvent(world, event)` handles `pin` and `unpin` by `targetId` and throws on another type or a missing particle id. The file header already states the replay record `{ seed, preset, events }` and that a live run and a replay apply the same events at the same ticks.
- `js/main.js` - state `selectedPreset` (from `#preset-select`), `paused`, `lastTime`, `accumulator` and `world`; `rebuild()` calls `sizeCanvas()`, finds `selectedPreset` in `PRESETS`, builds `createWorld(SEED, canvas.width, canvas.height)`, calls `preset.build(world)` and clears `accumulator`; `applyScenario(data)` calls `sizeCanvas()`, validates through `deserializeScenario`, replaces `world`, clears `accumulator`, restores `paused` through `controller.setPaused(loaded.paused)` and clears the message; `frame()` steps `world` while `accumulator >= FIXED_DT` and `ticks < 5`; hooks passed to `mountApp` are `onReset`, `onSelectPreset`, `onTogglePause`, `onSaveScenario`, `onLoadScenario`, `onExportScenario` and `onImportScenario`. No preset-base state, replay queue, Replay hook or `events.js` import exists.
- `js/app.js` - `mountApp(document, hooks)` returns `{ update, setPaused, setSlots, setScenarioMessage }` and wires Pause, Reset, `#preset-select`, save, load, export and import controls to their hooks; no `#replay-button` lookup exists.
- `index.html` - the `scenarios` group holds `#preset-select`, `#reset-button`, `#slot-name-input`, `#save-slot-button`, `#slot-select`, `#load-slot-button`, `#export-button`, `#import-input` and `#scenario-message`; `section.readout` holds `#counter-tick`, `#counter-bodies`, `#counter-particles` and `#counter-constraints`. No Replay button exists.
- `check.mjs` - one inline assertion script importing `createWorld`, `stepWorld`, `SEED`, `serializeWorld`, `deserializeWorld` from `./js/world.js`, `recordEvent`, `applyEvent` from `./js/events.js`, and `PRESETS`, `serializeScenario`, `deserializeScenario` from `./js/scenarios.js`; `snapshot(world)` returns particle and body positions; `buildPreset(preset, width, height)` builds through `createWorld` plus `preset.build`; the serialization fixture currently builds `Cloth drape` (`savedPreset`, check.mjs line 107). No replay import or assertion exists.
- `docs/scenarios.md` does not exist; `docs/` holds only `docs/requirements.md`, whose items 13, 42 to 56 and 67 describe the target behavior.
- D3r's done contract records the merged seam contract and assigns the `createBaseWorld` settings-defaults union, the opening-scene union and the `check.mjs` assertion union to the release merge-resolution pass; none of that work runs here.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/plan-d/full-plan.md` - D3 scoped entry, binding design rules, the shared seam paragraph and carry-overs.
- `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/done/D3r-shared-world-base-and-serialization-seam-contract.md` - D3 scope kept intact and the merge-only work excluded from D3.
- `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/done/D1-seeded-presets-and-exact-reset.md`, `D2r-controller-app-state-and-paused-transition.md` and `D2-save-load-export-and-import.md` - frozen `PRESETS`, `rebuild()`, `applyScenario()`, controller and hook contracts.
- `js/world.js` - `createWorld(seed, width, height)`, `createOpeningState(world)`, `stepWorld(world)`, `SEED` and the settings defaults; replay builds only through `createWorld` plus `preset.build`.
- `js/scenarios.js` - `PRESETS` shape and the two scenario wrappers; the replay helper belongs here beside them.
- `js/events.js` - header contract, `recordEvent(world, event)` and `applyEvent(world, event)`; replay applies recorded events at their tick through this module.
- `js/main.js` - state, `rebuild()`, `applyScenario()`, `frame()` and the hook object; the Replay control and run-preset state wire here.
- `js/app.js` - `mountApp(document, hooks)` wiring and the existing controller methods; the `#replay-button` listener goes here.
- `index.html` - the `scenarios` group, the `#reset-button` markup as the Replay button's reference element, and `section.readout`.
- `check.mjs` - `snapshot`, `buildPreset`, the `savedPreset` fixture at line 107 and the end of the script where the replay assertion goes.
- `style.css` - button styling; the new button uses the existing `button` rule with no stylesheet edit.
- `docs/requirements.md` - items 13, 42 to 56 and 67; `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` before writing `docs/scenarios.md` or editing a comment.

**Build plan:**
1. `js/events.js`, add export `applyReplayEvents(world, events, cursor)` with a doc comment: starting at index `cursor` of `events` in recorded order, while `events[cursor].tick === world.tick`, apply each event through `recordEvent(world, events[cursor])`, so the event is re-stamped at the same tick, appended to `world.recordedEvents` and applied through `applyEvent`, then increment the cursor; return the next cursor. The loop stops at the first event with another tick or at the end of `events`. This is the one helper both replay paths call before stepping the world from a tick. Keep the existing header paragraph; it already states the replay record `{ seed, preset, events }` and same-tick application.
2. `js/scenarios.js`, imports: extend the `./world.js` import with `createWorld` and `stepWorld`, and add `import { applyReplayEvents } from "./events.js";`. Export `replayScenario(record, width, height, targetTick)` with a doc comment: finds `record.preset` in `PRESETS` and throws `new Error(\`unknown preset: ${record.preset}\`)` when none matches; builds `world = createWorld(record.seed, width, height)`, calls `preset.build(world)`, then while `world.tick < targetTick` calls `cursor = applyReplayEvents(world, record.events, cursor)` (cursor starts at `0`) and `stepWorld(world)`; returns the world at `targetTick`. Events stamped `targetTick` are not applied because that step has not run; events with a later tick stay unapplied. Do not add record-shape validation beyond the unknown-preset throw: the record is built in memory from a live run.
3. `js/main.js`, state and imports: add `import { replayScenario } from "./scenarios.js";` to the existing `./scenarios.js` import and add `import { applyReplayEvents } from "./events.js";`. Declare `let runPreset = selectedPreset;`, `let replayEvents = [];` and `let replayCursor = 0;` beside the existing state.
4. `js/main.js`, `rebuild()`: after `preset.build(world); accumulator = 0;` set `runPreset = selectedPreset; replayEvents = []; replayCursor = 0;`.
5. `js/main.js`, `applyScenario(data)`: after `controller.setScenarioMessage("");` set `runPreset = null; replayEvents = []; replayCursor = 0;`. A validation throw before that line leaves the live world, `runPreset`, queue, accumulator and paused state untouched.
6. `js/main.js`, hook `onReplayScenario()` and import: add the hook to the `mountApp` hooks object. The hook first checks `runPreset === null`: when true it sets `controller.setScenarioMessage("Reset the scenario before replaying.")` and returns without replacing `world`, clearing `accumulator` or touching `paused` or the queue. Otherwise it captures `record = { seed: world.seed, preset: runPreset, events: world.recordedEvents.map((event) => ({ ...event })) }`, calls `sizeCanvas()`, sets `world = replayScenario(record, canvas.width, canvas.height, 0)`, sets `replayEvents = record.events`, `replayCursor = 0`, `accumulator = 0`, and clears the message with `controller.setScenarioMessage("")`. The paused state is left to the existing Pause path; Replay starts the rebuilt scene at tick 0 while keeping the current paused or playing state.
7. `js/main.js`, `frame()`: inside the fixed-tick `while` loop, before each `stepWorld(world)` call, set `replayCursor = applyReplayEvents(world, replayEvents, replayCursor)`. The rebuilt world at tick 0 is the run's seed and `runPreset` through `replayScenario`, and each recorded event is reapplied before the step of its tick as the loop advances, so events are applied again at their ticks and recorded in the new world's `world.recordedEvents`. After the queue is consumed the loop keeps stepping live as before.
8. `index.html`, `scenarios` group: add `<button id="replay-button" type="button">Replay</button>` directly after `#reset-button`. It reuses the `#reset-button` markup and the existing `button` styles; no class, no `style.css` edit and no other group or readout change.
9. `js/app.js`, `mountApp`: add `const replayButton = document.getElementById("replay-button");` beside `resetButton` and wire `replayButton.addEventListener("click", () => { hooks.onReplayScenario(); });`. No controller method or returned object changes.
10. `check.mjs`: add `replayScenario` to the `./js/scenarios.js` import. Change `const savedPreset = PRESETS.find((preset) => preset.name === "Cloth drape");` at line 107 to `"Opening"`, so the existing serialization, round-trip and post-load step assertions exercise bodies and cloth constraints. Keep all existing assertions unchanged. Before `console.log("ok");` add one replay assertion block in the existing inline style: build `Opening` through `buildPreset`, pick a free particle (`live.particles.find((particle) => !particle.pinned)`), call `recordEvent(live, { type: "pin", targetId: loose.id })`, step 10 ticks, call `recordEvent(live, { type: "unpin", targetId: loose.id })`, step 20 more ticks (checked tick 30), build `const replayRecord = { seed: live.seed, preset: "Opening", events: live.recordedEvents.map((event) => ({ ...event })) }`, call `replayScenario(replayRecord, 960, 540, live.tick)`, and throw when the returned world's `tick` differs or `JSON.stringify(snapshot(replayed))` differs from `JSON.stringify(snapshot(live))`. Both recorded event types are exercised and positions at the checked tick must match. No test function is added.
11. `docs/scenarios.md`: create this new user page in `docs/` following `DOCUMENTATION-STYLE-GUIDE.md`. One H1, a one-sentence opening paragraph of at most 30 words with no links or formatting, then H2 sections covering:
    - Built-in presets: the six preset names in panel order, **Opening** selected at page load, choosing a preset and **Reset** rebuild a seeded scene at tick zero, and a preset animates from its built state.
    - Saving, exporting and importing: **Slot name** and **Save** store the active scenario under the chosen name in **Saved slots**, **Load** rebuilds a saved scenario, **Export** writes the active scenario to a JSON download, **Import** reads a JSON scenario file and shows an alert message on data with a bad shape or version, the paused or playing state survives save and load, and **Load** or **Import** leaves the selected preset unchanged.
    - Replay: **Replay** rebuilds the current run from its seed and the preset it started from and reapplies recorded input events at their ticks. After a **Load** or **Import**, **Replay** reports that a **Reset** is needed first; **Reset** rebuilds the selected preset and restores the preset base.
    - Readout: the readout shows elapsed ticks, body count, particle count and constraint count, and updates as the scene runs.
    Use the interface labels exactly as `index.html` shows them in bold, with no code identifiers, file paths, plan names or history words. Do not create links, diagrams, screenshots or other `docs/` files.
12. `docs/requirements.md`: do not change it unless the implementation makes one of its statements false; items 13, 42 to 56 and 67 stay accurate as written. If a statement is wrong, report it instead of editing outside this phase's named page.
13. Verification and compression: run the gates in **Tests**, commit, return the verification receipt, compress this file into `phases/done/D3-deterministic-replay-and-scenario-stats.md` as frozen contract only, and flip the D3 row in `full-plan.md` to `done`. Do not detail the next row: `SV` is the closing survey row and keeps its `ready` status.

**Callers / wiring to update:**
- `js/scenarios.js` `replayScenario` - new export imported by `js/main.js` and `check.mjs`.
- `js/events.js` `applyReplayEvents` - new export imported by `js/scenarios.js` `replayScenario` and `js/main.js` `frame()`.
- `js/main.js` `rebuild()` and `applyScenario(data)` - set or clear `runPreset`, `replayEvents` and `replayCursor`; `applyScenario` sets `runPreset = null`.
- `js/main.js` hooks object - new `onReplayScenario()` passed to `mountApp`.
- `js/main.js` `frame()` - applies due replay events before each `stepWorld`.
- `js/app.js` `mountApp` - `#replay-button` click listener calling `hooks.onReplayScenario()`.
- `index.html` `scenarios` group - new `#replay-button` after `#reset-button`.
- `check.mjs` - fixture preset name and replay assertion block.
- `docs/scenarios.md` - created; no existing page's claim changes, so no link update is needed.

**Config / schema / migrations:**
- None. No configuration key, migration, storage key, serialization field or replay-record persistence is added. The replay record `{ seed, preset, events }` is an in-memory value only.
- Retained records and their named consumer/owner: `world.recordedEvents` remains the sole owner of recorded input events, consumed by `replayScenario` and the live Replay queue; replay events are appended back to the rebuilt world's `world.recordedEvents` through `recordEvent` so another Replay reproduces the same run. Nothing new is persisted or stored in `localStorage`.

**Touched files:**
<!-- touched-files:start -->
- `js/events.js` - changed: add `applyReplayEvents(world, events, cursor)` used by both replay paths.
- `js/scenarios.js` - changed: import `createWorld`, `stepWorld`, `applyReplayEvents` and export `replayScenario(record, width, height, targetTick)`.
- `js/main.js` - changed: `runPreset` and replay queue state, `onReplayScenario()` hook, replay hook on the live rebuild and load paths, and event application in the frame loop.
- `js/app.js` - changed: wire `#replay-button` to `hooks.onReplayScenario()`.
- `index.html` - changed: add `#replay-button` with the existing button markup after `#reset-button`.
- `check.mjs` - changed: adapt the serialization fixture from `Cloth drape` to `Opening` and add the inline replay assertion block.
- `docs/scenarios.md` - created: user page describing presets, saving, import, export, replay and the readout.
- Adds: nothing.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not change `createBaseWorld`, `createWorld`, `createOpeningState`, `serializeWorld`, `deserializeWorld`, the D2 record shape or its validation, `PRESETS` entries and order, `SCENARIO_VERSION` or the `scenario:` slot format.
- Do not add any plan-a particle kind, constraint kind, `settings.kinds`, `settings.wind`, later plan-a settings key or merged opening-scene work. Those belong to the release merge-resolution pass recorded in D3r's done contract.
- Do not add a new event type or a type switch in replay. Apply every recorded event generically through `recordEvent` and `applyEvent`, so any event type added later replays without a change here.
- Do not add a persisted replay record, a second serialization record, a second storage key, or a second preset build path. `replayScenario` and `rebuild()` both build only through `createWorld(seed, width, height)` plus `preset.build(world)`.
- Do not add a second event-application loop: both `replayScenario` and the live frame loop must call `applyReplayEvents`. Do not apply an event at a tick other than its own, and do not apply an event stamped `targetTick` in `replayScenario`.
- Do not add a second paused-state path or pause control. Replay, Reset, preset selection and load keep using the existing `paused` variable and `controller.setPaused`; `js/app.js` stays a pure view adapter.
- Do not add a new CSS class, stylesheet rule or custom control component; the Replay button reuses the `#reset-button` markup and the existing `button` styling.
- Do not change `js/main.js`'s existing hooks' behavior, the `#scenario-message` error surface, or the D2 failure behavior of `applyScenario`.
- Keep `js/world.js`, `js/scenarios.js` and `js/events.js` DOM-free. Add no build step, dependency, external asset, absolute path or network call. All randomness stays in `js/rng.js` under the world seed and the simulation stays fixed-tick.
- Do not add validation, status fields, receipts, hashes or defensive re-checks around the internal replay record. Only an unknown preset name raises.
- Keep comments and `docs/scenarios.md` free of plan or phase names, history words and backstory. Do not leave the `js/events.js` header describing behavior that differs from the implementation; adjust the header only if a sentence stops being true.
- Do not edit `docs/requirements.md` unless one of its statements stops being true, and do not edit any other `docs/` page, `README.md` or `style.css`.

**Tests:**
- New/changed/deleted: no test function is added or deleted. `check.mjs` is one inline assertion script: adapt the serialization fixture `savedPreset` from `Cloth drape` to `Opening` and add the inline replay assertion recording `pin` and `unpin` events and comparing `replayScenario` output with the live run at the checked tick (item 56). Test budget respected (REPO-RULES §3a); report functions added/deleted as 0/0.
- Fast gate: `node check.mjs`, `node --check` once per file in `js/` and for `check.mjs`, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load gate, because `index.html` and `js/` modules changed. It is not triggered for any other seam (no server change, no agent-generation change). Steps: take the `toy-physics-serve` lock, start `python3 serve.py --port 8912` (port from `AGENT-INSTRUCTIONS/LOCAL/user-test.json`) from this worktree with its own PID captured and a log under `/tmp/opencode`, verify at desktop 1280x800 and phone 390x844 with zero console errors:
  - the page loads with `Opening` selected and the readout shows non-zero body, particle and constraint counts and an advancing tick;
  - choosing a preset updates the body and particle counts and tick, and **Reset** returns the selected preset to tick zero;
  - **Replay** on a preset run rebuilds the scene at tick zero and the run keeps advancing with no alert message; with **Pause** active it leaves the tick at zero and stopped until **Play**;
  - after saving and loading a slot (or importing a JSON scenario), **Replay** shows the alert text `Reset the scenario before replaying.` and leaves the scene running unchanged; **Reset** followed by **Replay** works again;
  - measure the `#replay-button` against the `#reset-button` reference element: matching computed font, padding, border, radius and colors, aligned in the same row with no overlap, overflow or wrapping at both widths; save and inspect screenshots at both widths;
  - stop only the server PID this session started, confirm the port no longer answers, and release the lock.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** not required.
- Not required - automated phase gates prove acceptance. The fast gate proves the headless replay equality and serialization fixture, and the browser load gate proves the control, readout and reference-element match objectively.

**Completion checklist (gate):**
- [ ] Gate level `standard` requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `replayScenario(record, width, height, targetTick)` builds only through `createWorld` plus `preset.build`, applies each recorded event at its tick through `applyReplayEvents` before that step, and throws on an unknown preset name.
- [ ] The `Replay` control is wired through `hooks.onReplayScenario()`; a run with no preset base after a load or import shows `Reset the scenario before replaying.` and changes nothing; live replay restarts from tick zero through the seed and preset, preserves the paused state and replays events at their ticks through the one helper.
- [ ] `check.mjs` serialization fixture builds `Opening` and the replay assertion records `pin` and `unpin` events and matches live positions at the checked tick; no test function added or deleted.
- [ ] Browser load gate passed at desktop 1280x800 and phone 390x844 with zero console errors, the readout showing per-scenario body and particle counts and elapsed ticks, the Replay flows verified, the `#replay-button` matching `#reset-button` measurements recorded, screenshots inspected, and the server PID and lock released.
- [ ] Fast phase gate passed and the revision-bound verification receipt exists with functions added/deleted stated.
- [ ] `docs/scenarios.md` created as a user page covering presets, saving, import, export, replay and the readout in the style guide, with no plan reference; no other doc page stale or changed outside this phase.
- [ ] No plan-a field, `createBaseWorld` defaults change, opening-scene change, serialization change or persisted replay record was added; merge-only work stays assigned to the release merge-resolution pass.
- [ ] Safety commit.
- [ ] On passing evidence: compress this file into `phases/done/D3-deterministic-replay-and-scenario-stats.md` as frozen contract only and flip the D3 row in `full-plan.md` to `done`.

**Exit:** `replayScenario` reproduces the live run's positions at the checked tick from the replay record `{ seed, preset, events }`, the `Replay` control replays a preset run from tick zero and reports that a Reset is needed after a load or import, the readout shows per-scenario counts and elapsed ticks, `docs/scenarios.md` documents presets, saving, import, export, replay and the readout, and the gates pass.
