## Phase D2 - Save, load, export and import

**Status:** active.
**Depends on:** D1 (`phases/done/D1-seeded-presets-and-exact-reset.md`).
**Scope:** add `serializeWorld(world)` and `deserializeWorld(data)` beside `createWorld` in `js/world.js`, with `SCENARIO_VERSION`; add named-slot save and load on `localStorage`, JSON export to a download, and JSON import with a loud error on bad shape or version, in `js/scenarios.js` and the `scenarios` panel group; a load or import restores the paused or playing state and leaves the selected preset unchanged; extend `check.mjs` with a serialize round trip and slot round trip.
**Gate level:** standard - user-visible persistence of plain values, no new dependency or network seam; targeted headless round trips plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase handles saving the current world and loading it back. It does not handle replay records, recorded events or scenario stats; those belong to D3. It adds no storage framework, no migration path and no second serialization path. Data with a bad shape or version raises a clear error and changes nothing.

**Current state (verified):**
- `js/world.js` - `createWorld(seed, width, height)` at line 16 builds `{ seed, rng: createRng(seed), tick: 0, width, height, settings: { gravityY: 900, damping: 0.99, constraintIterations: 3 }, particles: [], constraints: [], bodies: [] }`, then calls `createOpeningState(world)`. There is no `nextId`, `grab` or `recordedEvents` field in this tree, and no `js/events.js`.
- `js/cloth.js` - `makeClothPatch` at line 11 creates particles shaped `{ position: { x, y }, previous: { x, y }, pinned }`; constraints at lines 21 and 26 are `{ a, b, rest }` with `a` and `b` holding particle object references, not ids.
- `js/bodies.js` - `makeFallingCircle` at line 4 creates bodies shaped `{ kind: "circle", position: { x, y }, velocity: { x, y }, radius }`.
- `js/rng.js` - `createRng(seed)` at line 2 returns a closure whose state advances on each `next()` call. Stepping a world (`stepWorld`, `js/world.js` line 90) consumes no randomness, so a loaded world steps identically without carrying rng state.
- `js/main.js` - `selectedPreset` defaults to `PRESETS[0]`; `buildSelectedPreset()` at line 19 runs `sizeCanvas()`, `createWorld(SEED, canvas.width, canvas.height)` and the selected build. `paused` at line 27 mirrors the app flag through `hooks.onTogglePause`. `const update = mountApp(document, hooks)` at line 28 is called every frame as `update(world)`.
- `js/app.js` - `mountApp(document, hooks)` at line 4 owns the `paused` flag behind the Pause button, wires Pause, Reset and the preset select, and returns the counter `update(world)` function. No slot for reporting a status or error text exists yet.
- `index.html` - the `scenarios` panel group (line 16) holds the preset label and select and the Reset button. No save controls exist. `js/scenarios.js` exports `PRESETS` only.
- No file in `js/` mentions `localStorage`, serialization, downloads or file reading. `check.mjs` holds the D1 preset determinism, Stress count and exact reset assertions in plain top-level code.

**Read first (do not invent):**
- `docs/requirements.md` items 13, 45, 46, 47, 48, 49 and 54.
- `js/world.js`, `js/cloth.js`, `js/bodies.js`, `js/rng.js`, `js/scenarios.js`, `js/app.js`, `js/main.js`, `index.html`, `style.css` and `check.mjs` - the shapes above.
- `phases/done/D1-seeded-presets-and-exact-reset.md` - the frozen preset and reset contract, including its two carry-over findings this phase fixes.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**

1. `js/world.js` - add the serialization seam beside `createWorld`:
   - `export const SCENARIO_VERSION = 1;`
   - `serializeWorld(world)` returns a plain deep-copied object `{ version: SCENARIO_VERSION, seed, tick, width, height, settings, particles, constraints, bodies }`. `settings` is a shallow copy. Each particle copies `position`, `previous` and `pinned`. Each body copies `kind`, `position`, `velocity` and `radius`. Each constraint writes `{ a, b, rest }` where `a` and `b` are the indices of the endpoint particles in `world.particles` (`world.particles.indexOf(constraint.a)`); an index of -1 throws `Error("constraint endpoint is not a world particle")`. The copy shares no object with the live world, so later mutation of either side never affects the other.
   - `deserializeWorld(data)` validates then builds a world. Validation throws an `Error` naming the offending field when any of these fail: `data` is an object; `data.version === SCENARIO_VERSION` (message includes the received version); `seed`, `tick`, `width` and `height` are numbers; `settings` is an object with numeric `gravityY`, `damping` and `constraintIterations`; `particles`, `constraints` and `bodies` are arrays; every particle has numeric `position.x`, `position.y`, `previous.x`, `previous.y` and a boolean `pinned`; every body has `kind === "circle"`, numeric `position.x`, `position.y`, `velocity.x`, `velocity.y` and `radius`; every constraint has integer `a` and `b` inside the particle array range and a numeric `rest`. Build by calling `createWorld(data.seed, data.width, data.height)`, then replacing `tick`, `settings` (a copy of `data.settings`), `particles` (deep copies), `bodies` (deep copies) and `constraints` (`{ a: particles[a], b: particles[b], rest }` built from the new particle objects, so constraint endpoints reference the loaded particles). The opening state `createWorld` built is discarded, exactly as a preset build discards it. The rng is the fresh `createRng(data.seed)` from `createWorld`; stepping consumes no randomness, so nothing else is carried.

