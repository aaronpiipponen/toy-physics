## Phase D1 - Seeded presets and exact reset

**Status:** active.
**Depends on:** none (starting tree at the seed `main` head).
**Scope:** create `js/scenarios.js` exporting `PRESETS`, a list of `{ name, build }` where `build(world)` clears and fills one named scene, with five named presets (the starting opening, a cloth drape, a rope drop, a ball rain and a stack corner) and a `Stress` preset of 2,000 seeded circles through `makeFallingCircle`, each using only the world's seeded generator; add a preset `<select>` to the starting `scenarios` panel group in `index.html`, with the opening preset selected at page load; make Reset rebuild the selected preset through `createWorld(SEED, width, height)` plus its `build`; extend `check.mjs`.
**Gate level:** standard - user-visible scenario selection and exact reset behavior, no config or security seam; targeted headless determinism checks plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase handles preset builds and exact reset. It does not handle save slots, export, import, replay or scenario stats. Those belong to D2 and D3. No second scene-building path and no second body maker is added.

**Current state (verified):**
- `js/world.js` - `createWorld(seed, width, height)` builds the world with `nextId: 0`, `grab: null`, `recordedEvents: []`, `settings`, `particles`, `constraints` and `bodies`, and calls `createOpeningState(world)` before returning. `createOpeningState(world)` builds the opening cloth patch through `makeClothPatch` and three circles through `makeFallingCircle`.
- `js/bodies.js` - `makeFallingCircle(world, position, radius, density = 1, material = "default")` appends a body with a fresh `id`.
- `js/cloth.js` - `makeClothPatch(world, origin, columns, rows, spacing)` appends particles with fresh ids and structural constraints.
- `index.html` - `header.hud` holds a `section.readout` with the counters and four `section.panel-group` elements with `data-group` `tools`, `toggles` (the Pause button), `scenarios` (the Reset button) and `camera`, with no preset selector.
- `js/app.js` - `mountApp(document, hooks)` wires Pause and Reset through `hooks.onTogglePause(paused)` and `hooks.onReset()`.
- `js/main.js` - `onReset` resizes the canvas and replaces `world` with `createWorld(SEED, canvas.width, canvas.height)`.
- `check.mjs` - builds the opening state twice, checks ids, steps 600 ticks and asserts identical positions, then checks outlines, the grab pull and the `pin` and `unpin` events.

**Read first (do not invent):**
- `docs/requirements.md` items 43, 44, 53 and 55.
- `js/world.js`, `js/app.js`, `js/main.js`, `js/cloth.js`, `js/bodies.js`, `index.html` and `check.mjs` - the signatures above.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**
1. `js/scenarios.js` (create) - `PRESETS` with the six entries. Each `build(world)` clears particles, constraints and bodies, then fills the scene from `world.rng` through `makeClothPatch` and `makeFallingCircle`. The opening preset delegates to `createOpeningState` without a second copy of its placements. For the rope drop use a one-column `makeClothPatch` chain and for the stack corner place its circles through `makeFallingCircle`; no rope or body builder is added. `Stress` places 2,000 circles at seeded positions inside the world.
2. `index.html` and `js/app.js` - a labelled preset `<select id="preset-select">` in the `scenarios` group; `js/app.js` fills its options from `PRESETS` so preset names have one source, selects the opening preset at page load, and reports a selection change through a new hook on the existing hooks object. `js/main.js` keeps the selected preset name and rebuilds through that hook.
3. `js/main.js` - Reset calls `createWorld(SEED, width, height)`, runs the selected preset's `build`, and keeps the tick counter at the built state; a change of selection rebuilds the same way.
4. `check.mjs` - every preset builds twice with identical serialized positions, `Stress` builds exactly 2,000 bodies, and a reset after 600 ticks returns a selected preset other than the opening one to its tick zero positions.

**Callers / wiring:**
- `js/main.js` owns world creation and the frame loop. Reset and preset selection flow through `js/app.js` hooks.
- `js/app.js` and `index.html` are shared with the interaction plan and change only through a coordinator resolution.

**Config / schema:**
- `serializeWorld(world)` and `deserializeWorld(data)` land with D2 beside `createWorld` in `js/world.js`. This phase adds no persisted record.

**Touched files:**
- `js/scenarios.js` - created: the six preset builds.
- `index.html` - changed: preset select in the `scenarios` group.
- `js/app.js` - changed: preset selection wiring.
- `js/main.js` - changed: reset and selection rebuild the selected preset.
- `check.mjs` - changed: preset determinism, `Stress` count and exact reset assertions.

**Rules / MUST NOT:**
- Shared app-state files `js/app.js` and `index.html` change only through a coordinator resolution with the interaction plan.
- Every body comes from `makeFallingCircle`; no preset builds a body object itself.
- No build step, backend, dependency, external asset or absolute path.
- All randomness from `js/rng.js` under the world seed.
- Permanent comments never name a plan or a phase.

**Tests:**
- Adapt `check.mjs`: preset build determinism, the `Stress` body count and exact reset after 600 ticks. At most 3 new test functions; this phase adds none as test functions and extends the one script.
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load switching presets, because the panel and builds change.

**Acceptance test:**
- Executor: agent. Run `node check.mjs` and confirm it prints `ok`. Serve the root with `python3 serve.py`, open the page, confirm the opening preset is selected, switch to each preset, and confirm the counters follow each build and Reset returns the selected preset to its tick zero state, with no console error.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `PRESETS` holds five named seeded builds and `Stress`, and the panel select lists them with the opening preset selected at load.
- [ ] Reset rebuilds the selected preset and reproduces tick zero positions exactly.
- [ ] Named checks pass and the browser load switches presets.
- [ ] Safety commit on branch `plan-d` and a verification receipt.

**Exit:** five named seeded presets and `Stress` build from the world seed, the panel selects among them, and reset reproduces the selected preset exactly.
