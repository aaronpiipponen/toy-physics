# Report A: control-playback/read-moving-counters

## Steps and results
- Step: Opened the page at http://127.0.0.1:8911/ and read the fixed readout above the canvas.
  Result: pass
  Actual: The canvas draws a fixed readout at the top left reading `tick 603  bodies 3  particles 60  constraints 104` — four labelled counters, legible over the scene.
- Step: Watched the readout while the scene ran without touching anything.
  Result: pass
  Actual: Successive screenshots showed `tick 603`, then `tick 981`; bodies stayed `3`, particles `60`, constraints `104`. The tick counter advances continuously while the scene runs.
- Step: Clicked the `Pause` button.
  Result: pass
  Actual: The button changed label from `Pause` to `Play`; two screenshots separated in time both showed `tick 1641` unchanged, and the bodies hung still. The scene stopped and the tick counter stopped with it.
- Step: Pressed the `p` key while paused.
  Result: pass
  Actual: The button label changed back to `Pause`; the next screenshot showed `tick 2184`, so the P key resumed playback and the tick counter resumed advancing.
- Step: Pressed the `p` key again while running.
  Result: pass
  Actual: The button label changed to `Play` (paused state), matching the Pause button's paused state.
- Step: Pressed the `.` key twice while paused.
  Result: pass
  Actual: Tick went `1641` → `1642` after the first press and `1642` → `1643` after the second, exactly one tick per press; bodies/particles/constraints unchanged.
- Step: Clicked `Play` (resume via button).
  Result: pass
  Actual: Button returned to `Pause` and the tick counter advanced again (`tick 2748` on the next capture).
- Step: Clicked the `Reset` button while paused.
  Result: pass
  Actual: The opening scene was rebuilt (cloth grid with the three balls in their initial positions beside/above the cloth) and the counters restarted: `tick 0  bodies 3  particles 60  constraints 104`. Playback stayed paused at `tick 0` (button still `Play`).
- Step: Pressed the `r` key while paused at `tick 2`.
  Result: pass
  Actual: The opening scene was rebuilt and the counters restarted to `tick 0`, bodies 3, particles 60, constraints 104; the paused state was kept.
- Step: Pressed `r` while running, and clicked `Reset` while running.
  Result: pass
  Actual: Each rebuilt the opening scene and restarted the tick from 0, then playback continued from that reset (next captures showed tick `576` and `608` respectively with the rebuilt scene falling again).

## Improvements
- The controls row reflows width with the readout text: the buttons jump horizontally and `Collision shapes` moves between the first and second row as the tick string changes length (e.g. button `Drag` at x≈448 when the readout shows `tick 0`, x≈466 at `tick 576`, x≈475 at `tick 2748`). Reserving a fixed width for the readout would keep the toolbar still while playback runs or resets.
- Reset while paused leaves the simulation paused at `tick 0` (button shows `Play`). This is coherent and was not contradicted by the story, but the story says "rebuilds the opening scene and restarts the counters" without saying whether playback should resume; worth stating explicitly.

## What works well
- The readout is always visible in a fixed spot above the canvas and the four labels (`tick`, `bodies`, `particles`, `constraints`) stay legible against the scene.
- Pause/Play button and the P key stay in sync with each other in both directions.
- The `.` key steps exactly one tick per press while paused, with no drift.
- Both Reset and the R key restore the exact opening state (initial body positions and counters) whether paused or running, and the running case resumes cleanly from tick 0.
