## Phase D1 - Seeded presets and exact reset

**Status:** done.
**Depends on:** none (starting tree at the seed `main` head).
**Gate level:** standard.

**Contract:**
- `js/scenarios.js` exports `PRESETS`, six `{ name, build }` entries in panel order: `Opening`, `Cloth drape`, `Rope drop`, `Ball rain`, `Stack corner`, `Stress`. Each `build(world)` clears `world.particles`, `world.constraints` and `world.bodies`, then fills the scene. `Opening` delegates to `createOpeningState(world)`. The other presets place their content from `world.rng` through `makeClothPatch` and `makeFallingCircle`, and no preset constructs a particle or body object itself. `Stress` builds exactly 2,000 circles of radius 4 from `world.rng`. A build under the same seed and dimensions produces identical particle and body positions.
- `index.html` carries a labelled preset select `#preset-select` in the `scenarios` group, with one option per preset and `Opening` selected at page load.
- `mountApp(document, hooks)` in `js/app.js` calls `hooks.onSelectPreset(presetSelect.value)` when the preset select changes, beside the existing `onReset()` and `onTogglePause(paused)` hooks.
- `js/main.js` reads the initial selection from `#preset-select`. Reset and a selection change call one rebuild path: `sizeCanvas()`, then `createWorld(SEED, canvas.width, canvas.height)`, then the selected preset's `build`, with the frame accumulator cleared. A selection change keeps the paused state. An unknown preset name throws.
- `check.mjs` builds every preset twice under `SEED` and requires a non-empty scene and identical particle and body positions, requires `Stress` to build 2,000 bodies, and rebuilds `Cloth drape` after 600 ticks to its tick zero positions at tick 0.
- No docs page, no persisted record and no new test function.

**Invariants kept:**
- Every body comes from `makeFallingCircle`, and every preset uses only `world.rng` under the world seed. No build step, backend, dependency, external asset or absolute path was added. Permanent comments name no plan or phase. The select uses native browser styling and `style.css` is unchanged.

**Recorded run and gates:**
- Receipt revision `76186fe..4d34bdc`. The reviewer reran the fast gate on that head: `node check.mjs` printed `ok`, `node --check` passed for each `js/` file, `python3 -m py_compile serve.py` and `git diff --check` passed. Implementer browser load on the local server at desktop and phone width showed the opening preset selected, ticks advancing, all six presets switching with the expected counters, Reset returning to tick zero with the selected preset kept, zero console errors, and the screenshots were inspected. Not run: none. No slow gate.

**Guarantees later phases rely on:**
- `PRESETS` keeps its panel order and unique names, `PRESETS[0].name` is `"Opening"`, and each `build(world)` clears and refills a world, so a phase can name a preset and rebuild it.
- The preset select `#preset-select` value is the preset name, and the select lists every preset.
- The `mountApp` hooks object carries `onReset()`, `onSelectPreset(name)` and `onTogglePause(paused)`.
- `js/main.js` owns the selected preset name, the paused state and the single world rebuild path that Reset, selection change and initial load share.
