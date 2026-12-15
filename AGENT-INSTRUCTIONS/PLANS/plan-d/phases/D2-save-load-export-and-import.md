## Phase D2 - Save, load, export and import

**Status:** active.
**Depends on:** D1r (`phases/done/D1r-preset-select-wiring.md`): `hooks.onPresetChange?.(presetName)`, stored preset name and `buildPreset` in `js/main.js`. D1 (`phases/done/D1-seeded-presets-and-exact-reset.md`): six `PRESETS` entries, each `build(world)` clearing then filling through `createOpeningState`, `makeClothPatch` or `makeFallingCircle`.
**Scope:** add `serializeWorld(world, paused)` and `deserializeWorld(data, width, height)` to `js/world.js`; the saved data is `{ version, seed, tick, settings, paused, particles, constraints, bodies }` with `version: 1`, every particle, constraint and body copied field by field, and each constraint endpoint written as the index of its particle in `particles`. Add named `localStorage` save slots, JSON export to a download, and JSON import with a loud error on a bad shape or version, through new controls in the `scenarios` group in `index.html` wired in `js/app.js` and `js/main.js`. A load or import sets the paused or playing state on the page through a new `setPaused` return from `mountApp`. Loading changes neither the selected preset nor the stored preset name, so Reset after a load rebuilds the selected preset. Extend `check.mjs` with a serialize, JSON round trip, deserialize comparison covering positions, velocities, constraint endpoints and rest lengths, tick, settings and paused state, plus loud errors for a wrong version and a broken shape. No replay, no scenario stats and no `docs/scenarios.md` in this phase; those belong to D3.
**Gate level:** standard - user-visible save, load, export and import behavior over a plain JSON shape, with loud validation errors on untrusted imported data. No backend, security boundary change or persisted server state. Targeted headless round trip checks, the fast gate and the browser load gate bound the behavior.
**Simplicity statement:** one saved shape, one serializer and one deserializer in `js/world.js`, and one storage prefix in `js/main.js`. This phase does not handle replay records, recorded events, scenario stats, slot deletion or renaming, multiple format versions, legacy formats, or restoring mid-run generator state (a loaded world gets a fresh generator from its seed; preset rebuilds already seed fresh worlds). Constraint endpoints serialize as indexes into `particles`, the smallest fact the deserializer needs, because particles carry no `id` field in this tree. Bad data raises a clear `Error` naming the problem; the page shows it and keeps the current world.

**Current state (verified):**
- `js/world.js:16-30` - `createWorld(seed, width, height)` seeds `world.rng` through `createRng(seed)`, sets `tick: 0`, `settings: { gravityY: 900, damping: 0.99, constraintIterations: 3 }`, empty `particles`, `constraints` and `bodies`, then calls `createOpeningState(world)`. There is no `serializeWorld`, no `deserializeWorld`, no `nextId`, no `grab` and no `recordedEvents` in this tree.
- `js/cloth.js:11,21,26` - a particle is `{ position: {x, y}, previous: {x, y}, pinned }` with no `id`. A constraint is `{ a, b, rest }` where `a` and `b` are live particle object references and `rest` is a number. Indexes into `world.particles` are the encoding the deserializer can resolve.
- `js/bodies.js:5` - a body is `{ kind: "circle", position: {x, y}, velocity: {x, y}, radius }`.
- `js/rng.js:2-13` - `createRng(seed)` returns `{ next() }`; its state is a closure and unreadable from outside, so a saved seed cannot restore mid-run generator continuation.
- `js/main.js:16-40` - module-level `world` and `presetName` (starts at `PRESETS[0].name`); `buildPreset(name)` sizes the canvas, builds `createWorld(SEED, canvas.width, canvas.height)` and applies the preset; hooks `onPresetChange`, `onReset` (rebuilds the stored preset) and `onTogglePause(nextPaused)` set the module `paused` flag the frame loop reads at `js/main.js:56`. A resize handler at `js/main.js:42-46` rewrites `world.width` and `world.height` from the canvas.
- `js/app.js:4,24-29` - `mountApp(document, hooks)` returns only the counter `update(world)` function. It holds its own `paused` flag at `js/app.js:15` behind the Pause button label (`js/app.js:16-20`) and exposes no setter, so a load cannot yet sync the button label from `js/main.js`.
- `index.html:15-25` - the `scenarios` group holds only the labelled `#preset-select`. There is no slot name input, no slot select, no export button, no file input and no message element. `style.css:36-44` is the `button` box rule and `style.css:46-53` the matching `select` rule; `style.css:55-58` gives `button:focus-visible` an outline. No `input` rule exists.
- No `localStorage`, `Blob`, download anchor, `FileReader` or `JSON` use exists in `js/` today (grep). `check.mjs:8-13` `snapshot(world)` copies particle and body positions only.
- `docs/requirements.md` items 13, 45, 46, 47, 48, 49 and 54 already state the saved shape, the slots, export, import with a loud error, the format version and the paused state round trip. Item 13 says a saved scenario carries every constraint with its endpoints and rest length.

