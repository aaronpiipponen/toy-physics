## Phase D1 - Seeded presets and exact reset (done)

**Status:** done.
**Depends on:** D1r (`phases/done/D1r-preset-select-wiring.md`).

**Frozen contract:**
- `js/scenarios.js` exports `PRESETS`, six entries in this order: `Opening`, `Cloth Drape`, `Rope Drop`, `Ball Rain`, `Stack Corner`, `Stress`. Every `build(world)` clears `world.particles`, `world.constraints` and `world.bodies` first (through the local `clearWorld` helper), then fills the world only through `createOpeningState(world)`, `makeClothPatch(world, origin, columns, rows, spacing)` and `makeFallingCircle(world, position, radius)`. `Opening` delegates to `createOpeningState(world)`.
- Varying placement comes only from `world.rng` (the generator `createWorld` seeds), in a fixed call order per build. `Ball Rain` builds exactly 40 circles; `Stress` builds exactly 2,000 bodies. Two builds from the same seed produce identical positions, so a fresh `createWorld(SEED, width, height)` plus `build` after stepping reproduces the preset at tick zero.
- `#preset-select` in `index.html` lists one option per preset in `PRESETS` order, value equal to the preset name, with `Opening` selected at page load.
- Switching the select rebuilds at once and Reset rebuilds the stored preset, through the D1r wiring in `js/main.js` and `js/app.js`. Preset lookup is by name; an unknown name raises `Unknown preset: <name>`.
- `docs/requirements.md` item 44 states that Reset rebuilds the selected preset and reproduces its tick zero positions exactly.
- All randomness comes from the seeded generator through the world seed. No build step, backend, dependency, external asset or absolute path.
