# Report A: watch-the-opening-scene/readout-advances-while-running

## Steps and results
- Step: Open http://127.0.0.1:8912/ and inspect the opening view.
  Result: pass (readout); fail (opening-scene framing)
  Actual: The header shows `tick 543 bodies 3 particles 60 constraints 104`. The dark canvas shows a 10-by-6 cloth grid and three solid pale circles. No floor line is visible, and the circles sit near the bottom edge of the viewport.
- Step: Observe the readout again after the scene has continued running.
  Result: pass
  Actual: The tick counter advanced on its own from 543 to 1412 and later to 2375, while bodies stayed 3, particles stayed 60, and constraints stayed 104.
- Step: Click Pause and take two screenshots without changing anything.
  Result: pass
  Actual: The button changed to Play, and the readout stayed fixed at `tick 2375 bodies 3 particles 60 constraints 104` on both screenshots.
- Step: Click Reset while paused.
  Result: pass
  Actual: The button remained Play, the readout became `tick 0 bodies 3 particles 60 constraints 104`, and the three circles returned to their initial positions around the cloth.
- Step: Click Play and check the readout at several intervals.
  Result: pass
  Actual: The tick counter advanced from 0 to 544, then 728, then 850 and beyond; the other counters remained 3, 60, and 104.
- Step: Compare the counters with the canvas.
  Result: pass
  Actual: Three pale circles match bodies 3; the cloth has 10 columns by 6 rows of particles (60 particles) and 104 constraints, matching the readout.
- Step: Compare the canvas with the described opening scene.
  Result: fail
  Actual: There is no visible floor line. Once the scene settles, the circles reach the bottom of the viewport and are partially cut off; the floor line appears to lie below the visible canvas.

## Bugs
### Floor line is not visible and settled circles are clipped at the bottom edge
- Steps: Open http://127.0.0.1:8912/ and let the scene run for a few hundred ticks (or open with tick near 0 and click Play).
- Expected: The canvas shows three solid pale circles above a visible floor line.
- Actual: No floor line is visible at any point. After the scene runs, the circles sit at the very bottom of the 1280x720 viewport, with the larger circles partially cut off by the bottom edge.

## Improvements
- Reserve a fixed width for the tick readout so the Pause/Reset buttons do not slide horizontally when the tick digit count changes (observed x=448 at tick 0, x=466 at tick 543, and x=475 at tick 1412).
- Mirror the counters outside the canvas (for example, as accessible page text), since `tester_browser_text` reports no body text even though the readout is visible in the canvas.

## What works well
- The tick counter advances on its own while running, freezes at 2375 when paused, and resets to 0 when Reset is clicked.
- Bodies, particles, and constraints consistently read 3, 60, and 104 across running, paused, and reset states, and match the visible circles and cloth grid.
- Pause/Play and Reset controls update their labels and act immediately.