**Read first (do not invent):**
- `docs/requirements.md` items 13, 45, 46, 47, 48, 49 and 54.
- `js/world.js` - `createWorld`, `createOpeningState`, `stepWorld`, `SEED`, the `settings` object.
- `js/cloth.js`, `js/bodies.js` - the exact particle, constraint and body fields above.
- `js/main.js`, `js/app.js`, `index.html`, `style.css` - the wiring and reference elements above. The new buttons reuse the existing `button` element, the slot select reuses the existing `select` element beside `#preset-select`, and the slot name input copies the `select` box values.

**Build plan:**
1. `js/world.js` - add the two exports beside `createWorld`, with doc comments in the file style. `serializeWorld(world, paused)` returns a plain object:
   ```js
   {
     version: 1,
     seed: world.seed,
     tick: world.tick,
     settings: { ...world.settings },
     paused: Boolean(paused),
     particles: world.particles.map((particle) => ({
       position: { ...particle.position },
       previous: { ...particle.previous },
       pinned: particle.pinned,
     })),
     constraints: world.constraints.map((constraint) => ({
       a: world.particles.indexOf(constraint.a),
       b: world.particles.indexOf(constraint.b),
       rest: constraint.rest,
     })),
     bodies: world.bodies.map((body) => ({
       kind: body.kind,
       position: { ...body.position },
       velocity: { ...body.velocity },
       radius: body.radius,
     })),
   }
   ```
   Every plain field of a particle and a body is copied, so a field a later phase adds to either shape saves without a serializer change only when this mapping is extended in the same change; the mapping above is the complete shape in this tree.
2. `js/world.js` - `deserializeWorld(data, width, height)`:
   - Validate before building anything. Throw a plain `Error` when `data` is not an object or `data.version !== 1` (message names the version problem), when `seed` is not a finite number, `tick` is not a non-negative integer, `paused` is not a boolean, or `settings` is not an object with finite numeric `gravityY`, `damping` and `constraintIterations`. Throw when `particles`, `constraints` or `bodies` is not an array, when a particle lacks finite numeric `position.x`, `position.y`, `previous.x`, `previous.y` or a boolean `pinned`, when a body lacks a string `kind`, finite numeric `position`, `velocity` and `radius`, or when a constraint lacks integer `a` and `b` indexes inside `particles` or a finite numeric `rest`. Messages name the failing part (for example `Invalid scenario: particles must be an array`); one throw per defect found, first defect wins. No other legacy or partial shape is accepted.
   - Build `const world = createWorld(data.seed, width, height)`, then clear `world.particles`, `world.constraints` and `world.bodies` with `length = 0` (the opening scene `createWorld` built is discarded), copy `data.settings` fields onto `world.settings` and set `world.tick = data.tick`.
   - Fill `world.particles` with fresh `{ position: {...}, previous: {...}, pinned }` objects in saved order, then `world.constraints` with `{ a: world.particles[c.a], b: world.particles[c.b], rest: c.rest }` so endpoints are the same object references the arrays hold, then `world.bodies` with fresh `{ kind, position: {...}, velocity: {...}, radius }` objects. Return `world`. The returned world carries no `paused` field; the caller reads `data.paused`. Width and height come from the caller (the canvas size), never from the data, matching how the resize handler owns world size.
