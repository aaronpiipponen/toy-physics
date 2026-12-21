# Report A: opening-scene/watch-counters

## Steps and results
- Step: Open `http://127.0.0.1:8912/` and inspect the page.
  Result: pass
  Actual: The readout across the top is visible and shows `tick 437 bodies 3 particles 138 constraints 225`. Pause and Reset buttons are present and the opening scene is already running.
- Step: Observe the readout again without changing anything.
  Result: pass
  Actual: The tick counter advanced from `437` to `683`; `bodies 3`, `particles 138` and `constraints 225` stayed constant while the scene ran.
- Step: Click `Pause`.
  Result: pass
  Actual: The button changed to `Play` and the readout showed `tick 967 bodies 3 particles 138 constraints 225`. A later observation showed the same `tick 967`, so the tick count stopped and the other counters remained correct.
- Step: Click `Play`.
  Result: pass
  Actual: The button changed back to `Pause`, the scene resumed moving, and the tick counter advanced from `967` to `1439`.
- Step: Click `Reset` while running.
  Result: pass
  Actual: The scene returned to its opening layout and the tick counter restarted, reading `tick 472` on first observation and `728` on the next, so it was counting up again from the reset; `bodies 3`, `particles 138` and `constraints 225` remained unchanged.
- Step: Click `Pause`, then click `Reset`.
  Result: pass
  Actual: The scene returned to the opening layout with `tick 0 bodies 3 particles 138 constraints 225` and stayed paused with the button showing `Play`.
- Step: Click `Play` after the paused reset.
  Result: pass
  Actual: The scene resumed from the opening layout, the button changed to `Pause`, and the tick counter advanced to `tick 518` while the other counters stayed at `bodies 3 particles 138 constraints 225`.

## Improvements
- The readout is drawn on the canvas, so the page's visible text/DOM exposes nothing; the page body reported no text. Exposing the counters as accessible text would help assistive technology and text-based inspection.

## What works well
- The readout is clearly visible at the top with all four labelled counters.
- The tick counter updates continuously while the scene runs, and the other counters accurately describe the opening scene.
- Pause/Play toggles cleanly: pausing freezes the tick count and resuming continues it.
- Reset restores the opening scene and restarts the tick counter, both while running and while paused.
