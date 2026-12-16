## Phase D1r - Preset select wiring (done)

**Status:** done.
**Depends on:** shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-coding-done+plan-d-coding-done.md`, plan-d addition and its `js/main.js` paragraph.

**Frozen contract:**
- `js/scenarios.js` exports `PRESETS`, a list of `{ name, build }`. The `Opening` entry's `build(world)` clears `world.particles`, `world.constraints` and `world.bodies`, then delegates to `createOpeningState(world)`, so `createWorld` plus `build` yields the opening scene once. Later phases append entries; `PRESETS[0]` stays `Opening`.
- `index.html` holds a `section.panel-group` with `data-group="scenarios"` containing a label `Preset` for select `#preset-select`. The options mirror `PRESETS` entry for entry by name, with `Opening` selected at page load.
- `mountApp(document, hooks)` in `js/app.js` reports a select change through the optional hook `hooks.onPresetChange?.(presetName)`, read from the select value at event time. Mount makes no such call. App state rebuilds nothing and touches no world apart from the counter `update(world)`.
- `js/main.js` stores the preset name (initially `PRESETS[0].name`), rebuilds at once on `onPresetChange` through `createWorld(SEED, width, height)` plus the preset `build` (unknown names raise `Unknown preset: <name>`), and rebuilds the stored preset on Reset. Page load builds the stored preset.
- Pause and Reset wiring keeps its two calls: `hooks.onTogglePause(paused)` and `hooks.onReset()` with no arguments.
- The `select` style in `style.css` mirrors the `button` rule value for value (font inherit, padding 6px 14px, border 1px solid #4a4c6b, radius 6px, colors #ececf2 on #2e3045). The Pause button is the nearest sibling for measurement only.
- All randomness comes from the seeded generator through the world seed. No build step, backend, dependency, external asset or absolute path.
