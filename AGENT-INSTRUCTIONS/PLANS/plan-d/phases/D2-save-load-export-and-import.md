## Phase D2 - Save, load, export and import

**Status:** active.
**Depends on:** D1 (`phases/done/D1-seeded-presets-and-exact-reset.md`): `PRESETS` with its six `{ name, build }` entries, `mountApp(document, hooks)` with `onReset`, `onSelectPreset` and `onTogglePause`, `selectedPreset` and `buildPresetWorld()` in `js/main.js`, and the `scenarios` panel group in `index.html`.
**Scope:** add the versioned scenario format beside `createWorld` in `js/world.js` (`serializeWorld(world)`, `deserializeWorld(data)`) and a paused-aware scenario envelope plus named `localStorage` slot helpers in `js/scenarios.js`; add Save, Load, Export and Import controls and a visible error line to the `scenarios` group in `index.html` and wire them in `js/app.js` and `js/main.js`; restore the saved paused or playing state on the page; extend `check.mjs`. Loading or importing leaves the selected preset unchanged, so Reset rebuilds that preset (`docs/requirements.md` items 13, 45 to 49, 54).
**Gate level:** standard - user-visible persistence and file round trip with a validated JSON format; no config, security or authoritative-store seam beyond the user's own browser `localStorage`. Targeted headless round-trip checks plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** the format is version 1 only; any other version or a bad shape throws a clear error and nothing else migrates or guesses. `deserializeWorld` checks the top-level shape, array entries and constraint endpoint ids, not every numeric field of every particle or body; a malformed deep field fails loudly when rendered or stepped. No retention of `world.grab` or `world.recordedEvents` in a saved scenario, no autosave, no slot deletion, no replay (that is D3) and no second serialization path. `js/app.js` shows the thrown error text in one visible `role="alert"` paragraph instead of swallowing it or using console output.

**Current state (verified):**
- `js/world.js` - `createWorld(seed, width, height)` builds `{ seed, rng, tick: 0, width, height, nextId: 0, grab: null, recordedEvents: [], settings: { gravityY: 900, damping: 0.99, constraintIterations: 3 }, particles: [], constraints: [], bodies: [] }` and calls `createOpeningState(world)`. `constraint` entries are `{ a, b, rest }` holding particle objects; particles are `{ id, position, previous, pinned }`; bodies from `makeFallingCircle` are `{ id, kind, position, velocity, radius, density, material, sleeping }`. There is no serialize or deserialize function yet.
- `js/scenarios.js` - exports `PRESETS` (six entries; `Opening` first, then `Cloth drape`, `Rope drop`, `Ball rain`, `Stack corner`, `Stress`); each `build(world)` clears `particles`, `constraints` and `bodies` and fills the scene from `world.rng`. The file is DOM-free and imported by `check.mjs` in Node.
- `js/app.js` - `mountApp(document, hooks)` reads `#counter-tick`, `#counter-bodies`, `#counter-particles`, `#counter-constraints`, `#pause-button`, `#reset-button` and `#preset-select`; fills preset options from `PRESETS` and selects `PRESETS[0].name`; wires Pause through a local `paused` flag that sets `pauseButton.textContent` to `"Play"` or `"Pause"` and `aria-pressed` to `String(paused)` before calling `hooks.onTogglePause(paused)`; wires Reset to `hooks.onReset()`; returns `update(world)`.
- `js/main.js` - module-level `selectedPreset = PRESETS[0].name`, `paused = false`, `world = buildPresetWorld()`; `mountApp` hooks `onReset()` (calls `sizeCanvas()` then rebuilds the selected preset), `onSelectPreset(name)` and `onTogglePause(nextPaused)`; `findPreset(name)` throws on an unknown name; `sizeCanvas()` sets `canvas.width` and `canvas.height` from the canvas box.
- `index.html` - the `scenarios` group holds `<label for="preset-select">Preset</label>`, `<select id="preset-select"></select>` and `<button id="reset-button" type="button">Reset</button>`.
- `style.css` - the shared control rule selects `button, select` (font, `padding: 6px 14px`, border, radius, colors, cursor) and `button:focus-visible, select:focus-visible` draws the focus outline.
- `check.mjs` - one script with `snapshot(world)` (particle and body positions), `buildPreset(name)`, the opening determinism checks, the preset build and 30-tick checks, the 2,000-body `Stress` check and the 600-tick reset check, ending with `console.log("ok")`.

