# Shared design: pair plan-d-coding-done+plan-c-C2

Overlap between plan-d's implemented D3 work (replay, scenario controls, controller setters,
`check.mjs` blocks) and plan-c's active C2 work (tools, camera, DPR viewport, touch) on
`js/main.js`, `js/app.js`, `js/events.js`, `index.html` and `check.mjs`.

Earlier shared designs stay in force: `plan-c-coding-done+plan-d-D2.md`,
`plan-e-coding-done+plan-d-D3.md`, `plan-b-coding-done+plan-d-D3.md`,
`plan-e-coding-done+plan-c-C2.md`, `plan-e-coding-done+plan-c-coding-done.md` and
`plan-a-coding-done+plan-c-C2.md`.

## Branch state the design starts from

- **plan-d** is at `70c14e2` on branch `plan-d`: D3 is implemented (`applyReplayEvents` in
  `js/events.js`; `replayScenario(record, width, height, targetTick)` in `js/scenarios.js`;
  `runPreset`, `replayEvents`, `replayCursor`, `onReplayScenario()` and the replay step in
  `js/main.js`; `#replay-button` directly after `#reset-button`; `setSlots` and
  `setScenarioMessage` in `js/app.js`; `savedPreset` = `Opening` serialization fixture and the
  replay assertion `replayLive`/`replayLoose`/`replayRecord`/`replayed` in `check.mjs`;
  `docs/scenarios.md`). Its `sizeCanvas()` returns nothing, its world uses
  `canvas.width`/`canvas.height`, its controller returns
  `{ update, setPaused, setSlots, setScenarioMessage }` with four-counter `update(world)` and
  numeric `accumulator`, and mount calls `setPaused(false)` once.
- **plan-c** is at `6515d5e`: C2r5 is done (no-code contract) and C2 is active/detailed at
  `phases/C2-tools-camera-and-touch.md`. Its branch has no plan-d code. C2 will add
  `js/camera.js`, the `addBody`/`addCloth`/`erase` event cases, `createPointerTools` in
  `js/interaction.js`, the five-argument `drawWorld` in `js/render.js`, the viewport/DPR/camera
  path in `js/main.js`, tool and camera button wiring in `js/app.js`, tool/camera buttons and
  `touch-action: none` on `#scene`, and its check blocks.

## Target shape at the release merge

### App controller (`js/app.js`)

- `mountApp(document, hooks)` returns the union controller
  `{ update, setPaused, setSelectedTool, setSlots, setScenarioMessage }`: plan-e's six-counter
  `update(world, stepMs, fpsRate)` and `update`/`setPaused` body at the full release merge,
  plan-c's `setSelectedTool`, plan-d's `setSlots` and `setScenarioMessage`.
- One paused path: `setPaused(paused)` normalizes `Boolean`, writes the Pause label
  `Pause`/`Play` and `aria-pressed`, then calls `hooks.onTogglePause(nextPaused)`. Mount calls
  `setSelectedTool(null)` once and `setPaused(initialPaused)` once (plan-e's reduced-motion value
  at the full release merge); there is only that one `hooks.onTogglePause` mount call. Pause click
  stays aria-derived.
- One tool sync: `setSelectedTool(tool)` writes tool-button `aria-pressed` true only for the
  button whose `data-tool === tool`; the `[data-group="tools"] button` click loop calls
  `hooks.onSelectTool(pressed ? null : toolButton.dataset.tool)`.
- One camera loop: `[data-group="camera"] button` clicks call
  `hooks.onCameraAction(cameraButton.dataset.cameraAction)`.
- Hooks union: `onReset`, `onSelectPreset`, `onTogglePause`, `onSaveScenario`,
  `onLoadScenario`, `onExportScenario`, `onImportScenario`, `onReplayScenario`,
  `onSelectTool`, `onCameraAction`.
- Plan-d's preset select, Reset, Replay, save/load/export/import and `#scenario-message`
  wiring stays in the same `mountApp`, in one wiring path; plan-c's tool/camera wiring is the
  only other loop. On plan-d's branch alone the controller stays as implemented; on plan-c's
  branch alone C2 keeps its own controller with `setSelectedTool` and the single mount
  `setPaused(false)` per C2r2.

### State owner and frame loop (`js/main.js`)