2. `js/scenarios.js` - add the scenario record and storage layer. A saved record is `{ paused, world }` where `world` is the `serializeWorld` output and `paused` is a boolean. The format version lives only inside `world.version`, so one version field exists per record.
   - `serializeScenario(world, paused)` returns `{ paused: Boolean(paused), world: serializeWorld(world) }`.
   - `scenarioKey(name)` returns the storage key `` `toy-physics-scenario:${name}` ``.
   - `saveScenario(storage, name, world, paused)` trims `name` and throws `Error("scenario name is empty")` when nothing remains. It writes `JSON.stringify(serializeScenario(world, paused))` under `scenarioKey(name)` through `storage.setItem`. `storage` is a `Storage` object (`localStorage` in the page, a small fake in `check.mjs`).
   - `loadScenario(storage, name)` trims `name` and throws the same empty-name error when blank. A missing entry (`storage.getItem` returns `null`) throws ``Error(`no saved scenario named "${name}"`)``. Invalid JSON throws ``Error(`saved scenario "${name}" is not valid JSON`)``. A parsed record that is not an object, or whose `paused` is not a boolean, throws ``Error(`saved scenario "${name}" has a bad shape`)``. Otherwise it returns `{ world: deserializeWorld(record.world), paused: record.paused }`; a bad world shape or version surfaces the `deserializeWorld` error unchanged.
   - `parseScenario(text)` parses imported file text: invalid JSON throws `Error("imported scenario is not valid JSON")`; a record with a non-boolean `paused` throws `Error("imported scenario has a bad shape")`; otherwise it returns `{ world: deserializeWorld(record.world), paused: record.paused }`, the same return shape as `loadScenario`.
   - `exportText(world, paused)` returns `JSON.stringify(serializeScenario(world, paused), null, 2)`.

3. `index.html` - extend the `scenarios` panel group after the preset select and Reset button, using the D1 select as the reference element for control styling (the `select` rule in `style.css`):
   - `<label for="slot-name">Scenario name</label>` and `<input id="slot-name" type="text">`.
   - `<button id="save-button" type="button">Save</button>`, `<button id="load-button" type="button">Load</button>` and `<button id="export-button" type="button">Export</button>`.
   - `<label for="import-file">Import</label>` and `<input id="import-file" type="file" accept=".json,application/json">`. Input ids and labels follow the preset select pattern, so every control carries an accessible name.
   - `<output id="scenario-status" role="status"></output>` inside the same group. It carries no fixed height; the group wraps, so a status line adds a row without overlapping controls at phone width.

4. `js/app.js` - wire the new controls inside `mountApp`, following the existing button pattern:
   - Read the elements `slot-name`, `save-button`, `load-button`, `export-button`, `import-file` and `scenario-status` beside the existing lookups.
   - A local `showStatus(message)` writes `message` into the status output. Save and load clicks call the matching hook with the trimmed input value inside `try`/`catch`: success writes `saved scenario "<name>"` or `loaded scenario "<name>"`; a thrown error writes `error.message`. Export calls `hooks.onExportScenario()` with no arguments inside the same `try`/`catch`; on success it downloads the returned text: `new Blob([result.text], { type: "application/json" })`, `URL.createObjectURL`, a temporary anchor with `download = result.filename` and `href` set to the object URL, `anchor.click()`, then `URL.revokeObjectURL`. Success writes `exported scenario`.
   - The import input `change` event takes `event.target.files[0]` (nothing when the selection is empty), reads it with `file.text()`, and passes the text to `hooks.onImportScenario(text)`, awaiting the result. Hooks for import return a promise; the app `await`s it in an async handler, writing `imported scenario` on success and the error message on failure. After every import attempt, success or failure, the app resets `importFile.value = ""` so importing the same file twice still fires `change`.
   - Load and import must also restore the app-side paused flag and Pause button label. Name the returned counter function `update`, attach `update.setPaused = (next) => { paused = next; pauseButton.textContent = paused ? "Play" : "Pause"; hooks.onTogglePause(next); }`, and return `update`. The Pause click handler calls `update.setPaused(!paused)` instead of repeating the flag, label and hook statements, so one implementation owns the flag-plus-label update.
   - Fix the D1 carry-over: wire the preset select unguarded like Pause and Reset, deleting the `presetSelect && typeof hooks.onPresetChange === "function"` guard.

