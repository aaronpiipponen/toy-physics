## Phase D1 - Seeded presets and exact reset

**Status:** active.
**Depends on:** none (starting tree at the seed `main` head).
**Scope:** create `js/scenarios.js` exporting `PRESETS`, a list of `{ name, build }` where `build(world)` clears and fills one named scene, with six seeded presets in this order: `opening` (the starting opening scene), `cloth drape`, `rope drop`, `ball rain`, `stack corner` and `Stress`. Each build uses only the world's seeded generator where it places items randomly, and only the existing primitives `makeClothPatch`, `makeFallingCircle` and `createOpeningState`. Add a preset `<select id="preset-select">` to the starting `scenarios` panel group in `index.html`, with `opening` selected at page load. Make Reset rebuild the selected preset through `createWorld(SEED, width, height)` plus that preset's `build`. Extend `check.mjs`.
**Gate level:** standard - user-visible scenario selection and exact reset behavior, no config or security seam. Targeted headless determinism checks plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase handles preset builds and exact reset. It does not handle save slots, export, import, replay or scenario stats. Those belong to D2 and D3. No second scene-building path, no second body maker and no rope maker are added. An unknown preset name throws an error instead of falling back to a default scene.

**Current state (verified):**
- `js/world.js` - `createWorld(seed, width, height)` builds the world with `nextId: 0`, `grab: null`, `recordedEvents: []`, `settings`, `particles`, `constraints` and `bodies`, and calls `createOpeningState(world)` before returning. `createOpeningState(world)` calls `makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28)` and `makeFallingCircle` at `{ x: 200, y: 80 }` radius 18, `{ x: 320, y: 40 }` radius 14 and `{ x: 420, y: 120 }` radius 22, then returns the world. `SEED` is 1234.
- `js/cloth.js` - `makeClothPatch(world, origin, columns, rows, spacing)` appends a grid of particles at `x = origin.x + column * spacing` and `y = origin.y + row * spacing` with fresh ids, pins row 0, and adds horizontal and vertical constraints of rest length equal to the initial distance. It returns the flat particle list. A one-column call makes a vertical chain whose top particle is pinned.
- `js/bodies.js` - `makeFallingCircle(world, position, radius, density = 1, material = "default")` appends one circle body with a fresh id and returns it. The material must be `"default"`.
- `js/rng.js` - `createRng(seed)` returns `{ next() }`, where `next()` returns a pseudo-random float in `[0, 1)`. The world exposes it as `world.rng`.
- `index.html` - `header.hud` holds a `section.readout` with the counters and four `section.panel-group` elements with `data-group` `tools`, `toggles` (the Pause button), `scenarios` (only the `reset-button` Reset button) and `camera`. There is no preset selector.
- `js/app.js` - `mountApp(document, hooks)` reads `#counter-tick`, `#counter-bodies`, `#counter-particles`, `#counter-constraints`, `#pause-button` and `#reset-button`, wires Pause through `hooks.onTogglePause(paused)` and Reset through `hooks.onReset()`, and returns `update(world)`.
- `js/main.js` - imports `createWorld`, `stepWorld`, `FIXED_DT` and `SEED` from `./world.js`, `drawWorld` from `./render.js` and `mountApp` from `./app.js`. `onReset` calls `sizeCanvas()` and replaces `world` with `createWorld(SEED, canvas.width, canvas.height)`. The resize listener, frame loop and queue keep running unchanged.
- `style.css` - styles `button` only. This phase adds no style rule.
- `check.mjs` - builds the opening state twice, checks ids, steps 600 ticks and asserts identical positions, then checks outlines, the grab pull and the `pin` and `unpin` events, and prints `ok`.
- `docs/requirements.md` - items 43, 44, 53 and 55 state the preset, opening selection, page-load run and determinism behavior. `README.md` gives the run commands only. No other `docs/` page exists.

