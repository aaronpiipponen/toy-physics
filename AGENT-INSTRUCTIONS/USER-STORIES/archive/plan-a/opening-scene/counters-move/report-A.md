# Report A: opening-scene/counters-move

## Steps and results
- Step: Open http://127.0.0.1:8911/ and inspect the page on arrival.
  Result: pass
  Actual: The canvas showed the opening scene immediately (two cloth grids, two strands and three white circles), with the readout `tick 501 bodies 3 particles 95 constraints 146` already visible. The three visible bodies match `bodies 3`; the cloth and strand geometry is present for the particle and constraint counts.

- Step: Observe the readout repeatedly while the scene plays.
  Result: pass
  Actual: The tick value advanced steadily (501, then 1447, later 5904) while `bodies 3`, `particles 95` and `constraints 146` stayed unchanged.

- Step: Click Pause and observe the readout.
  Result: pass
  Actual: The button changed to Play, and the tick counter held at 1964 between two screenshots.

- Step: Click Play and observe the readout again.
  Result: pass
  Actual: The button changed back to Pause and the tick counter advanced from 1964 to 2422 while the other counters stayed at 3, 95 and 146.

- Step: Click Reset.
  Result: pass
  Actual: The opening scene arrangement returned and the counters remained `bodies 3 particles 95 constraints 146` with the tick counting up again. The screenshot after Reset showed tick 456 because time elapsed before capture; an immediate tick-0 frame was not observable with the tool's latency.

## Improvements
- The three white circles in the opening scene sit partly below the bottom edge of the 1280x720 viewport, with two notably cut off. Adjusting their starting position or the view would let a first-time viewer see the complete bodies.

## What works well
- The readout is a single, clearly readable row with all four counters: tick, bodies, particles and constraints.
- The opening scene is present and animating as soon as the page opens; no blank or loading state was encountered.
- The tick counter accurately reflects play state: it advances while playing, holds while paused, resumes on Play, and restarts after Reset.
- The scene counters stayed stable across play, pause, resume and reset.