**Read first (do not invent):**
- `docs/requirements.md` items 13, 45, 46, 47, 48, 49, 54.
- `js/world.js` - `createWorld(seed, width, height)`, `createOpeningState(world)`, `stepWorld(world)` and the world, particle, constraint and body fields listed above.
- `js/scenarios.js` - `PRESETS` and its DOM-free import contract.
- `js/app.js`, `js/main.js`, `index.html`, `style.css` - the existing hooks, DOM ids and shared control rule.
- `check.mjs` - `snapshot`, `buildPreset` and the script's assertion style.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md`.

**Build plan:**
1. `js/world.js` - add `export const SCENARIO_VERSION = 1` and the two functions beside `createWorld`. Import `createRng` is already present.
   - `export function serializeWorld(world)` returns a JSON-safe plain object with exactly these keys: `version: SCENARIO_VERSION`, `seed`, `tick`, `nextId`, `width`, `height`, `settings`, `particles`, `constraints`, `bodies`. `settings`, every particle and every body are `structuredClone`d so later world mutation cannot change the returned object. Each constraint is `{ ...structuredClone(constraint), a: constraint.a.id, b: constraint.b.id }`, keeping any other plain constraint field, so endpoints are particle ids and the rest length and future fields save without a field list. `grab` and `recordedEvents` are never written.
   - `export function deserializeWorld(data)` returns a fresh world object `{ seed, rng: createRng(seed), tick, width, height, nextId, grab: null, recordedEvents: [], settings, particles, constraints, bodies }` and never calls `createOpeningState` or `createWorld`. Validation, in order: `data` must be a non-null, non-array object else throw `Error("bad scenario shape: expected an object")`; `data.version` must equal `SCENARIO_VERSION` else throw `Error(\`unsupported scenario version: ${data.version}\`)`; `seed`, `tick`, `nextId`, `width` and `height` must be finite numbers, `settings` a non-null non-array object, and `particles`, `constraints` and `bodies` arrays, else throw an `Error` naming the field; every particle and body must be a non-null non-array object with a number `id`; every constraint must be a non-null non-array object whose numeric `a` and `b` resolve to a particle `id` in the restored `particles`, else throw `Error(\`no particle with id ${id}\`)`. Clone `settings`, particles and bodies with `structuredClone`; build each constraint from its other fields with `a` and `b` set to the restored particle objects. Particle and body `id` values and `nextId` are copied unchanged.
2. `js/scenarios.js` - import `serializeWorld` and `deserializeWorld` from `./world.js`. Keep the file DOM-free. Add:
   - `export function serializeScenario(world, paused)` returning `{ ...serializeWorld(world), paused }`.
   - `export function deserializeScenario(data)` calling `deserializeWorld(data)` first (so its errors propagate), then requiring `typeof data.paused === "boolean"` else throwing `Error("bad scenario shape: paused must be a boolean")`; returns `{ world, paused: data.paused }`.
   - Module-private `const SLOT_STORAGE_KEY = "physics-playground.slots"` and `readSlots(storage)`: `storage.getItem(SLOT_STORAGE_KEY)`, returning `{}` when the value is `null`, otherwise `JSON.parse` of it and throwing `Error("saved slots are corrupt")` when the parsed value is not a non-null non-array object.
   - `export function listSlotNames(storage)` returning `Object.keys(readSlots(storage)).sort()`.
   - `export function saveSlot(storage, name, scenario)` trimming `name`, throwing `Error("slot name is required")` when the trimmed name is empty, storing `slots[trimmed] = scenario` by `storage.setItem(SLOT_STORAGE_KEY, JSON.stringify(slots))`, and returning the trimmed name.
   - `export function loadSlot(storage, name)` reading the slots and throwing `Error(\`no saved slot named ${name}\`)` when `name` is not an own key of the saved object; returns the stored scenario value unchanged.
