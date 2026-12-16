## Phase D1 - Seeded presets and exact reset

**Status:** done.
**Depends on:** none (starting tree at the seed `main` head).

Frozen contract later phases depend on:

- `js/scenarios.js` exports `PRESETS`, a list of `{ name, build }` in panel order: Opening, Cloth Drape, Rope Drop, Ball Rain, Stack Corner, Stress. Each `build(world)` clears particles, constraints and bodies, then fills the scene. The Opening build delegates to `createOpeningState(world)` in `js/world.js` with no second copy of its placements. Every body comes from `makeFallingCircle(world, position, radius)` in `js/bodies.js`. Stress builds exactly 2,000 bodies. All randomness comes from `world.rng` (`js/rng.js`), so one seed builds one scene.
- `js/main.js` owns `selectedPreset`, defaulting to `PRESETS[0]`. Reset and a preset change both rebuild through `createWorld(SEED, width, height)` plus the selected preset's `build`, so tick zero reproduces exactly.
- `index.html` holds the preset `<select id="preset-select">` in the `scenarios` panel group with Opening selected at page load. `js/app.js` reports a change through `hooks.onPresetChange(name)`; Reset flows through `hooks.onReset()`.
- `check.mjs` builds every preset twice and asserts identical serialized positions, asserts the Stress body count, and steps one non-opening preset 600 ticks before rebuilding it to its tick zero positions.
- `docs/requirements.md` item 44 states that Reset rebuilds the selected preset.

Carry-over findings folded into D2 (fix alongside D2 work, no extra tests):

- `js/main.js` `onPresetChange` returns silently for an unknown preset name. Throw an error naming the unknown preset instead.
- `js/app.js` guards the preset wiring with `presetSelect && typeof hooks.onPresetChange === "function"`. Wire it unguarded like the Pause and Reset hooks, since `index.html` always supplies the select and `js/main.js` always supplies the hook.
