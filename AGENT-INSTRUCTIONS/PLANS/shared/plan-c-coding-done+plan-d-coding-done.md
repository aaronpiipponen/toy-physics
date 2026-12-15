# Shared design: plan-c C1 and plan-d D1 (app state)

Pair: `plan-c-coding-done+plan-d-coding-done`. Held phases: plan-c `C1`, plan-d `D1`.
Both edit `mountApp` in `js/app.js` and the panel in `index.html`. Neither branch has
implemented its phase yet; both build on the identical starting tree.

## Target shape of `mountApp(document, hooks)` in `js/app.js`

App owns UI state only: paused flag, selected tool, selected preset. It never builds
worlds and never touches the world except the existing counter `update(world)`.

- Existing hooks unchanged: `hooks.onTogglePause(paused)`, `hooks.onReset()` with no
  arguments. Pause/Reset button wiring lines stay as they are.
- Plan-c addition: a `Drag` button (`data-tool="drag"`, id `drag-tool-button`) in the
  `tools` panel group. App keeps `selectedTool` (initial `"drag"`), sets
  `aria-pressed="true"` on the selected tool button and `"false"` on the others, and
  reports changes through the optional hook `hooks.onSelectTool?.(tool)`. Main uses
  that report to enable/disable the pointer drag.
- Plan-d addition: a labelled preset `<select id="preset-select">` in the separate
  `scenarios` panel group, listing every preset with the opening preset selected at
  page load. App reports changes through the optional hook
  `hooks.onPresetChange?.(presetName)` and does not rebuild anything itself.
- In `js/main.js` (plan-d): `onPresetChange` stores the preset name and rebuilds
  immediately (`createWorld(SEED, width, height)` plus that preset's `build`), so
  switching presets visibly rebuilds at once. `onReset()` rebuilds the same stored
  preset. The stored initial value is the opening preset (the entry selected in the
  select at load / first `PRESETS` entry), matching `createWorld`'s opening state.

## What each plan changes and may rely on

- Panel groups are disjoint: plan-c adds only the Drag button inside `tools`;
  plan-d adds only the preset select inside `scenarios`. If the merge conflicts,
  keep both controls, both hooks, and the unchanged Pause/Reset wiring.
- Each plan reaches this shape with its own resolution phase on its own branch,
  implementing only its own addition. The new hooks are optional, so neither plan's
  gates need the other plan's code before the release merge. Work that needs the
  other plan's landed code belongs to the release merge-resolution pass, not to a
  resolution phase.
- After the release merge, both hooks are present: tool selection drives plan-c's
  pointer drag, preset selection rebuilds through plan-d's `main.js` wiring, and
  Reset rebuilds the stored preset with `hooks.onReset()` unchanged.
