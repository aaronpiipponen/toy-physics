## Phase D2 - Save, load, export and import

**Status:** active.
**Depends on:** D1 (seeded presets and exact reset) and D2r (shared app controls contract).
**Scope:** named `localStorage` save slots, JSON export to a download, and JSON import with a loud error on data with a bad shape or version. A saved scenario carries `version`, `seed`, `tick`, `nextId`, `settings`, `particles`, `constraints` with their endpoints and rest lengths, `bodies`, and the paused or playing state. It carries no `world.grab`, `world.recordedEvents`, `rng`, `width` or `height`. A load restores the scenario and the paused or playing state on the page without changing the selected preset. This phase adds the save, load, export and import controls to the `scenarios` group and the shared serialization seam in `js/world.js` and `js/scenarios.js`. Replay and the stats readout belong to D3.
**Gate level:** standard - adds durable browser-local storage, a file download and an untrusted JSON import path feeding the world, with no backend, credential, migration or network seam. Targeted headless checks, the fast gate and the browser load gate at desktop and phone widths bound the risk.
**Simplicity statement:** invalid imported or stored data raises a clear error in the scenario notice instead of being repaired or migrated, and only version 1 is accepted. A slot save overwrites a slot of the same name, slots are not listed or deleted, the export file is always `scenario.json`, and slot names are plain trimmed strings. A save omits `rng` state, canvas width and height, `grab` and `recordedEvents`; a load builds the world at the current canvas width and height with a fresh generator from the saved seed, null grab and no recorded events. No legacy format, version conversion, fallback data or second serialization path is added.