- One module state owner at merge: plan-c's `viewport = sizeCanvas()` returning
  `{ width, height, dpr }`, `camera = createCamera()`, `selectedTool`, `pointerTools =
  createPointerTools(canvas, () => world, () => camera, () => viewport)`; plan-d's
  `selectedPreset`, `world`, `paused`, `lastTime`, `accumulator`, `runPreset`, `replayEvents`,
  `replayCursor`; and plan-e's `clock`/`stepStats`/`fps` at the full release merge. Plan-c's
  numeric accumulator/clock is the one accumulator.
- **Viewport discipline:** every path that needs new viewport dimensions assigns
  `viewport = sizeCanvas()` before reading `viewport.width`/`viewport.height`: initial startup,
  `rebuild()`, `applyScenario()`, `onReplayScenario()` and the resize listener. No bare
  `sizeCanvas()` followed by `canvas.width`/`canvas.height` remains in the merged tree; after
  C2, `canvas.width`/`canvas.height` are DPR backing-store pixels, never world dimensions.
- `rebuild()` is the one preset rebuild path (initial load, Reset, preset selection):
  `viewport = sizeCanvas()`, find `selectedPreset` in `PRESETS` (throw `unknown preset: <name>`
  when absent), `world = createWorld(SEED, viewport.width, viewport.height)`,
  `preset.build(world)`, `accumulator = 0`, `runPreset = selectedPreset`, `replayEvents = []`,
  `replayCursor = 0`, `controller.setScenarioMessage("")`.
- `onReset()` calls `rebuild(); resetCamera(camera);` — `resetCamera` runs only there.
- `applyScenario(data)` does `viewport = sizeCanvas()`, validates through
  `deserializeScenario(data, viewport.width, viewport.height)`, replaces `world`, sets
  `accumulator = 0`, `runPreset = null`, `replayEvents = []`, `replayCursor = 0`, restores paused
  only through `controller.setPaused(loaded.paused)` and clears the message. It leaves
  `selectedPreset`, `camera` and `selectedTool` unchanged; a validation throw leaves the live
  world, paused state, `runPreset`, queue, accumulator, camera and tool untouched.
- `onReplayScenario()` keeps D3's behavior with the viewport: when `runPreset === null` it shows
  `Reset the scenario before replaying.` through `controller.setScenarioMessage(...)` (the
  existing `role="alert"` element, never a browser dialog) and changes nothing; otherwise it
  builds `record = { seed: world.seed, preset: runPreset, events: applied + pending }` with
  applied `world.recordedEvents` copies followed by `replayEvents.slice(replayCursor)` copies,
  does `viewport = sizeCanvas()`, replaces `world` with
  `replayScenario(record, viewport.width, viewport.height, 0)`, sets `replayEvents =
  record.events`, `replayCursor = 0`, `accumulator = 0`, clears the message, and leaves
  `paused`, `camera`, `selectedTool` and `runPreset` unchanged.
- `onSelectTool(tool)` sets `selectedTool = tool`, calls `pointerTools.setTool(selectedTool)`
  and `controller.setSelectedTool(selectedTool)`.
- `onCameraAction(action)` calls `dispatchCameraAction(camera, action, viewport)`.
- Resize listener: `viewport = sizeCanvas(); resizeWorld(world, viewport.width, viewport.height);`.
- Startup keeps plan-d's `rebuild(); controller.setSlots(listSlotNames());` after `mountApp`,
  with `viewport`/`camera`/`pointerTools` created before hooks run.
- Frame loop: inside the fixed-tick step loop before each `stepWorld(world)`, run
  `replayCursor = applyReplayEvents(world, replayEvents, replayCursor);` (at the full plan-e
  merge, inside `advanceClock`'s timed step callback). After stepping, clear the backing store
  under the identity transform, set the DPR transform, call
  `drawWorld(ctx, world, viewport.width, viewport.height, camera)`, and finish with
  `controller.update(world)` on plan-d/plan-c branches (`controller.update(world,
  stepStats.stepMs, fps)` at the full plan-e merge).
- Plan-d's branch alone keeps its current `canvas.width`/`canvas.height` main and no camera or
  tools; plan-c's branch alone keeps its C2 main and no replay/scenario state.

### Events (`js/events.js`)

- Union in `applyEvent`: plan-c's `addBody`, `addCloth` and `erase` cases (with their private
  helpers such as `findTarget`) beside plan-d's `recordEvent`, `applyEvent` and
  `applyReplayEvents(world, events, cursor)`.
