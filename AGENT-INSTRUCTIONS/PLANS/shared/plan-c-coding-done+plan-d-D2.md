# Shared design: plan-c-coding-done+plan-d-D2

Overlap between plan-c's control work (interaction) and plan-d's D2 (save, load, export and import) on `js/app.js`, the panel in `index.html`, and the `mountApp` hooks and Pause button state.

## Target shape of the shared code

- **App state owner:** `js/main.js` keeps the module state: `world`, `selectedPreset` and `paused`; plan-c adds `selectedTool` and the toggle states when its controls land. `js/app.js` is a pure view adapter: it wires panel controls, reports user gestures through hooks, and exposes setters so `js/main.js` can reflect externally changed state in the DOM.
- **`mountApp(document, hooks)` return value:** returns a controller object instead of a bare update function. Core keys both plans rely on: `update(world)` and `setPaused(paused)`. plan-c adds `setSelectedTool(tool)` and `setToggle(name, on)` when its controls land; plan-d D2 adds only its own scenario hooks and controls.
- **One paused transition path:** `controller.setPaused(paused)` sets the Pause button label (`Pause` or `Play`) and `aria-pressed`, then calls `hooks.onTogglePause(paused)`. The Pause button click calls `setPaused(!paused)`. Every external source (plan-c keyboard pause, plan-d load restoring the saved paused state, later reduced-motion startup) calls the same `controller.setPaused(next)`. `js/main.js` keeps its `paused` flag only from `hooks.onTogglePause`. No second DOM sync and no second paused flag.
- **Reset contract:** `hooks.onReset()` rebuilds the selected preset and keeps the paused state; plan-c's keyboard reset calls the same hook.
- **Save and load:** a plan-d D2 load replaces `world`, leaves `selectedPreset` unchanged, clears `world.grab` and `world.recordedEvents` on the new world, and restores paused or playing only through `controller.setPaused(saved.paused)`. Existing hooks `onReset()`, `onTogglePause(paused)` and `onSelectPreset(name)` stay; plan-c's `onSelectTool(tool)` stays.

## What each plan changes

- **plan-c:** its resolution phase brings `js/app.js` and `js/main.js` on the plan-c branch to the controller core (`update`, `setPaused`, `setSelectedTool`) while keeping the C1 tool selection and pointer drag. Later plan-c phases add their controls and keyboard handling through the same controller and hooks.
- **plan-d:** its resolution phase brings `js/app.js` and `js/main.js` on the plan-d branch to the controller core (`update`, `setPaused`) while keeping the D1 preset select and rebuild path. D2 then adds save, load, export and import in the scenarios group and uses `controller.setPaused` on load.
- **Shared files at the release merge:** `js/app.js` is the union of controls in one `mountApp` with no second wiring path. `index.html` groups stay disjoint: the `scenarios` group holds the preset select and D2's save/load/export/import controls; the `tools`, `camera` and `toggles` groups hold plan-c's controls; `#pause-button` stays in `toggles` with `aria-pressed`. `js/main.js` has one world-rebuild path (D1), one load path (D2), and the drag's `getWorld()` closure (C1) returning the current `world` variable so drag survives reset and load.

## What each may rely on

- **plan-d D2** may rely on the controller's `update` and `setPaused`, on `hooks.onTogglePause(paused)` being the single paused-change notification, and must not touch the `tools`, `camera` or `toggles` groups or add another paused DOM sync.
- **plan-c C2 and C3** may rely on the same controller shape and hooks, and must not touch the `scenarios` group or the load-time world replacement.
- Each branch implements the controller core in its own branch so each passes its own checks; the release merge takes the union resolved by this design.