3. `index.html` - inside `<section class="panel-group" data-group="scenarios" aria-label="Scenarios">`, after the Reset button add: `<label for="slot-name">Slot name</label><input id="slot-name" type="text">`, `<button id="save-button" type="button">Save</button>`, `<label for="slot-select">Slot</label><select id="slot-select"></select>`, `<button id="load-button" type="button">Load</button>`, `<button id="export-button" type="button">Export</button>`, `<input id="import-file" type="file" accept=".json,application/json" hidden>`, `<button id="import-button" type="button">Import</button>`, and `<p id="scenario-error" role="alert"></p>` (one element per line in the existing indentation).
4. `style.css` - add `input` to the shared control selector (`button, select, input`) and to the focus selector (`button:focus-visible, select:focus-visible, input:focus-visible`) so the single visible text input matches the panel buttons; the hidden file input is hidden by its `hidden` attribute. No other style change.
5. `js/app.js` - extend `mountApp(document, hooks)` (same signature and return value `update(world)`); import `listSlotNames, saveSlot, loadSlot` from `./scenarios.js` and keep the `PRESETS` import. Read the new elements by the ids above and `const storage = window.localStorage`. Replace the inline Pause handler with one `setPaused(nextPaused)` function that sets the local `paused`, sets `pauseButton.textContent = paused ? "Play" : "Pause"`, sets `aria-pressed` to `String(paused)` and calls `hooks.onTogglePause(paused)`; the Pause click calls `setPaused(!paused)`.
   - Error line: `errorText.textContent = error.message` on failure, `""` after every successful Save, Load, Export or Import.
   - `refreshSlotSelect(preferred)` fills `#slot-select` from `listSlotNames(storage)` with one `option` per name (`value` and `textContent` are the name), keeping `preferred` selected when listed, else the first name, else leaving the select empty; call it with no argument at mount and with the saved name after Save.
   - Save click: `const saved = saveSlot(storage, slotNameInput.value, hooks.captureScenario()); slotNameInput.value = saved; refreshSlotSelect(saved); errorText.textContent = ""` inside a `try` whose `catch (error)` sets `errorText.textContent = error.message`.
   - Load click: `const nextPaused = hooks.applyScenario(loadSlot(storage, slotSelect.value)); setPaused(nextPaused); errorText.textContent = ""` inside the same `try`/`catch` error-line pattern.
   - Export click: call `downloadScenario(hooks.captureScenario())` and clear the error line. `downloadScenario(scenario)` creates `new Blob([JSON.stringify(scenario, null, 2)], { type: "application/json" })`, an object URL, an anchor with that `href` and `download="scenario.json"`, clicks it, removes it and revokes the URL.
   - Import button click calls `importFile.click()`. On `importFile` `change`, an async handler takes `importFile.files[0]` (return when absent), awaits `file.text()`, parses it with `JSON.parse` (converting a parse failure to `new Error("import file is not valid JSON")`), calls `const nextPaused = hooks.applyScenario(data)`, then `setPaused(nextPaused)`, and clears the error line; `catch (error)` sets `errorText.textContent = error.message`; the handler clears `importFile.value = ""` at the end so the same file can be chosen again.
6. `js/main.js` - import `serializeScenario, deserializeScenario` from `./scenarios.js` and add two hooks to the existing `mountApp(document, hooks)` object:
   - `captureScenario()` returns `serializeScenario(world, paused)`.
   - `applyScenario(data)` runs `const loaded = deserializeScenario(data)` (which throws before anything changes on invalid data), sets `world = loaded.world` and returns `loaded.paused`. It leaves `selectedPreset` and the `paused` module flag for app's `setPaused`/`onTogglePause` path, and does not call `sizeCanvas`; the restored world keeps the saved `width` and `height`.
