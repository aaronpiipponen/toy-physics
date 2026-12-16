# Report B: keyboard/pause-and-single-step

## Steps and results
- Step: 1. Open the playground and let the opening scene start moving.
  Result: pass
  Actual: Scene was animated, the button read "Pause", and the tick counter climbed (523 to 529 between successive reads).

- Step: 2. Click once on an empty part of the canvas, then press Space once.
  Result: pass
  Actual: Clicked an empty canvas point (640,400), pressed Space, and the button changed from "Pause" to "Play". Tick stopped at 1804.

- Step: 3. Watch the scene and tick counter for a few seconds without pressing anything.
  Result: pass
  Actual: Tick counter held at 1804 on successive screenshot/text reads and the scene stayed still; the button remained "Play".

- Step: 4. Press the Period key (".") once.
  Result: pass
  Actual: Tick advanced by exactly one, 1804 to 1805, while paused (button still "Play").

- Step: 5. Wait a few seconds, then press Period once more.
  Result: pass
  Actual: Tick held at 1805 while waiting, then advanced by exactly one to 1806 on the second Period press.

- Step: 6. Press Space once more.
  Result: pass
  Actual: Simulation resumed, button read "Pause" again, and tick climbed on its own (1806 to 2498 on the next read).

- Step: 7. Watch for a few seconds.
  Result: pass
  Actual: Tick continued climbing without further key presses (2498 to 2653 on the next screenshot read) and the scene remained animated.

## What works well
- Space toggles pause/play from canvas focus, with the button label updating to match (“Pause” while running, “Play” while paused).
- Period single-steps exactly one tick per press while paused, and does not resume continuous playback.
- Paused state is stable: the tick counter holds its value until an explicit step or resume.
