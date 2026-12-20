## Phase D1 - Seeded presets and exact reset

**Status:** done.
**Depends on:** none (starting tree).
**Gate level:** standard.

**Frozen contract:**
- `js/scenarios.js` exports `PRESETS`, an ordered list of `{ name, build }` entries named `"opening"`, `"cloth drape"`, `"rope drop"`, `"ball rain"`, `"stack corner"` and `"Stress"`. Each `build(world)` empties `particles`, `constraints` and `bodies`, resets `nextId` to 0, fills one scene at tick zero only through `createOpeningState`, `makeClothPatch` and `makeFallingCircle`, and returns `world`. It leaves `seed`, `rng`, `tick`, `width`, `height`, `grab`, `recordedEvents` and `settings` untouched. An unknown preset name throws an error.
- `"opening"` delegates to `createOpeningState(world)` and does not copy its placements. `"cloth drape"` builds a 12 by 8 patch with spacing 24 centered horizontally at 10 percent of world height. `"rope drop"` builds a one-column chain of 14 particles with spacing 22 centered horizontally at 10 percent of world height. `"ball rain"` builds 24 circles with radii from 10 to 20 placed from `world.rng`, drawing radius, x then y for each circle. `"stack corner"` builds 12 circles of radius 18 as a 3-column by 4-row block in the bottom-left corner with no randomness. `"Stress"` builds 2,000 circles with radii from 4 to 8 placed from `world.rng`, drawing radius, x then y for each circle. Each build is deterministic for a given seed and world size; builds do not reseed `world.rng`.
- `index.html`'s `section.panel-group[data-group="scenarios"]` holds a labelled `<select id="preset-select">` before the Reset button. Its option values are the `PRESETS` names in the same order, its option labels are display text, and `opening` is selected at page load. The group's `aria-label` and `#reset-button` keep their existing state.
- `js/app.js` `mountApp(document, hooks)` reads `#preset-select` and calls `hooks.onPresetChange(presetSelect.value)` on its `change` event. The hooks shape is `{ onReset(), onTogglePause(nextPaused), onPresetChange(name) }`; the Pause and Reset handlers, `mountApp` signature and returned `update(world)` keep their existing shape and behavior.
- `js/main.js` holds the selected preset name initialized from `#preset-select` and rebuilds a world as `preset.build(createWorld(SEED, canvas.width, canvas.height))` from the first matching `PRESETS` entry, throwing on an unknown name. The page builds the initially selected preset at load. Reset rebuilds the selected preset. A selection change stores the new name, sizes the canvas and rebuilds. The paused flag and Pause behavior are unchanged.
- `check.mjs` asserts the preset names and their order, checks two builds of every preset match in counts, positions and ids, checks `"Stress"` yields 2,000 bodies with no particles or constraints, and checks rebuilding `"cloth drape"` after 600 ticks reproduces its tick zero positions at tick 0. Zero new test functions and no docs page change.
- No configuration key, persisted record or migration is added, and `style.css` is unchanged.

**Carry-over findings:** none.