3. `js/app.js` - extend `mountApp(document, hooks)`:
   - Change the return from the bare `update(world)` function to `{ update, setPaused }`, where `update` is the existing counter function unchanged and `setPaused(nextPaused)` sets the app-side `paused` flag and the Pause button text (`paused ? "Play" : "Pause"`) without calling `hooks.onTogglePause`. The click handler keeps its current behavior through the same flag and label code; route both paths through one local `applyPaused` helper inside `mountApp` so label logic exists once.
   - Read the new elements by id: `slot-name`, `save-slot`, `slot-select`, `load-slot`, `export-scenario`, `import-file`, `scenario-message`. Wire them as follows, with each handler writing its outcome to `scenario-message` text content:
     - On mount, populate `slot-select` from `hooks.listSlotNames?.() ?? []`: one empty option first, then one option per name (value and text equal to the name).
     - Save click: read the trimmed `slot-name` value. Empty name writes `Enter a slot name to save.` and calls no hook. Otherwise call `hooks.onSaveSlot(name)` inside `try/catch`; on success refresh the slot options through the same populate step and write `Saved scenario as <name>.`; on a thrown error write `Could not save scenario: <error.message>`.
     - Load click: read `slot-select` value. Empty value writes `Choose a saved slot to load.` and calls no hook. Otherwise call `hooks.onLoadSlot(name)` in `try/catch`; success writes `Loaded scenario <name>.`; a thrown error writes `Could not load scenario: <error.message>`.
     - Export click: call `hooks.onExport()` in `try/catch`; success writes `Exported scenario.`; a thrown error writes `Could not export scenario: <error.message>`.
     - Import change: take the first selected file, call `hooks.onImportFile(file)` and await it (the handler is `async`); success writes `Imported scenario.`; a thrown error or rejected promise writes `Could not import scenario: <error.message>`. Reset the file input value to `""` after each attempt so importing the same file twice still fires `change`.
   - `hooks.onSaveSlot`, `hooks.onLoadSlot` and `hooks.onExport` are required hooks in this tree's only caller (`js/main.js`); call them directly, matching `onReset` and `onTogglePause`. `hooks.listSlotNames` is optional-chained like `onPresetChange`.
4. `js/main.js` - consume the new return and add the hooks:
   - Change `const update = mountApp(document, {...})` to `const { update, setPaused } = mountApp(document, {...})`. The frame loop keeps calling `update(world)` unchanged.
   - Add a module constant `SLOT_PREFIX = "toy-physics-scenario:"` and a local `applyLoadedWorld(loadedWorld, pausedState)` helper: `world = loadedWorld; paused = pausedState; setPaused(pausedState); accumulator = 0;`. It does not touch `presetName`, the preset select, or the canvas size beyond what `deserializeWorld` was handed.
   - `listSlotNames()` returns the sorted names (prefix stripped) of every `localStorage` key starting with `SLOT_PREFIX`.
   - `onSaveSlot(name)` writes `localStorage.setItem(SLOT_PREFIX + name, JSON.stringify(serializeWorld(world, paused)))`.
   - `onLoadSlot(name)` reads the key; a missing entry throws `Error("No saved scenario named <name>")`. It parses the JSON (a parse failure throws `Could not load scenario: ...` through the app handler by propagating the `JSON` error), then calls `applyLoadedWorld(deserializeWorld(data, canvas.width, canvas.height), data.paused)`. Deserializer errors propagate unchanged so the loud message reaches the page.
   - `onExport()` builds a `Blob` of `JSON.stringify(serializeWorld(world, paused), null, 2)` with type `application/json`, creates an object URL, clicks a temporary anchor with `download = "scenario.json"`, removes the anchor and revokes the URL.
   - `onImportFile(file)` is `async`: `const text = await file.text();` then `JSON.parse`, then `applyLoadedWorld(deserializeWorld(data, canvas.width, canvas.height), data.paused)`. Parse and validation errors propagate to the app handler.
   - Import `serializeWorld` and `deserializeWorld` from `./world.js` beside the existing imports. No other `main.js` behavior changes: `buildPreset`, `onPresetChange`, `onReset` and `onTogglePause` stay as they are, and `onReset` keeps rebuilding the stored preset after a load.