**Current state (verified):**
- `js/world.js` - `createWorld(seed, width, height)` (lines 28-45) builds `{ seed, rng, tick, width, height, nextId, grab: null, recordedEvents: [], settings: { gravityY: 900, damping: 0.99, constraintIterations: 3 }, particles, constraints, bodies }` and populates the opening scene through `createOpeningState(world)`. `js/world.js` imports `createRng` from `js/rng.js`, `makeClothPatch` and `solveClothConstraints` from `js/cloth.js`, and `makeFallingCircle`, `stepFallingBodies` and `wakeBody` from `js/bodies.js`. The exported constants at lines 6, 9, 12, 15 and 18 have imperative `Return ...` doc comments.
- `js/cloth.js` - `makeClothPatch` creates particles as `{ id, position: { x, y }, previous: { x, y }, pinned }` (line 11) and constraints as `{ a: particle, b: particle, rest }` (lines 21 and 26). `solveClothConstraints` reads `constraint.a`, `constraint.b` and `constraint.rest`.
- `js/bodies.js` - `makeFallingCircle(world, position, radius, density = 1, material = "default")` creates bodies as `{ id, kind: "circle", position: { x, y }, velocity: { x, y }, radius, density, material, sleeping: false }` (lines 9-18). `bodyOutline` reads `position`, `kind` and `radius`.
- `js/render.js` - `drawWorld` reads `particle.position`, `particle.pinned`, `constraint.a.position`, `constraint.b.position`, `body.position`, `body.material` and `bodyOutline(body)`.
- `js/scenarios.js` - header `// Seed preset builds for the world.`; exports `PRESETS`, an ordered list of `{ name, build }` entries. No serialization, storage, export or import exists.
- `js/app.js` - combined header from D2r, `mountApp(document, hooks)` reads `#counter-tick`, `#counter-bodies`, `#counter-particles`, `#counter-constraints`, `#pause-button`, `#reset-button` and `#preset-select`, wires Pause, Reset and preset `change` to `hooks.onTogglePause`, `hooks.onReset` and `hooks.onPresetChange`, and returns `{ update, setPaused }`. No scenario control listeners exist.
- `js/main.js` - holds `const canvas`, `const ctx`, `sizeCanvas()`, `presetSelect`, `buildPreset(name)`, `selectedPreset = presetSelect.value`, `world = buildPreset(selectedPreset)`, `let paused = false` and `const controls = mountApp(document, { onReset, onTogglePause, onPresetChange })`, and calls `controls.update(world)` in `frame()`. It has no scenario load, export or import path.
- `index.html` - the `section.panel-group[data-group="scenarios"]` holds the `Preset` label, `<select id="preset-select">` with the six preset options, and `<button id="reset-button" type="button">Reset</button>`. It has no slot, export, import or notice element.
- `style.css` - `button` carries `font: inherit; padding: 6px 14px; border: 1px solid #4a4c6b; border-radius: 6px; color: #ececf2; background: #2e3045; cursor: pointer;`, `button:focus-visible` carries `outline: 2px solid #a98ae0; outline-offset: 2px;`, and `input` and `select` have no rules. `.readout, .panel-group` is `display: contents`.
- `check.mjs` - one script with top-level assertions, an existing `snapshot(world)` helper (lines 9-14), imports `createWorld`, `stepWorld`, `SEED`, `recordEvent`, `applyEvent` and `PRESETS`, and ends with `console.log("ok")` at line 99.
- `docs/` contains only `docs/requirements.md`, which already states items 13 and 45 to 49. `docs/scenarios.md` does not exist and belongs to D3.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-d-D2+plan-c-C2.md` - combined hooks shape `{ onReset(), onTogglePause(paused), onPresetChange(name), onSave(name), onLoad(name), onExport(), onImport(file), ... }`, `mountApp` return `{ update, setPaused }`, and the D2 load behavior of replacing `world` without changing `selectedPreset`, clearing grab and recorded events, and calling `controls.setPaused`.
- `AGENT-INSTRUCTIONS/PLANS/plan-d/full-plan.md` - D2 scope and binding design rules: `serializeWorld` and `deserializeWorld` beside `createWorld` reading and writing `settings`, every plain field copied, constraint endpoints written as particle ids.
- `docs/requirements.md` - items 13 and 45 to 49 for the saved scenario contents, slots, export, import error and paused-state round trip.
- `js/world.js`, `js/cloth.js`, `js/bodies.js`, `js/render.js` - exact world, particle, constraint and body field shapes listed under Current state.
- `js/scenarios.js` - `PRESETS`, the module header and imports that the scenario document wrapper and slot helpers sit beside.
- `js/app.js` and `js/main.js` - D2r return shape, existing listeners and hooks, `paused` flag, `selectedPreset`, `world`, `controls` and `canvas.width`/`canvas.height`.
- `index.html` and `style.css` - existing panel group, control ids, label pattern and button styling values.
- `check.mjs` - existing assertion style and `snapshot(world)` helper.
- `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` - no accepted reference element exists; the starting buttons and fields are pending acceptance.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - fast and browser-load gates, port `8912` and the `toy-physics-serve` lock.

**Build plan:**
1. `js/world.js`, serialization seam beside `createWorld`:
   - Add a module-private `const SCENARIO_VERSION = 1;`.
   - Add `export function serializeWorld(world)` with an imperative doc comment. It returns a plain object with keys `version: SCENARIO_VERSION`, `seed: world.seed`, `tick: world.tick`, `nextId: world.nextId`, `settings: { ...world.settings }`, `particles`, `constraints` and `bodies`. Each particle is `{ ...particle, position: { ...particle.position }, previous: { ...particle.previous } }`. Each constraint is `{ ...constraint, a: constraint.a.id, b: constraint.b.id }`. Each body is `{ ...body, position: { ...body.position }, velocity: { ...body.velocity } }`. The result carries no `width`, `height`, `rng`, `grab` or `recordedEvents`.
   - Add `export function deserializeWorld(data, width, height)` with an imperative doc comment stating the version check, shape checks and thrown errors. Add `MATERIALS` to the `./bodies.js` import so material names are validated against the same table the renderer reads. Validation, in order:
     - `data` is a non-null object and not an array, else throw `new Error("not a scenario document")`.
     - `data.version === SCENARIO_VERSION`, else throw `new Error(\`unknown scenario version: \${data.version}\`)`.
     - `data.seed`, `data.tick` and `data.nextId` are finite numbers, else throw `new Error("invalid scenario: seed, tick and nextId must be numbers")`.
     - `data.settings` is a non-null object and not an array whose `gravityY`, `damping` and `constraintIterations` are finite numbers, else throw `new Error("invalid scenario: settings must carry numeric gravityY, damping and constraintIterations")`.
     - `data.particles`, `data.constraints` and `data.bodies` are arrays, else throw `new Error("invalid scenario: particles, constraints and bodies must be arrays")`.
     - Every particle is a non-null object with a number `id`, `position` and `previous` each a non-null object with finite numeric `x` and `y`, and a boolean `pinned`, else throw `new Error("invalid scenario: bad particle")`.
     - Every body is a non-null object with a number `id`, `position` and `velocity` each a non-null object with finite numeric `x` and `y`, a non-empty string `kind`, finite numeric `radius` and `density`, a string `material` that is an own key of `MATERIALS` (`Object.hasOwn(MATERIALS, body.material)`), and a boolean `sleeping`, else throw `new Error("invalid scenario: bad body")`.
     - Every constraint is a non-null object with numeric `a` and `b` that are ids of particles in `data.particles`, and finite numeric `rest`, else throw `new Error("invalid scenario: bad constraint")`.
   - `deserializeWorld` returns a fresh world with `seed: data.seed`, `rng: createRng(data.seed)`, `tick: data.tick`, `width`, `height` from its arguments, `nextId: data.nextId`, `grab: null`, `recordedEvents: []`, `settings: { ...data.settings }`, rebuilt particle and body copies with their nested vector objects copied, and constraints `{ ...constraint, a: particlesById.get(constraint.a), b: particlesById.get(constraint.b) }` using a map from particle id to rebuilt particle. It does not call `createOpeningState` and keeps any extra plain fields present on the stored particles, constraints and bodies.
   - Reword the five exported constant doc comments at lines 6, 9, 12, 15 and 18 from `Return ...` to noun phrases, keeping their stated units and meaning: `/** Fixed duration in seconds of one simulation tick. */`, `/** Number of substeps in one fixed tick. */`, `/** Fixed seed of the opening scene. */`, `/** Share of the remaining gap a grab closes in one substep, from 0 to 1. */`, `/** Rate in 1/s at which a grabbed body's target velocity closes its gap to the pointer. */`. This is the D2r carry-over. Leave the `createWorld` doc comment unchanged; its saved-scenario and load wording is accurate once this phase lands.
2. `js/scenarios.js`, scenario document and slot storage beside `PRESETS`:
   - Change the module header to `// Built-in seeded presets and named scenario storage and transfer.` Extend the `./world.js` import to `{ createOpeningState, serializeWorld, deserializeWorld }` alongside the existing `./cloth.js` and `./bodies.js` imports.
   - Add `export function serializeScenario(world, paused)` with an imperative doc comment. It returns `{ ...serializeWorld(world), paused }`. This is the one document shape for slots, export and import.
   - Add `export function deserializeScenario(data, width, height)` with an imperative doc comment. It calls `deserializeWorld(data, width, height)` first so the object, version and world shape checks run, then throws `new Error("invalid scenario: paused must be true or false")` when `typeof data.paused !== "boolean"`, and returns `{ world, paused: data.paused }`.
   - Add module-private `const SLOT_PREFIX = "toy-physics.scenario:";` and a small private name normalizer that trims the string and throws `new Error("enter a slot name")` when the trimmed name is empty. The normalizer returns the trimmed name.
   - Add `export function saveSlot(name, world, paused)` with an imperative doc comment. It normalizes the name and calls `localStorage.setItem(SLOT_PREFIX + slot, JSON.stringify(serializeScenario(world, paused)))`. It returns nothing. Storage errors propagate.
   - Add `export function loadSlot(name, width, height)` with an imperative doc comment. It normalizes the name, reads `localStorage.getItem(SLOT_PREFIX + slot)`, throws `new Error(\`no saved slot named \${slot}\`)` when the value is `null`, and returns `deserializeScenario(JSON.parse(stored), width, height)`. Parse and shape errors propagate. `localStorage` is touched only inside `saveSlot` and `loadSlot`, never at module top level, so `check.mjs` can import `js/scenarios.js` in Node.
3. `index.html`, `scenarios` group controls: after `<button id="reset-button" type="button">Reset</button>` inside `section.panel-group[data-group="scenarios"]`, add:
   ```html
       <label for="slot-name">Slot</label>
       <input id="slot-name" type="text" autocomplete="off">
       <button id="save-button" type="button">Save</button>
       <button id="load-button" type="button">Load</button>
       <button id="export-button" type="button">Export</button>
       <label for="import-file">Import</label>
       <input id="import-file" type="file" accept=".json,application/json">
       <p id="scenario-notice" class="scenario-notice" role="alert"></p>
   ```
   Keep every other element, label, option and group unchanged. The buttons reuse the existing `<button>` element (`#reset-button` is the reference element, pending acceptance). The slot input and import file input reuse the existing labelled field pattern of `#preset-select` (the reference field, pending acceptance). The notice is a new `role="alert"` status line that reserves one line of height.
4. `style.css`, field styling and notice line:
   - Group the existing button declarations with `input` and `select`: `button, input, select { font: inherit; padding: 6px 14px; border: 1px solid #4a4c6b; border-radius: 6px; color: #ececf2; background: #2e3045; }`, keep `button { cursor: pointer; }` for the pointer cursor, and extend the focus rule to `button:focus-visible, input:focus-visible, select:focus-visible { outline: 2px solid #a98ae0; outline-offset: 2px; }`. This converges `#preset-select` and the new fields on the existing control values. Add `.scenario-notice { margin: 0; min-height: 1.5em; }` so an error does not move the controls.
5. `js/app.js`, scenario control wiring:
   - Keep the combined header line 1 and the return `{ update, setPaused }`; do not change `update`, `setPaused`, Pause, Reset or preset listeners. Update the `mountApp` doc comment to `/** Mount the HUD and control panel, wire the controls to their hooks, and return the counter updater and paused-state setter. */`.
   - Read `slotName = #slot-name`, `saveButton = #save-button`, `loadButton = #load-button`, `exportButton = #export-button`, `importFile = #import-file` and `notice = #scenario-notice`.
   - Add one nested `async function runScenarioAction(action)`. It awaits `action()` inside a `try`, clears `notice.textContent = ""` when the action succeeds, and on a thrown error or rejected promise writes `notice.textContent = error.message`. It never uses `innerHTML`.
   - Wire `saveButton` click to `runScenarioAction(() => hooks.onSave(slotName.value))`, `loadButton` click to `runScenarioAction(() => hooks.onLoad(slotName.value))`, and `exportButton` click to `runScenarioAction(() => hooks.onExport())`.
   - Wire `importFile` `change` to read `const file = importFile.files[0]`, reset `importFile.value = ""` so the same file can be chosen again, and call `runScenarioAction(() => hooks.onImport(file))`. The hook returns a promise for app.js to await.
   - The hooks shape this branch invokes is `{ onReset(), onTogglePause(paused), onPresetChange(name), onSave(name), onLoad(name), onExport(), onImport(file) }`. Add no tool, camera, replay or stats hooks and no return property beyond `{ update, setPaused }`.
6. `js/main.js`, scenario handlers and paused-state restore:
   - Extend the `js/scenarios.js` import to `{ PRESETS, serializeScenario, deserializeScenario, saveSlot, loadSlot }`. Keep the world and render imports.
   - After `const controls = mountApp(document, { ... })`, add three helpers in this file:
     - `function applyScenario(scenario) { world = scenario.world; paused = scenario.paused; controls.setPaused(paused); }`. It replaces the world, sets the `frame()` paused flag and syncs the Pause button through `controls.setPaused`; `controls.setPaused` never calls `onTogglePause`. `selectedPreset` is untouched.
     - `function exportScenario()` building `const text = JSON.stringify(serializeScenario(world, paused), null, 2)`, `new Blob([text], { type: "application/json" })`, `URL.createObjectURL(blob)`, a temporary `<a>` with `href` set to the URL and `download = "scenario.json"`, appending it to `document.body`, calling `click()`, removing it and calling `URL.revokeObjectURL(url)`.
     - `async function importScenario(file)` reading `const text = await file.text()`, parsing with `JSON.parse(text)` and wrapping a parse failure in `new Error("import file is not valid JSON")`, then calling `applyScenario(deserializeScenario(data, canvas.width, canvas.height))`. The world uses the current canvas width and height, and `deserializeWorld` clears grab and recorded events.
   - Add the four hooks to the existing `mountApp` hooks object without changing the three D1 hooks: `onSave(name) { saveSlot(name, world, paused); }`, `onLoad(name) { applyScenario(loadSlot(name, canvas.width, canvas.height)); }`, `onExport() { exportScenario(); }`, `onImport(file) { return importScenario(file); }`. Return the import promise so app.js catches its rejection.
   - Leave `selectedPreset`, `buildPreset(name)`, Reset, preset `change`, Pause, `sizeCanvas`, the resize listener, `accumulator`, `frame()` and `queueFrame()` unchanged. Loading or importing does not change the preset select value, so Reset after a load rebuilds the selected preset.
7. `check.mjs`, appended assertion blocks before `console.log("ok")`, zero new functions:
   - Add an assertion block that builds the `opening` preset at `960x540`, steps it 120 ticks, records a `pin` event for an unpinned particle to fill `recordedEvents`, sets `world.grab`, and calls `serializeWorld`. Assert `version === 1`, no `grab`, `recordedEvents`, `width` or `height` keys, constraints non-empty with numeric `a` and `b` ids present in the saved particles and numeric `rest`.
   - Add an assertion block that JSON round-trips the saved document through `deserializeWorld(JSON.parse(JSON.stringify(saved)), 960, 540)`. Assert `tick`, `nextId`, `seed`, `settings`, particle and body positions and counts, and constraint `a.id`, `b.id` and `rest` match the source world, `grab` is `null`, and `recordedEvents` is empty. Then set the source world's `grab = null` so its step matches the loaded world, step both worlds 60 more ticks, and assert equal `snapshot` values. Then serialize the world with `serializeScenario(world, true)`, round-trip it through `deserializeScenario(JSON.parse(JSON.stringify(scenario)), 390, 844)`, and assert `version === 1`, `paused === true`, world width 390 and height 844, and matching `snapshot` positions.
   - Add bad-data assertions with inline `try`/`catch` blocks: `deserializeWorld` throws on `version: 2`, on a document missing `particles`, and on a constraint whose `a` is an unknown particle id; `deserializeScenario` throws on a non-boolean `paused`. Add no helper function, DOM fixture, fake storage or test framework.
8. Docs: none. The required behavior is already stated in `docs/requirements.md`, and `docs/scenarios.md` is created in D3 once replay and stats exist.

**Callers / wiring to update:**
- `js/app.js:25-36` (`mountApp` return and `update`/`setPaused`) - keep the D2r contract unchanged; add nested notice runner and new control listeners around it.
- `js/app.js:13-24` existing Pause, Reset and preset listeners - unchanged.
- `js/main.js:26-39` (`mountApp` hooks) - add `onSave`, `onLoad`, `onExport` and `onImport`; keep `onReset`, `onTogglePause` and `onPresetChange`.
- `js/main.js:23-25` (`selectedPreset`, `world`, `paused`) - `world` and `paused` are reassigned by `applyScenario`; `selectedPreset` is not.
- `js/main.js:50-67` (`frame`) - reads the same `paused` flag `applyScenario` sets; `controls.update(world)` stays.
- `js/main.js:41-45` resize listener and `sizeCanvas()` - unchanged; loads read `canvas.width` and `canvas.height`.
- No other caller of `mountApp`, `serializeWorld`, `deserializeWorld`, `serializeScenario`, `deserializeScenario`, `saveSlot` or `loadSlot` exists in the repository. `check.mjs` imports the pure serialization exports; `js/scenarios.js` must not touch `localStorage` at import time.

**Config / schema / migrations:**
- No configuration key, migration or generated file. One browser-local store: `localStorage` items with key prefix `toy-physics.scenario:` and a trimmed user-chosen slot name suffix, each holding the JSON text of the scenario document.
- Saved scenario document shape, version 1: `{ version, seed, tick, nextId, settings, particles, constraints, bodies, paused }`. Field consumers and owner: `js/scenarios.js` owns the document and slots; `js/world.js` owns the world snapshot and validation. `version` gates compatibility, `seed` rebuilds the generator, `tick` restores elapsed ticks, `nextId` allocates future ids, `settings` feeds the step loop, `particles`/`constraints`/`bodies` rebuild the rendered and stepped world, and `paused` restores the frame loop and Pause button.
- Retained records and their named consumer/owner: the saved scenario document in `localStorage`, consumed by `loadSlot` and `deserializeScenario` only; no telemetry, receipt or duplicate record is added.

**Touched files:**
<!-- touched-files:start -->
- `js/world.js` - changed: `SCENARIO_VERSION`, `serializeWorld`, `deserializeWorld` with version and full field shape validation for particles, bodies, constraints and settings, and constraint endpoints as particle ids; exported constant doc comments reworded.
- `js/scenarios.js` - changed: module header, `serializeScenario`, `deserializeScenario`, `saveSlot`, `loadSlot` over the one document shape and `toy-physics.scenario:` keys.
- `js/app.js` - changed: `mountApp` doc comment, scenario control reads and listeners, notice runner writing `textContent`, hooks calls.
- `js/main.js` - changed: scenario imports and hooks, `applyScenario` setting `paused` and calling `controls.setPaused`, export download and import file read.
- `index.html` - changed: Slot label and input, Save, Load and Export buttons, Import label and file input, `#scenario-notice` alert line in the scenarios group.
- `style.css` - changed: shared field styling for `input` and `select` and focus outline, reserved line for `.scenario-notice`.
- `check.mjs` - changed: appended serialization, paused round-trip and bad-data assertion blocks; zero new test functions.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- One document shape and one storage path: `serializeWorld` owns the world snapshot, `serializeScenario` adds `paused`, `saveSlot`/`loadSlot` own `localStorage`, and export/import use the same document. Do not add a second serializer, a second slot store, a slot list, slot deletion or a version conversion.
- The saved document never contains `grab`, `recordedEvents`, `rng`, `width` or `height`. `deserializeWorld` always returns `grab: null`, `recordedEvents: []`, a fresh generator from `seed`, and the width and height passed by the caller.
- Reject bad data loudly in `deserializeWorld`/`deserializeScenario`: no defaulting, coercion, repair or fallback world. Import and load failures surface `error.message` through `#scenario-notice` with `textContent`, never `innerHTML`.
- A load or import replaces `world` and restores `paused` through both the `js/main.js` flag and `controls.setPaused(paused)`. It never changes `selectedPreset`, so Reset after a load rebuilds the selected preset. `setPaused` never calls `hooks.onTogglePause`; `onTogglePause` fires only on Pause clicks.
- Shared files `js/app.js` and `index.html`: keep the combined header, D1 preset selection and Reset, D2r `{ update, setPaused }` return shape, and the existing `tools`, `toggles` and `camera` groups. Add only plan-d's `scenarios` controls and the hooks present on this branch. Do not touch `js/render.js`, `js/cloth.js`, `js/bodies.js`, `js/events.js`, `js/rng.js`, `serve.py` or `docs/`.
- `js/scenarios.js` must import and run in Node for `check.mjs`: no `localStorage`, `document` or other DOM access at module top level. `localStorage` is read and written only inside `saveSlot` and `loadSlot`.
- No build step, backend, dependency, external asset or absolute path; every page asset path stays relative.
- Determinism invariant: all randomness comes from `createRng`; no `Math.random`, time value or device value enters serialized state or a loaded world.
- No new test functions (REPO-RULES §3a) and no DOM or fake-storage tests; append assertions to `check.mjs` only, reusing its `snapshot` helper.
- Permanent comments name no plan or phase and follow the documentation style guide, including the reworded `js/world.js` constant comments and the new module header in `js/scenarios.js`.

**Tests:**
- New/changed/deleted: `check.mjs` only, appended assertion blocks covering the saved-document shape and constraint ids, JSON round trip of positions, settings, constraints and paused state with `grab`/`recordedEvents` cleared, continued stepping equality, and thrown errors for bad version, missing arrays, unknown constraint endpoint and non-boolean paused. Zero new test functions; `snapshot` is reused.
- Fast gate: `node check.mjs`, `node --check js/app.js`, `node --check js/main.js`, `node --check js/world.js`, `node --check js/scenarios.js`, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, required because `index.html`, the stylesheet, `js/app.js`, `js/main.js`, `js/world.js` and `js/scenarios.js` change. Serve the root on port `8912` under the `toy-physics-serve` lock and stop only the PID started for this run.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`; run the fast gate commands above.
- Take the `toy-physics-serve` lock, start `python3 serve.py --port 8912` from the plan-d worktree, and hold the lock until the PID that command started is stopped.
- Desktop (`1280x800`), open `http://127.0.0.1:8912/` with zero console errors:
  - Type `alpha` in Slot. Click Pause so the button reads `Play` with `aria-pressed="true"` and the tick counter stays frozen, then click Save to save slot `alpha` paused. Click Play so the tick advances, change the preset select to `cloth drape`, click Save with Slot set to `beta` to save a playing scenario, then click Pause so the button reads `Play` and the tick freezes.
  - Click Load with Slot set to `beta`. Confirm the `cloth drape` world, tick and playing state return: the button reads `Pause` with `aria-pressed="false"` and the tick advances from the saved tick. Click Load with Slot set to `alpha`. Confirm the opening world and the paused state return: the button reads `Play` with `aria-pressed="true"` and the tick stays frozen. Confirm the preset select still shows `cloth drape`, click Play so the tick advances, click Reset, and confirm Reset rebuilds the selected `cloth drape` preset.
  - Click Export and confirm the browser downloads `scenario.json`; read the downloaded file and confirm it has `version: 1`, `paused`, `settings`, `particles`, `constraints` with numeric endpoint ids and `rest`, and no `grab` or `recordedEvents`. Click Pause, then import that same file through the Import file input and confirm the scenario and playing state return with the tick advancing.
  - Import a file with `version: 2` and confirm `#scenario-notice` shows a visible error naming the unknown version and the page keeps the current scene. Import malformed JSON and confirm the notice shows a visible error. Import a copy with a body's `material` removed and confirm the notice shows a visible body error instead of a later frame error.
  - Type a name with no slot and click Load, and click Save with an empty Slot field, and confirm each shows a visible error in the notice.
  - Compare computed styles of `#save-button` against `#reset-button` and of `#slot-name` and `#import-file` against the shared field values (font, padding, border, radius, colors, focus outline), record alignment and any mismatch, and confirm no overlap or clipping at this width. Take a screenshot and state what it shows.
- Phone (`390x844`), open the page with zero console errors, confirm counters advance, the scenario controls are operable without horizontal scroll, wrapping, overlap or clipping, and the notice line does not move the controls when it appears. Save, load and Export work; take a screenshot and state what it shows.
- Re-read `js/world.js`, `js/scenarios.js`, `js/app.js`, `js/main.js`, `index.html` and `style.css` and confirm the serialization, storage, hooks, notice, paused restore and untouched preset behavior match this phase.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `serializeWorld(world)` returns version 1 plus `seed`, `tick`, `nextId`, `settings`, `particles`, `constraints` with id endpoints and rest lengths, and `bodies`, with no `grab`, `recordedEvents`, `rng`, `width` or `height`.
- [ ] `deserializeWorld(data, width, height)` validates version and the particle, body, constraint and settings field shapes loudly, returns a fresh world at the given size with `grab: null`, `recordedEvents: []`, a generator from the saved seed and the saved settings, and resolves constraint endpoints to rebuilt particle objects.
- [ ] `serializeScenario` and `deserializeScenario` carry and validate the boolean `paused` state; `saveSlot` and `loadSlot` store and read trimmed named slots under `toy-physics.scenario:` using the same document, and touch `localStorage` only inside those two functions.
- [ ] `js/main.js` wires the four hooks, restores paused through `paused` and `controls.setPaused`, exports `scenario.json`, imports a chosen file asynchronously, and leaves `selectedPreset`, Reset, preset change, Pause and the frame loop otherwise unchanged.
- [ ] `js/app.js` writes errors and clears them in `#scenario-notice` using `textContent` and keeps the combined header and `{ update, setPaused }` return.
- [ ] `index.html` adds only the scenario controls and notice to the `scenarios` group; `style.css` applies the shared field and focus values and reserves the notice line; no tool, camera, replay or stats control is added.
- [ ] `check.mjs` assertions pass with zero new test functions; receipt reports zero functions added and deleted.
- [ ] `docs/` and `README.md` are unchanged; `docs/scenarios.md` is left to D3.
- [ ] Fast phase gate and the browser-load conditional gate pass, with desktop and phone screenshots, computed-style comparison, zero console errors and the server stopped by its own PID under the lock.
- [ ] Test budget respected (REPO-RULES §3a); no crammed or duplicate assertions.
- [ ] Safety commit on branch `plan-d` and a revision-bound verification receipt exist.
- [ ] On passing evidence: compress this file into `phases/done/D2-save-load-export-and-import.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next planned phase D3 and detail it from current code for deterministic replay and scenario stats.

**Exit:** named slots store and reload scenarios with their paused or playing state, Export downloads a JSON scenario and Import loads a file or reports a visible error for bad shape or version, loaded worlds use the current canvas size with cleared grab and recorded events, and Reset after a load rebuilds the selected preset while the rest of the playground behaves as before.
