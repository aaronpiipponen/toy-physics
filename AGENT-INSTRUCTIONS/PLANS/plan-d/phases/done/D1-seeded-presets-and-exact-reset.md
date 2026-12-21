## Phase D1 - Seeded presets and exact reset

**Status:** done.
**Depends on:** none (starting tree).
**Gate level:** standard - user-visible scenario selection and exact reset behavior; headless determinism checks, the fast gate and the browser load gate proved it.

**Frozen contract:**

- `js/scenarios.js` exports `PRESETS`, an array of six `{ name, build }` entries in this order: `Opening`, `Cloth drape`, `Rope drop`, `Ball rain`, `Stack corner`, `Stress`. Each `build(world)` clears `world.particles`, `world.constraints` and `world.bodies` and fills the scene from `world.rng` only. `Opening` delegates to `createOpeningState(world)` from `js/world.js`. Every body in every preset is created through `makeFallingCircle(world, position, radius)` from `js/bodies.js`; `Stress` places 2,000 circles. No preset builds a body object itself and no second body maker exists.
- `js/app.js` `mountApp(document, hooks)` fills the options of `<select id="preset-select">` in the `scenarios` group from `PRESETS` (option value and text are `preset.name`), selects `PRESETS[0].name` at mount, and reports a selection change through `hooks.onSelectPreset(name)`. `index.html` carries the labelled control `<label for="preset-select">Preset</label>` beside the Reset button in the `scenarios` group.
- `js/main.js` keeps `selectedPreset` (initial value `PRESETS[0].name`) and `paused`. `buildPresetWorld()` creates `createWorld(SEED, canvas.width, canvas.height)` and runs the selected preset's `build`. `onReset()` resizes the canvas and rebuilds the selected preset. `onSelectPreset(name)` sets `selectedPreset`, resizes the canvas and rebuilds. Reset and selection preserve the paused state. Loading does not exist in this contract.
- `style.css` styles `select` with the shared control rule and focus rule beside `button`.
- Invariants: each preset builds identically on two runs from the same seed and does not diverge after stepping. Reset reproduces the selected preset's tick zero positions exactly. The opening preset is selected at page load and animates from its built state.

**Consumers:** all later plan phases build on `PRESETS` and its `{ name, build }` entries, the `mountApp(document, hooks)` hook object (`onReset`, `onSelectPreset`, `onTogglePause`), `selectedPreset`, `buildPresetWorld()` and the `scenarios` panel group in `index.html`.