5. `index.html` - inside the `scenarios` group, after `#preset-select`, add in this order: a label `Slot name` for a text input `#slot-name`; a button `#save-slot` with text `Save`; a label `Saved slot` for a select `#slot-select` holding one empty option; a button `#load-slot` with text `Load`; a button `#export-scenario` with text `Export`; a label `Import` for a file input `#import-file` with `accept=".json,application/json"`. After the group, inside the header beside the counters, add `<output id="scenario-message" aria-live="polite"></output>`. No other markup changes; Pause and Reset stay where they are.
6. `style.css` - add one `input` rule copying the `select` box values (`font: inherit; padding: 6px 14px; border: 1px solid #4a4c6b; border-radius: 6px; color: #ececf2; background: #2e3045;`), placed beside the `select` rule so the slot name input matches its reference element. Add `input:focus-visible` and `select:focus-visible` rules with the same outline values as `button:focus-visible`. No other style changes.
7. `check.mjs` - import `serializeWorld` and `deserializeWorld` from `./js/world.js` and append one block after the existing preset block, still inside the one script with zero new test functions:
   - Build `Cloth Drape` in `createWorld(SEED, 960, 540)`, step it 30 ticks, then take `data = serializeWorld(world, true)` and `restored = deserializeWorld(JSON.parse(JSON.stringify(data)), 960, 540)`. Throw a plain `Error` unless `restored.tick === world.tick`, `restored.settings` deep-equals `world.settings` (compare through `JSON.stringify`), `data.paused === true`, particle positions and `previous` values match world positions for every index, body positions, velocities and radii match, and every restored constraint has `rest` equal to the saved constraint and endpoints that are the identical objects at the saved indexes in `restored.particles`.
   - Throw unless a copy of `data` with `version: 2` makes `deserializeWorld` throw, and unless a copy with `particles` deleted makes it throw. Catch with `try/catch` and throw a failing `Error` when no error was raised.
8. Docs - no page changes. `docs/requirements.md` items 13, 45 to 49 and 54 already state this behavior exactly. `docs/scenarios.md` lands with D3. `README.md` states no panel element and no module list. The repository map in `AGENT-INSTRUCTIONS/LOCAL/project.md` already names `js/world.js` (the serialization seam) and `js/scenarios.js`.

**Callers / wiring to update:**
- `js/main.js:29,67` - the only caller of `mountApp`. Destructure `{ update, setPaused }`; the frame loop call `update(world)` is unchanged.
- `js/app.js` Pause click (`js/app.js:16-20`) - routes through the local `applyPaused` helper shared with `setPaused`; its outward behavior (label flip, `hooks.onTogglePause(paused)`) is unchanged.
- No other caller reads `mountApp`'s return, `serializeWorld` or `deserializeWorld` (all new). `buildPreset`, `onReset` and `onPresetChange` are untouched.

**Config / schema / migrations:**
- Saved scenario JSON shape (`version: 1`): `{ version, seed, tick, settings: { gravityY, damping, constraintIterations }, paused, particles: [{ position, previous, pinned }], constraints: [{ a, b, rest }] with `a` and `b` particle indexes, bodies: [{ kind, position, velocity, radius }] }`. This shape is the schema; a future version replaces it wholesale, with no legacy reader kept.
- `localStorage` key: `toy-physics-scenario:<name>` holds one serialized scenario as JSON text.
- Retained records and their named consumer/owner: the saved scenario is retained in the named slot because Load and Import are its product consumers; `paused` is retained because Load is its consumer (item 54); constraint indexes are retained because the deserializer resolves endpoints from them (item 13). Nothing else is stored; no hash, receipt or log is added.