**Read first (do not invent):**
- `docs/requirements.md` items 43, 44, 53 and 55 - the preset, opening selection, page-load run and determinism requirements.
- `js/world.js` - `createWorld(seed, width, height)`, `createOpeningState(world)` and `SEED`.
- `js/cloth.js` - `makeClothPatch(world, origin, columns, rows, spacing)`, its top-row pin and its constraint creation.
- `js/bodies.js` - `makeFallingCircle(world, position, radius, density = 1, material = "default")`.
- `js/rng.js` - `createRng(seed)` and `world.rng.next()`.
- `js/app.js` - `mountApp(document, hooks)` and its `update(world)` return value.
- `js/main.js` - the world variable, `sizeCanvas`, `onReset`, the resize listener and the frame loop.
- `index.html` - the `header.hud` readout and the four `section.panel-group` groups.
- `style.css` - the existing `button` and focus rules.
- `check.mjs` - the existing top-level check script and its `snapshot(world)` helper.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` - gates, the shared server lock and the hard invariants.

**Build plan:**

1. `js/scenarios.js` (create) - start the file with the one-line module comment `// Seed preset builds for the world.`. Export `PRESETS`, an array of six `{ name, build }` entries in this exact order and with these exact `name` strings: `"opening"`, `"cloth drape"`, `"rope drop"`, `"ball rain"`, `"stack corner"`, `"Stress"`. Import `createOpeningState` from `./world.js`, `makeClothPatch` from `./cloth.js` and `makeFallingCircle` from `./bodies.js`. Every `build(world)` clears the scene and resets ids before filling:
   ```js
   world.particles.length = 0;
   world.constraints.length = 0;
   world.bodies.length = 0;
   world.nextId = 0;
   ```
   and returns `world`. It does not touch `seed`, `rng`, `tick`, `settings`, `width`, `height`, `grab` or `recordedEvents`. It does not reseed `world.rng`: callers pass a fresh `createWorld(SEED, width, height)` so the seeded sequence starts at the seed.
   - `"opening"` - calls `createOpeningState(world)` and returns `world`. This delegates to the one definition of the opening placements in `js/world.js`: `makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28)` (60 particles, 104 constraints, top row pinned) plus `makeFallingCircle` at `{ x: 200, y: 80 }` radius 18, `{ x: 320, y: 40 }` radius 14 and `{ x: 420, y: 120 }` radius 22.
   - `"cloth drape"` - calls `makeClothPatch(world, { x: Math.max(0, (world.width - 264) / 2), y: world.height * 0.1 }, 12, 8, 24)` and returns `world`. The x formula centers the 264-pixel-wide patch (11 gaps of 24) in the world and keeps it in view at desktop and phone widths. That is 96 particles and 172 constraints with the top row pinned. On the 960 by 540 check world the origin is `{ x: 348, y: 54 }`, the rightmost particle is at x 612 and the bottom row at y 222.
   - `"rope drop"` - no rope maker exists in the tree, so the rope is a one-column chain through `makeClothPatch(world, { x: world.width / 2, y: world.height * 0.1 }, 1, 14, 22)` and returns `world`. The x origin centers the chain in the world. That is 14 particles with 13 vertical constraints, with the top particle pinned by `makeClothPatch`. On the 960 by 540 check world the origin is `{ x: 480, y: 54 }` and the chain hangs down to y 340.
   - `"ball rain"` - 24 circles from `world.rng`. For `i` from 0 to 23, in this exact order, compute `radius = 10 + world.rng.next() * 10`, then `x = radius + world.rng.next() * Math.max(0, world.width - 2 * radius)`, then `y = radius + world.rng.next() * Math.max(0, world.height * 0.4 - radius)`, then call `makeFallingCircle(world, { x, y }, radius)`. Each circle makes exactly three `world.rng.next()` calls in radius, x, y order. Density and material take the defaults `1` and `"default"`.
   - `"stack corner"` - 12 circles of radius 18 placed as a block in the bottom-left corner with no randomness. For `row` from 0 to 3 (outer loop), then `column` from 0 to 2 (inner loop), compute `x = 20 + column * 40` and `y = world.height - 20 - row * 40`, then call `makeFallingCircle(world, { x, y }, 18)`. The call order is row-major and fixes the ids. On the 960 by 540 check world the centers are x 20, 60, 100 and y 520, 480, 440, 400.
   - `"Stress"` - 2,000 circles from `world.rng`. For `i` from 0 to 1999, in this exact order, compute `radius = 4 + world.rng.next() * 4`, then `x = radius + world.rng.next() * Math.max(0, world.width - 2 * radius)`, then `y = radius + world.rng.next() * Math.max(0, world.height - 2 * radius)`, then call `makeFallingCircle(world, { x, y }, radius)`. Each circle makes exactly three `world.rng.next()` calls in radius, x, y order. Each circle stays inside the world bounds when the world is at least twice its radius in each dimension. Density and material take the defaults.

