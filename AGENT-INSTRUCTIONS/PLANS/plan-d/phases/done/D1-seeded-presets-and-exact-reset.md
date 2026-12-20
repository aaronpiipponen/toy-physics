## Phase D1 - Seeded presets and exact reset

**Frozen contract.** Later phases build on these decisions and guarantees.

**Presets.** `js/scenarios.js` exports `PRESETS`, a list of `{ name, build }` entries in panel order: `Opening`, `Cloth drape`, `Rope drop`, `Ball rain`, `Stack corner` and `Stress`. Every `build(world)` clears `particles`, `constraints` and `bodies`, resets `nextId` to 0 and reseeds `world.rng` from `world.seed`, then fills one scene through `makeClothPatch` and `makeFallingCircle`. The `Opening` build delegates to `createOpeningState`. `Stress` builds 2,000 circles. All placement randomness comes from `world.rng`, and no preset constructs a body object directly.

**Preset selection and reset.** `index.html` holds a labelled `select#preset-select` in the `scenarios` panel group with one option per preset name and `Opening` selected at page load. `js/app.js` reports selection changes through `hooks.onSelectPreset(name)` beside `onReset()` and `onTogglePause(paused)`. `js/main.js` owns the selected preset name, starting at `PRESETS[0].name`, and builds every world through `createWorld(SEED, width, height)` plus that preset's `build`. Reset and a selection change both rebuild the selected preset at tick zero.

**Checks.** `check.mjs` builds every preset twice and compares particle and body positions, asserts `Stress` has 2,000 bodies, and rebuilds a non-opening preset after 600 ticks to assert identical tick zero positions and tick 0.

**Invariants and boundaries.**
- The seeded generator under the world seed is the only randomness source for preset builds.
- No preset adds a second body maker or a second opening-state definition.
- Preset builds add no persisted record.
- Save, load, export, import, replay and scenario stats belong to D2 and D3.

**Exit state.** Five named presets and `Stress` build from the world seed, the panel selects among them with `Opening` at load, and Reset reproduces the selected preset at tick zero.

**Carry-over to D2:** update the `mountApp` doc comment in `js/app.js` to name the preset select beside the HUD and buttons it mounts.