**Touched files:**
<!-- touched-files:start -->
- `js/world.js` - changed: `serializeWorld(world, paused)` and `deserializeWorld(data, width, height)` exports with shape validation.
- `js/app.js` - changed: `mountApp` returns `{ update, setPaused }`; save, load, export and import wiring with slot options and message output.
- `js/main.js` - changed: destructures the new return; slot storage under `toy-physics-scenario:`, export download, async import, `applyLoadedWorld` helper.
- `index.html` - changed: slot name input, Save, slot select, Load, Export, import file input in the `scenarios` group; message output in the header.
- `style.css` - changed: `input` box rule beside `select`; `input:focus-visible` and `select:focus-visible` outlines.
- `check.mjs` - changed: round trip comparison and bad version, bad shape throw assertions.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Serialization copies field by field through the two world exports. No preset build, no `JSON.stringify` of the live world (constraint references would not survive), and no hand-written second serializer anywhere.
- A load or import never changes `presetName` or the `#preset-select` value. Reset after a load rebuilds the selected preset through the existing `onReset`.
- `deserializeWorld` rejects a wrong version or a broken shape with a thrown `Error` before any world is built from it. The current world and paused state stay in place on a failed load or import; the message element shows the error. No silent fallback, no partial load, no legacy version reader.
- No `Math.random`, no wall-clock stepping introduced. A loaded world keeps its saved `tick` and steps from there.
- No build step, backend, dependency, external asset or absolute path. Relative imports only. `localStorage`, `Blob` and file reading are browser platform features, not dependencies.
- No Drag button, no `tools` group, no replay and no interaction code on this branch.
- Permanent comments never name a plan or a phase.

**Tests:**
- New/changed/deleted: `check.mjs` gains assertions inside the one script and zero new test functions (REPO-RULES §3a). No test file is created or deleted.
- Fast gate: `node check.mjs`, `node --check` on every `js/` file and `check.mjs`, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because `index.html`, `js/app.js`, `js/main.js`, `js/world.js` and `style.css` change. Run it under the `toy-physics-serve` lock with a server this session starts.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Serve the root with `python3 serve.py` on the configured port under the `toy-physics-serve` lock, open the page at desktop width and at phone width, and confirm zero console errors and advancing counters.
- Pause the simulation, type `checkpoint` in the Slot name input and click Save. Confirm the message reads `Saved scenario as checkpoint.` and `checkpoint` appears in the Saved slot select.
- Switch the preset to `Ball Rain`, confirm the tick returns to zero and counts change, then choose `checkpoint` and click Load. Confirm the tick, counts and scene return to the saved state, the Pause button reads `Play` (paused state restored), and the preset select still shows `Ball Rain`. Click Reset and confirm the `Ball Rain` preset rebuilds at tick zero.
- Click Export and confirm a `scenario.json` download starts. Edit nothing; import that file through the Import input and confirm the message reads `Imported scenario.` with the same tick and counts.
- Import a text file that is not a scenario (for example a copy of `README.md` renamed to `.json` through the file picker by choosing any non-JSON file the browser offers) and confirm the message shows a `Could not import scenario:` error and the scene, tick and paused state are unchanged.
- Confirm no horizontal scroll and no overlapping controls at either width with `Stack Corner` showing in the preset select.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `serializeWorld` and `deserializeWorld` exist in `js/world.js` with the specified shape, indexes for constraint endpoints, and loud validation errors; a JSON round trip restores positions, velocities, endpoints, rest lengths, tick, settings and paused state.
- [ ] Save, Load, Export and Import controls sit in the `scenarios` group, reuse the existing `button` and `select` elements, and report success and failure in `#scenario-message`.
- [ ] A load or import restores the saved paused or playing state in both the frame loop flag and the Pause button label through `setPaused`, and leaves the selected preset untouched so Reset rebuilds it.
- [ ] `check.mjs` passes with the round trip block and the two throw assertions.
- [ ] Browser load confirms save, load, export, import, the failed import message, zero console errors, and no overflow at desktop or phone width.
- [ ] Test budget respected (REPO-RULES §3a). The receipt reports functions added and deleted (zero and zero for this phase).
- [ ] Fast phase gate and the browser load conditional gate pass. Slow gates: none.
- [ ] Named docs pages: none change in this phase; `docs/requirements.md` items 13, 45 to 49 and 54 already state the built behavior, and `docs/scenarios.md` lands with D3.
- [ ] Safety commit on branch `plan-d` with a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/D2-save-load-export-and-import.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** a named slot saves the active scenario with its paused or playing state, Load and Import restore it exactly with a loud error on bad data, Export downloads it as JSON, and Reset after a load still rebuilds the selected preset.