2. `index.html` (protected shared file) - inside the `section.panel-group` with `data-group="scenarios"`, add a labelled preset `<select>` ahead of the existing Reset button and keep the group element, `aria-label`, Reset button id and Reset button text unchanged. The exact markup inside that group is:
   ```html
   <label for="preset-select">Preset</label>
   <select id="preset-select">
     <option value="opening" selected>Opening</option>
     <option value="cloth drape">Cloth drape</option>
     <option value="rope drop">Rope drop</option>
     <option value="ball rain">Ball rain</option>
     <option value="stack corner">Stack corner</option>
     <option value="Stress">Stress</option>
   </select>
   <button id="reset-button" type="button">Reset</button>
   ```
   The option values are the exact `PRESETS` names. The option labels are display text. The `selected` attribute on the `opening` option selects it at page load. `js/app.js` and `index.html` are protected shared files shared with the interaction plan. They change only after a coordinator resolution with the interaction plan, and this phase applies the markup above exactly after that resolution.

3. `js/app.js` (protected shared file) - keep `mountApp(document, hooks)` and its returned `update(world)` function unchanged, and keep the Pause and Reset handlers and attributes unchanged. Update the module header on line 1 to `// HUD counters and Pause, Reset and preset selection wiring. An on toggle or a selected tool carries aria-pressed="true".` Add `const presetSelect = document.getElementById("preset-select");` and wire its `change` event to the new hook:
   ```js
   presetSelect.addEventListener("change", () => {
     hooks.onPresetChange(presetSelect.value);
   });
   ```
   The hooks object shape becomes `{ onReset(), onTogglePause(nextPaused), onPresetChange(name) }`. `onPresetChange` receives the selected option's `value`, which is one of the `PRESETS` names. Do not edit `js/app.js` before the coordinator resolution with the interaction plan, then apply exactly this change.

4. `js/main.js` - add `import { PRESETS } from "./scenarios.js";`. Keep `sizeCanvas`, the resize listener, the frame loop, `update(world)` and `queueFrame` unchanged. Wire the preset selection and reset through one rebuild function with this exact shape:
   ```js
   sizeCanvas();
   const presetSelect = document.getElementById("preset-select");
   function buildPreset(name) {
     const preset = PRESETS.find((entry) => entry.name === name);
     if (!preset) throw new Error(`unknown preset: ${name}`);
     return preset.build(createWorld(SEED, canvas.width, canvas.height));
   }
   let selectedPreset = presetSelect.value;
   let world = buildPreset(selectedPreset);
   let paused = false;
   const update = mountApp(document, {
     onReset() {
       sizeCanvas();
       world = buildPreset(selectedPreset);
     },
     onTogglePause(nextPaused) {
       paused = nextPaused;
     },
     onPresetChange(name) {
       selectedPreset = name;
       sizeCanvas();
       world = buildPreset(selectedPreset);
     },
   });
   ```
   Each rebuild calls `createWorld(SEED, canvas.width, canvas.height)`, which resets the seed, tick, grab and recorded events, then calls the selected preset's `build`, which clears the opening scene and fills the selected preset at tick 0. A selection change rebuilds through the same `sizeCanvas()` plus `buildPreset` path as Reset. Reset keeps the current `selectedPreset`. Pause behavior and the paused flag on rebuild stay as they are today. An unknown name throws.

5. `check.mjs` (extend the existing script, no new test functions) - update the header comment to cover the seeded presets, then import `{ PRESETS } from "./js/scenarios.js";` beside the existing `./js/` imports and add these checks while keeping the existing opening, id, outline, grab and event checks unchanged:
   - Assert `PRESETS.map((preset) => preset.name)` equals `["opening", "cloth drape", "rope drop", "ball rain", "stack corner", "Stress"]`.
   - For every preset, build two worlds from fresh `createWorld(SEED, 960, 540)` plus `preset.build(world)` and assert the particle and body counts match and `JSON.stringify(snapshot(first))` equals `JSON.stringify(snapshot(second))`. Also assert the `ids(first)` and `ids(second)` arrays match.
   - Build one fresh world with the `Stress` build and assert `world.bodies.length === 2000`, `world.particles.length === 0` and `world.constraints.length === 0`.
   - Build a fresh world with the `"cloth drape"` build, save its tick zero `snapshot`, step it 600 ticks, rebuild `"cloth drape"` from fresh `createWorld(SEED, 960, 540)`, and assert the rebuilt snapshot equals the saved tick zero snapshot and `rebuilt.tick === 0`.
   - Keep the script's final `console.log("ok")`.

6. Documentation - no `docs/` page is created, updated or deleted in this phase. `docs/requirements.md` items 43, 44, 53 and 55 already state the preset, opening selection, page-load run and determinism behavior, and `README.md` lists only the run commands. `docs/scenarios.md` is created by D3 with save, export, import and replay coverage.