5. `js/main.js` - supply the scenario hooks and use the storage:
   - Import `saveScenario`, `loadScenario`, `parseScenario` and `exportText` from `./scenarios.js`.
   - `onSaveScenario(name)` calls `saveScenario(localStorage, name, world, paused)`.
   - `onLoadScenario(name)` destructures `{ world: loadedWorld, paused: loadedPaused }` from `loadScenario(localStorage, name)`, assigns `world = loadedWorld`, then calls `update.setPaused(loadedPaused)`. `update` is the `const` from the `mountApp` call; referencing it inside a hook body is safe because hooks run after mounting. The selected preset is not touched, so Reset after a load rebuilds the selected preset.
   - `onExportScenario()` returns `{ text: exportText(world, paused), filename: "scenario.json" }`.
   - `onImportScenario(text)` is `async`: it destructures `parseScenario(text)` the same way as load, assigns the world, calls `update.setPaused(loadedPaused)`, and clears the frame accumulator (`accumulator = 0`) so no stale elapsed time steps the imported world unevenly. Load clears the accumulator the same way.
   - Do not call `sizeCanvas()` in the load or import path. The loaded `world.width` and `world.height` stand as saved, and the existing `resize` handler keeps them in step with the canvas afterwards.
   - Fix the D1 carry-over: `onPresetChange` throws ``Error(`unknown preset "${name}"`)`` instead of returning silently.

6. `check.mjs` - extend the existing top-level script (no new test functions; the world round trip below also covers D2 hooks logic that lives in `js/world.js` and `js/scenarios.js`):
   - Import `serializeWorld`, `deserializeWorld` and `SCENARIO_VERSION` from `./js/world.js`, and `saveScenario`, `loadScenario`, `parseScenario` from `./js/scenarios.js`.
   - World round trip: build the Cloth Drape preset (it carries particles, constraints and bodies, unlike Ball Rain), step 120 ticks, serialize. Deserialize, re-serialize the loaded world, and assert the two JSON strings are equal. Assert the loaded world holds particles and constraints, and every loaded constraint endpoint is the identical object to the loaded particle at the index the serialized constraint named (`loaded.constraints[i].a === loaded.particles[serialized.constraints[i].a]`, and the same for `b`). Step the original and the loaded world 120 more ticks and assert identical serialized positions. Assert mutating the loaded world's first particle does not change the serialized data.
   - Slot round trip: define a fake storage object with a `Map` behind `getItem`, `setItem` and `removeItem`. Call `saveScenario(fake, "round trip", world, true)`, then `loadScenario(fake, "round trip")` and assert `paused === true` and the loaded world re-serializes equal to the original serialization. Assert `loadScenario(fake, "absent")` throws, `saveScenario(fake, "  ", world, false)` throws, and a stored value of `"{not json"` under a name throws on load.
   - Import and version checks: `parseScenario(JSON.stringify({ paused: false, world: serialized }))` returns a world that re-serializes equal. A copy of the serialized data with `version` set to `SCENARIO_VERSION + 1` throws from `deserializeWorld`. A copy with one constraint index set to `particles.length` throws from `deserializeWorld`.
   - Keep every assertion in the existing throw-on-failure style; no new framework and no new test function.

7. `style.css` - style the text input with the D1 `select` rule as its reference element: same font, padding, border, radius, colors and focus outline. Add `input` to the `select:focus-visible` rule so the slot name field shows the same focus indicator as the other controls. No new layout rules; the `.panel-group` flex-wrap rule from D1 carries the new controls.