7. `check.mjs` - update the header comment to cover the scenario round trip and append assertions in the existing script style (no new test functions, no framework):
   - Round trip of a stepped world: build `Cloth drape`, step 40 ticks, `serializeWorld`, pass through `JSON.parse(JSON.stringify(...))`, `deserializeWorld`, and assert the serialized object has no `grab` or `recordedEvents` key; `JSON.stringify(serializeWorld(restored))` equals `JSON.stringify(serialized)`; `restored.grab === null` and `restored.recordedEvents.length === 0`; every constraint's `a` and `b` is an object present in `restored.particles`; stepping the original and the restored copy 40 more ticks gives identical `snapshot` positions.
   - Scenario envelope and validation: `serializeScenario(world, true)` round-tripped through JSON gives `deserializeScenario` `{ world, paused: true }` with matching serialization; `deserializeScenario` throws on `{ ...data, version: 99 }`, on an object missing `particles`, on `paused: "yes"`, and `deserializeWorld` throws on a constraint whose `a` is not a particle id.
   - Slots: pass one small in-memory storage object exposing `getItem(key)` and `setItem(key, value)` backed by a `Map`; `saveSlot(storage, "  first  ", saved)` returns `"first"`, `listSlotNames` returns the sorted names, `loadSlot(storage, "first")` returns the saved scenario, `loadSlot` on a missing name throws and `saveSlot` with a blank name throws.
8. Docs: no `docs/` page changes in this phase; `docs/scenarios.md` is created in D3 and covers presets, saving, import and export as built. Keep code comments and headers to the style guide (current behavior only, no plan or phase names).

**Callers / wiring to update:**
- `js/main.js:33` `mountApp(document, { ... })` - add `captureScenario` and `applyScenario` hooks; existing `onReset`, `onSelectPreset`, `onTogglePause` stay.
- `js/app.js:7` `mountApp(document, hooks)` - the only caller is `js/main.js`; all new hook calls are `hooks.captureScenario()` and `hooks.applyScenario(data)`.
- `js/scenarios.js` importers: `js/app.js`, `js/main.js`, `check.mjs` (`PRESETS` already imported by all three).
- `index.html` and `style.css` - the new control ids and the `input` selector extension.
- `js/app.js` and `index.html` are shared with the interaction plan; this serial plan phase edits them directly.

**Config / schema / migrations:**
- Saved scenario JSON, format version 1 (`SCENARIO_VERSION = 1`): `{ version, seed, tick, nextId, width, height, settings, particles, constraints, bodies, paused }`. Constraint endpoints are particle ids in `a` and `b`; every other plain field of each particle, constraint and body is copied. No `grab` or `recordedEvents` key is present.
- `localStorage` key `physics-playground.slots` holds a JSON object mapping each trimmed slot name to its saved scenario object. This is the user's authoritative saved slot data, consumed by Load; no other store or record is added. The error paragraph is transient page state, not retained.
- No migration: version 1 is the only accepted version and any other version throws.

**Touched files:**
<!-- touched-files:start -->
- `js/world.js` - changed: `SCENARIO_VERSION`, `serializeWorld(world)` and `deserializeWorld(data)` beside `createWorld`.
- `js/scenarios.js` - changed: `serializeScenario(world, paused)`, `deserializeScenario(data)`, `listSlotNames(storage)`, `saveSlot(storage, name, scenario)` and `loadSlot(storage, name)`.
- `js/app.js` - changed: Save, Load, Export and Import wiring, slot select refresh, error line and the shared `setPaused`.
- `js/main.js` - changed: `captureScenario` and `applyScenario` hooks.
- `index.html` - changed: slot name input, Save, slot select, Load, Export, hidden file input, Import and error paragraph in the `scenarios` group.
- `style.css` - changed: `input` added to the shared control and focus rules.
- `check.mjs` - changed: serialization round trip, validation errors and slot helper assertions.
- Adds: `localStorage` key `physics-playground.slots`; scenario format version 1; nothing else.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- A saved scenario never includes `world.grab` or `world.recordedEvents`; `deserializeWorld` starts the restored world with `grab: null` and `recordedEvents: []`.
- Serialization copies every plain field of particles, constraints and bodies rather than a fixed field list; only constraint endpoints become particle ids.
- Loading or importing never changes `selectedPreset`; Reset after a load rebuilds the selected preset at the current canvas size.
- Invalid slot data or import data throws a clear error that reaches the visible `#scenario-error` line; the world and paused state stay unchanged on failure. No empty `catch`, no `try/except: pass`, no console-only error reporting, no fallback or guessed default.
- `localStorage` access stays in `js/app.js` and `check.mjs` storage argument; `js/world.js` and `js/scenarios.js` stay DOM-free so `node check.mjs` imports them.
- Every body still comes from `makeFallingCircle`; presets keep building from `world.rng` only.
- No build step, backend, dependency, external asset or absolute path.
- Permanent comments never name a plan or a phase.

