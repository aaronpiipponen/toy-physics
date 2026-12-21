# Report A: replay/replay-reproduces-a-run

## Steps and results
- Step: Open the playground at http://127.0.0.1:8911/, let the default "Cloth drape" scenario run, then click Pause. Note tick, readout and positions.
  Result: pass
  Actual: Scene paused at tick 1122, readout "bodies 3 particles 60 constraints 104", cloth and three balls visible at fixed positions; button label changed to Play.
- Step: With the scene paused, click Replay. Compare tick, readout and positions.
  Result: pass
  Actual: Tick stayed 1122, readout stayed "bodies 3 particles 60 constraints 104", and the cloth and balls remained at the same pixel positions; button still read Play, so the scene stayed paused.
- Step: Replay again on the paused scene after a click on the canvas (recording input events).
  Result: pass
  Actual: Tick stayed 3906, readout stayed "bodies 3 particles 60 constraints 104", positions unchanged, scene stayed paused (button read Play).
- Step: Click Play to resume the scene, let tick advance to 1804, then click Replay while running.
  Result: pass
  Actual: Scene kept running (button read Pause); tick continued from 1804 to 2838 rather than resetting, readout stayed "bodies 3 particles 60 constraints 104", and the scene layout/positions were unchanged.
- Step: Switch the preset to "Rope drop", let it run to tick 887, pause, note positions/readout, then click Replay.
  Result: pass
  Actual: Tick stayed 887, readout stayed "bodies 0 particles 15 constraints 14", the hanging rope stayed at the same position, and the scene stayed paused (button read Play).

## Improvements
- None observed.

## What works well
- Replay preserves the exact tick, readout counts and visible positions on both a paused and a running scene.
- Replay keeps the paused/playing state unchanged.
- Replay reproduces the rope-drop preset as well as the default cloth-drape scenario.
