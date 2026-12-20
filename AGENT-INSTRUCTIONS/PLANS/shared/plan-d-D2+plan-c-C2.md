# Shared design: plan-d-D2+plan-c-C2

Pair: plan-d (held phase D2) and plan-c (held phase C2). Both branches stay separate; the
release merge combines them.

## Target shape of the shared code

- `js/app.js` has one `mountApp(document, hooks)` owning all control-panel wiring. Each plan adds
  only the listeners for its own controls and never renames, moves or removes another plan's
  controls. The combined header is:
  `// HUD counters and control panel wiring. An on toggle or a selected tool carries aria-pressed="true".`
  The combined hooks shape is:
  `{ onReset(), onTogglePause(paused), onPresetChange(name), onSave(name), onLoad(name), onExport(), onImport(file), onToolChange(tool), onPan(direction), onZoom(direction) }`.
  A branch invokes only hooks for controls present on that branch; the release merge supplies
  every hook in `js/main.js`.
- `mountApp(document, hooks)` returns `{ update(world), setPaused(paused) }`. `update(world)`
  keeps its current counter-writing behavior. `setPaused(paused)` updates the internal paused
  flag, the Pause/Play text and the Pause button's `aria-pressed` without calling
  `onTogglePause`; `onTogglePause` still fires only on Pause button clicks.
- `js/main.js` calls `controls.update(world)` and, where a load or import restores a paused or
  playing state, calls `controls.setPaused(paused)`. The combined target has plan-c's
  `sizeCanvas()` returning CSS-pixel `{ width, height }` while backing the canvas at the device
  ratio; all world creation uses `view.width, view.height`. It keeps D1's single
  `buildPreset(name)` path for page load, preset change and Reset. A D2 load or import replaces
  `world` without changing `selectedPreset`, clears grab and recorded events, leaves camera and
  tool unchanged, and syncs pause through `controls.setPaused`. Plan-c's camera, tool, pointer
  drag, resize fit (`fitBodiesInWorld`) and `drawWorld(ctx, world, view.width, view.height, camera)`
  wiring stays in place.
- `index.html` groups are disjoint: plan-c owns only the `tools` and `camera` groups; plan-d owns
  the `scenarios` group and the readout. Neither plan changes the other's group.
- `check.mjs` stays one script. Each plan appends its own imports and assertion blocks with unique
  local names, leaves the existing baseline intact, adds zero new test functions and keeps one
  final `console.log("ok")`.

## What each plan changes and may rely on

- **plan-d resolution phase D2r (now):** on the plan-d branch, `js/app.js` returns
  `{ update, setPaused }` with the combined header and `setPaused` behavior, keeping D1 preset
  selection, Pause and Reset; `js/main.js` calls `controls.update(world)`. No save, load, export,
  import or sizing change. It may rely only on the mountApp controls shape agreed here.
- **plan-c resolution phase C2r (now):** on the plan-c branch at C1 state, `js/app.js` returns
  `{ update, setPaused }` with the combined header and `setPaused` behavior, keeping C1 Drag,
  Pause and Reset; `js/main.js` calls `controls.update(world)`. No feature change. It may rely
  only on the mountApp controls shape agreed here.
- **plan-d D2 (freshly detailed after D2r):** adds scenario save/load/export/import controls in the
  `scenarios` group, wires `onSave`, `onLoad`, `onExport`, `onImport` in `js/app.js`, adds storage
  and serialization in `js/scenarios.js` and `js/world.js`, and wires the handlers and paused-state
  restore in `js/main.js`. It does not touch tool or camera controls. Until the release merge it
  uses its own branch's existing sizing and preset path.
- **plan-c C2 (freshly detailed after C2r):** adds tool and camera controls in the `tools` and
  `camera` groups, wires `onToolChange`, `onPan`, `onZoom` in `js/app.js`, and adds the sizing,
  camera, tool, pointer-drag, resize-fit and draw wiring in `js/main.js` using
  `controls.update(world)`. It does not add or move scenario controls or hooks. Until the release
  merge it does not have D1's preset path.
- **Release merge resolution:** combines both branches into the target shape above. In
  particular, `js/main.js` must combine D1's `buildPreset(name)` with C2's `sizeCanvas()` returning
  `view = { width, height }` (world creation uses `view.width, view.height`) and supply the full
  hooks object and `controls.update`/`controls.setPaused`; `js/app.js` combines both listener sets
  and all hooks; `check.mjs` keeps both plans' new blocks and one final `ok`. Textual conflicts in
  `js/app.js`, `js/main.js`, `index.html` and `check.mjs` are resolved by this union.