**Tests:**
- New/changed/deleted: `check.mjs` - extended script (0 new test functions): scenario round trip, serialization field coverage and restored stepping equality, bad version and bad shape errors, slot save/list/load and slot errors. Within REPO-RULES §3a (at most 3 new test functions; this phase adds none as test functions and extends the existing script).
- Fast gate: `node check.mjs` prints `ok`; `node --check` once per file in `js/`; `python3 -m py_compile serve.py`; `git diff --check`.
- Conditional gates: browser load gate, because `index.html`, `js/app.js`, `js/main.js`, `js/scenarios.js` and `style.css` change and the panel gains controls; it runs once under the `toy-physics-serve` lock on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` (8911) with its own server PID captured, a Python Playwright or repository browser run against `python3 serve.py --port 8911` per `AGENT-INSTRUCTIONS/LOCAL/gates.md`, and stops only the server it started.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Serve the worktree root on port 8911 under the `toy-physics-serve` lock and open it in a browser at 1280x800:
  1. Select `Cloth drape`, let the tick advance, click Pause, type `test slot` in Slot name and click Save; the error line stays empty and Slot lists `test slot`.
  2. Click Pause again to resume, watch ticks advance, then select `test slot` in Slot and click Load; the tick and counters return to the saved paused state, the Pause button shows `Play` with `aria-pressed="true"`, ticks stay still, and the Preset select still shows `Cloth drape`. Click Reset and confirm it rebuilds `Cloth drape` at tick zero.
  3. Click Export and confirm a JSON download named `scenario.json` whose content carries `version: 1`, `paused` and no `grab` or `recordedEvents` key. Change the scene (pick another preset or let it run), then click Import and choose that file; the saved tick, counters and paused state return.
  4. Import a JSON file with `version: 99` or a non-object value; the `#scenario-error` line shows a non-empty error naming the problem while the scene counters do not change and no uncaught page error occurs.
- Repeat the load at 390x844: controls are visible without horizontal scroll or overlap, and the page load and the whole run produce zero console errors. Capture and review desktop and phone screenshots and record the computed input/select/button style values beside the existing panel buttons.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] A saved scenario carries `version`, seed, tick, `nextId`, width, height, settings, particles, constraints with particle-id endpoints, bodies and `paused`, and never `grab` or `recordedEvents`.
- [ ] Named slots save, list and load through `localStorage`; export downloads version 1 JSON; import of a bad shape, bad version or malformed JSON shows the error line, leaves the scene unchanged and does not hide the failure.
- [ ] A load restores the paused or playing state on the Pause button and the frame loop, and leaves the selected preset unchanged.
- [ ] Named checks pass and the browser load gate passes at desktop and phone widths with zero console errors.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports functions added/deleted (0 new test functions expected).
- [ ] Fast phase gate and the browser load gate pass; no slow gate applies.
- [ ] Permanent docs: no `docs/` page is changed in this phase; `docs/scenarios.md` is created in D3, and no changed comment names a plan or phase.
- [ ] Safety commit on branch `plan-d`.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence.
- [ ] On passing evidence: compress this file into `phases/done/D2-save-load-export-and-import.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** named `localStorage` slots and JSON export and import round trip a scenario with its paused or playing state, loading restores that state on the page, and Reset after a load rebuilds the selected preset.
