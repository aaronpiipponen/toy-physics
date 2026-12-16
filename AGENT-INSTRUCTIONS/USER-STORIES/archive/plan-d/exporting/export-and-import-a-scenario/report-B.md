# Report B: exporting/export-and-import-a-scenario

## Steps and results
- Step: 1. Open the playground on the Opening scene and note its counters (3 bodies, 60 particles, 104 constraints) and that the tick is rising.
  Result: pass
  Actual: Opening cloth scene running; counters showed 3 bodies, 60 particles, 104 constraints, and the tick rose from 520 to 642 between text reads. Pause button was shown.

- Step: 2. Upload the provided `imported-scenario.json` file through the Import control.
  Result: pass
  Actual: Status area read `imported scenario`; counters showed tick 120, 2 bodies, 4 particles, 3 constraints. Screenshot showed the Opening cloth replaced by a short hanging rope on the left with two circles nearby.

- Step: 3. Watch the imported scene without pressing anything.
  Result: pass
  Actual: Scene stayed still across later reads/screenshot, tick stayed at 120, and the button read `Play` (paused, as saved).

- Step: 4. Press Export.
  Result: pass
  Actual: Status area read `exported scenario`; scene and counters were unchanged (tick 120, 2 bodies, 4 particles, 3 constraints, still Play). The browser tooling does not surface the downloaded filename in page state, so the `scenario.json` download itself could not be directly observed beyond the Export click completing without error and producing the expected status.

- Step: 5. Choose Ball Rain from the Preset menu, then upload `imported-scenario.json` through the Import control again.
  Result: pass
  Actual: Ball Rain loaded (tick 0, 60 bodies, 0 particles, 0 constraints, many circles). After re-upload, status returned to `imported scenario` and the same imported rope scene returned with tick 120, 2 bodies, 4 particles, 3 constraints, still paused (`Play`).

## What works well
- Import correctly restores tick, bodies, particles, constraints and paused state from the saved file, both times.
- Export updates the status to `exported scenario` without disturbing the current scene.
- Re-import after switching presets reliably replaces the Ball Rain scene with the imported rope scene.