- `applyReplayEvents` stays generic: it calls `recordEvent` for each due event at the current
  tick with no type switch, so `addBody`, `addCloth` and `erase` events replay automatically at
  their ticks.
- Event record shapes stay `{ tick, type, point }` for `addBody`/`addCloth` and
  `{ tick, type, targetId }` for `erase`.

### Panel and styles (`index.html`, `style.css`)

- Plan-e's panel wrapper, visible `Readout` label, six counters and `.panel-label` spans per
  existing shared designs at the full release merge.
- `tools` group holds plan-c's Drag, Add body, Add cloth and Erase buttons; `camera` group holds
  plan-c's six camera buttons; `toggles` holds Pause; `scenarios` holds plan-d's controls in
  plan-d's order with Replay directly after Reset (Preset label/select, Reset, Replay, slot
  label/input/Save, Saved slots label/select/Load, Export, Import label/input, scenario-message).
- Plan-d's `<label for>` controls keep their accessible names; `#scenario-message` stays the one
  alert surface. Plan-c's only CSS change is `touch-action: none` on `#scene`; plan-d adds no
  CSS and plan-c adds no plan-d controls on its branch.

### Checks (`check.mjs`)

- One top-level script with no test functions. Merged content is the union of the shared starting
  assertions once, plan-b/plan-a/plan-e blocks per existing designs, plan-d's preset/reset,
  `Opening` serialization fixture and replay block (`replayLive`, `replayLoose`, `replayRecord`,
  `replayed`), and plan-c C2's camera, erase-lookup and add/erase event blocks. No assertion or
  expected value is deleted or weakened; independent worlds stay isolated; the merged line-1
  header names all covered checks.
- Plan-c C2's new top-level names must not collide with plan-d's existing identifiers or import
  bindings: `snapshot`, `first`, `second`, `ids`, `rng`, `a`, `b`, `outline`, `grabbed`, `body`,
  `point`, `constraintCount`, `pinned`, `loose`, `unknownThrew`, `presetNames`, `buildPreset`,
  `stress`, `resetPreset`, `built`, `tickZero`, `rebuilt`, `savedPreset`, `savedWorld`,
  `transientTarget`, `savedRecord`, `savedParticleIds`, `parsedRecord`, `loadedWorld`,
  `badRecordCases`, `scenarioRecord`, `loadedScenario`, `missingPaused`, `pausedThrew`,
  `badPausedThrew`, `replayLive`, `replayLoose`, `replayRecord`, `replayed`, and the imports
  `createRng`, `createWorld`, `stepWorld`, `SEED`, `serializeWorld`, `deserializeWorld`,
  `bodyOutline`, `recordEvent`, `applyEvent`, `PRESETS`, `serializeScenario`,
  `deserializeScenario`, `replayScenario`, `applyReplayEvents` (plus plan-c's existing names).
  The release merge pass may rename a colliding name inside one block without touching
  assertions. Plan-d D3 adds no further top-level names.

## What each plan changes and merge-only work

- **plan-d resolution phase (`D3r4`, no-code contract, title "Shared replay, tools and camera
  contract"):** confirms plan-d's branch at its landed D3 head matches this design, records the
  target contract and assigns all merge-only work to the release merge-resolution pass: the
  viewport substitution in rebuild/applyScenario/onReplayScenario/resize, the merged frame loop
  and controller, the events union and the check union. It changes no repository file and makes
  no branch commit; gates run on the unchanged head.
- **plan-c resolution phase (`C2r6`, no-code contract, same title):** confirms plan-c's branch
  (`6515d5e`) has no plan-d code and C2's detail is compatible with this design, records the
  contract, and leaves C2 to be re-detailed fresh after C2r6. It changes no repository file and
  makes no branch commit; fast gate and read-only branch confirmation only (no browser-load
  gate).
- **Release merge (not either resolution phase):** integrates both branches into the target
  shapes above, including cross-branch verification that D3 rebuild/apply/replay use
  `viewport.width`/`viewport.height`, replay applies `addBody`/`addCloth`/`erase` events, and the
  merged `check.mjs` union passes.

## What each may rely on

- Plan-d's D3 work stays as implemented on its branch; after merge it relies on C2's
  `viewport = sizeCanvas()` and `resizeWorld` and on the merged controller/panel/check target.
- Plan-c's C2 works from its own branch without plan-d code; after merge it relies on plan-d's
  scenario hooks/setters and replay queue sitting inside the same controller/state/panel, with
  `applyReplayEvents` generic over C2's events.