**Callers / wiring to update:**
- `index.html` `section.panel-group[data-group="scenarios"]` - add `#preset-select` with the six options and the opening option selected, after the coordinator resolution.
- `js/app.js` `mountApp(document, hooks)` - read `#preset-select` and call `hooks.onPresetChange(presetSelect.value)` on change, after the coordinator resolution.
- `js/main.js` `mountApp` call - supply `onPresetChange(name)`, import `PRESETS`, build the initial selected preset and rebuild through `buildPreset` on Reset and on selection change.
- `check.mjs` - import `PRESETS` and add the preset determinism, `Stress` count and exact reset checks.

**Config / schema:**
- No config key, persisted record or migration. `serializeWorld(world)` and `deserializeWorld(data)` land with D2 beside `createWorld` in `js/world.js`. This phase adds no persisted record.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/scenarios.js` - created: the `PRESETS` list with the six seeded preset builds.
- `index.html` - changed: labelled preset select in the `scenarios` group, gated by the coordinator resolution.
- `js/app.js` - changed: preset change hook wiring and module header, gated by the coordinator resolution.
- `js/main.js` - changed: import `PRESETS`, build the selected preset and rebuild on Reset and preset change.
- `check.mjs` - changed: preset determinism, `Stress` count and exact reset assertions.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- `js/app.js` and `index.html` are protected shared files shared with the interaction plan. They change only after a coordinator resolution with the interaction plan. Do not edit them before that resolution. Apply the exact contract in the build plan after it.
- Every body comes from `makeFallingCircle`. No preset builds a body object itself.
- Every cloth patch or rope chain comes from `makeClothPatch`. No preset builds a particle or constraint object itself, and no rope maker is added.
- The opening preset delegates to `createOpeningState`. Its placements are not copied into `js/scenarios.js`.
- All randomness comes from `js/rng.js` through `world.rng` under the world seed. No preset calls `Math.random` or reads time or external state.
- No build step, backend, dependency, external asset or absolute path.
- No save, load, export, import, replay or stats behavior in this phase.
- Permanent comments never name a plan or a phase.

**Tests:**
- New/changed/deleted: `check.mjs` - extended top-level checks for preset build determinism, the `Stress` body count and exact reset of `"cloth drape"` after 600 ticks. Zero new test functions. This phase adds no test files and deletes none.
- Fast gate: `node check.mjs`, `node --check` once per changed `js/` file (`js/scenarios.js`, `js/app.js`, `js/main.js`), `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because the page, a `js/` module and the panel change. Serve the root on port 8912 from `AGENT-INSTRUCTIONS/LOCAL/user-test.json` under the `toy-physics-serve` lock. The gate is required for completion.
- Slow gate: none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Take the `toy-physics-serve` lock and start `python3 serve.py --port 8912` in the worktree. Open `http://127.0.0.1:8912/` with browser tooling. Confirm the page loads with the `Opening` option selected, the simulation animates (the tick counter increases across frames), the bodies counter reads 3, the particles counter reads 60 and the constraints counter reads 104. Confirm zero console errors.
- Click Pause and confirm the button shows `Play` and `aria-pressed` is `"true"`, so the world stops at its current tick. Switch the preset select through `Cloth drape` (bodies 0, particles 96, constraints 172), `Rope drop` (bodies 0, particles 14, constraints 13), `Ball rain` (bodies 24, particles 0, constraints 0), `Stack corner` (bodies 12, particles 0, constraints 0) and `Stress` (bodies 2000, particles 0, constraints 0). Confirm the counters follow each build, the tick counter reads 0 after each rebuild and the scene redraws. On `Cloth drape`, click Play, let the tick counter advance, click Pause, click Reset, and confirm the tick counter returns to 0 with bodies 0, particles 96 and constraints 172. Confirm zero console errors throughout.
- Take a screenshot at desktop width and at phone width. Stop only the `serve.py` process this session started, by its own PID, while holding the lock.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `PRESETS` holds the six named builds `opening`, `cloth drape`, `rope drop`, `ball rain`, `stack corner` and `Stress`, and the panel select lists them with `opening` selected at load.
- [ ] Reset rebuilds the selected preset and reproduces tick zero positions exactly.
- [ ] Named checks pass and the browser load switches presets.
- [ ] Test budget respected: zero new test functions, `check.mjs` extended, and the verification receipt names functions added and deleted.
- [ ] Documentation check: no `docs/` page is created or changed in this phase, `docs/requirements.md` items 43, 44, 53 and 55 match the built behavior, and no comment names a plan or phase.
- [ ] Safety commit on branch `plan-d` and a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/D1-seeded-presets-and-exact-reset.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** the six seeded presets build from the world seed through existing primitives, the panel selects among them, and Reset reproduces the selected preset exactly.