**Callers / wiring:**
- `js/main.js` is the only caller of `mountApp` and now supplies `onSaveScenario`, `onLoadScenario`, `onExportScenario` and `onImportScenario` beside `onReset`, `onPresetChange` and `onTogglePause`. `js/app.js` calls each new hook from its control handler and catches its errors into the status output; the import hook is awaited.
- `js/app.js` and `index.html` are shared with the interaction plan and change only through a coordinator resolution (plan scope). This phase changes them on this branch exactly as D1 did; the release merge settles the overlap.
- `serializeWorld` and `deserializeWorld` are consumed by `js/scenarios.js` and `check.mjs` only. No other file reads or writes a scenario record.

**Config / schema:**
- The saved record schema is `{ paused: boolean, world: { version: 1, seed, tick, width, height, settings, particles, constraints (endpoint indices), bodies } }`, written under `localStorage` keys `toy-physics-scenario:<name>`. `SCENARIO_VERSION` in `js/world.js` is the one version owner. No migration: a version other than the current one is a loud error by design.
- No config file, environment value or build setting changes.

**Touched files:**

<!-- touched-files:start -->
- `js/world.js` - changed: `SCENARIO_VERSION`, `serializeWorld`, `deserializeWorld` beside `createWorld`.
- `js/scenarios.js` - changed: `serializeScenario`, `scenarioKey`, `saveScenario`, `loadScenario`, `parseScenario`, `exportText`.
- `js/app.js` - changed: slot, save, load, export and import wiring, status output, `update.setPaused`, preset guard removed (D1 carry-over).
- `js/main.js` - changed: scenario hooks, accumulator reset on load and import, unknown preset throws (D1 carry-over).
- `index.html` - changed: scenario name input, Save, Load and Export buttons, Import file input, status output in the `scenarios` group.
- `style.css` - changed: text input styling matching the select, input focus indicator.
- `check.mjs` - changed: world round trip, slot round trip, import and bad-version assertions.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- A saved scenario is a deep copy. Loading never shares a particle, body, constraint or settings object with the record it came from, and saving never shares one with the live world.
- Loading does not change the selected preset. Reset after a load or import rebuilds the selected preset through the D1 contract.
- Bad shape, bad version, invalid JSON, an empty name and a missing slot each raise a clear error and leave the current world, the selected preset and the paused state untouched. No error is caught and ignored anywhere in the new paths.
- Every randomness source stays `js/rng.js` through the world seed. Serialization carries no `Math.random` output and no timestamp.
- No build step, backend, dependency, external asset or absolute path. Storage is the page's own `localStorage` under the `toy-physics-scenario:` key prefix.
- Permanent comments never name a plan or a phase. The scenario record carries no plan id, date or author field.

**Tests:**
- Adapt `check.mjs` as step 6 describes: world round trip with re-serialization equality and continued-step equality, slot round trip through a Map-backed fake storage, missing slot, blank name, invalid JSON, bad version and out-of-range constraint index. Zero new test functions; this phase extends the one script within the existing style.
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load, because the panel, wiring and builds change. Save under a name, step the world, load, and confirm the counters and tick return to the saved values; export and confirm a download named `scenario.json`; import a file with a wrong version and confirm the status output shows an error and the scene does not change; switch presets and confirm the panel still works. Check desktop width and phone width for overlap or overflow, with zero console errors.

**Acceptance test:**
- Executor: agent. Run `node check.mjs` and confirm it prints `ok`. Serve the root with `python3 serve.py --port 8911` under the `toy-physics-serve` lock, open the page, save the opening scene as a named slot, step the simulation, change the preset to Ball Rain, then load the slot: counters and tick return to the saved scene, the preset select still reads Ball Rain, and Reset rebuilds Ball Rain. Pause the page, save, play, load, and confirm the Pause button label and motion match the saved paused state. Export, then import the downloaded file after switching presets, and confirm the scene returns. Import a JSON file with a wrong version and confirm a loud status error with no scene change. Repeat the panel check at phone width with no overflow and no console errors.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `serializeWorld` deep-copies the world with constraint endpoints as particle indices; `deserializeWorld` rebuilds a world whose constraints reference its own particles and rejects bad shape or version loudly.
- [ ] Save, load, export and import round trip one scenario through `localStorage` and through a file, paused state included, with the selected preset unchanged by loading.
- [ ] The two D1 carry-overs are fixed: unguarded preset wiring in `js/app.js`, unknown preset throws in `js/main.js`.
- [ ] Named checks pass and the browser load exercises save, load, export, import, a bad import and the preset select at desktop and phone widths.
- [ ] Safety commit on branch `plan-d` and a verification receipt.

**Exit:** a named scenario saves to `localStorage`, loads back with its paused state, exports to a JSON download and imports from a file, and a bad file or slot fails loudly without changing the scene.
