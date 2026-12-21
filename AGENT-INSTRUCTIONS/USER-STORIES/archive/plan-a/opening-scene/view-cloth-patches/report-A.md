# Report A: opening-scene/view-cloth-patches

## Steps and results
- Step: Open http://127.0.0.1:8912/ and screenshot the opening scene.
  Result: pass
  Actual: The page loaded straight into the running scene (tick counter advancing, 3 bodies / 138 particles / 225 constraints) with a control bar (Pause, Reset) and the dark canvas below.
- Step: Confirm both cloth patches are clearly drawn as two separate hanging grids.
  Result: pass
  Actual: Two distinct cloth lattices are visibly drawn: an upper grid spanning roughly x 120–372, y 111–251 and a lower grid spanning roughly x 120–372, y 314–451, separated by a clear vertical gap. Each is a regular 10×8 grid with purple vertex dots and light edges, top row pinned horizontally, lower rows deformed into a hanging shape.
- Step: Watch the patches while the scene runs to confirm they stay intact.
  Result: pass
  Actual: Sampled at ticks 437, 1053, 1617, after Reset at tick 458, then 1763 and 5017 (about 100 s of running scene). Both grids remained whole regular lattices throughout — no torn edges, detached vertices, stretching artifacts or collapse.
- Step: Confirm the patches visibly move in the wind while the scene runs.
  Result: fail
  Actual: Across every sample over the whole observation (ticks 437 to 5017, including after Reset), both cloth patches stayed in the same leaned-right pose at the same pixel positions (corner coordinates constant within ~1–2 px). No swaying or other visible wind-driven motion occurs; only the tick counter changes. (Interpretation: I read "visibly move in the wind while the scene runs" as motion over time, not a static one-time deflection.)

## Bugs
### Cloth patches do not visibly move in the wind
- Steps: Open http://127.0.0.1:8912/, let the scene run (or click Reset), then compare the cloth patches' positions in screenshots taken at ticks 437, 1053, 1617, 458 (post-Reset), 1763 and 5017.
- Expected: Both cloth patches visibly sway or move in the wind while the scene runs.
- Actual: Both patches remain frozen in the same right-leaning pose for the whole ~100 s observation (identical corner positions within ~1–2 px); the scene only updates the tick counter. The wind gives at most a fixed lean and produces no continuous visible movement.

## Improvements
- Make the wind dynamic (e.g. an oscillating force or occasional gusts) with enough amplitude that the cloth patches visibly move while the scene runs; a static equilibrium lean reads as a frozen scene.

## What works well
- The opening scene starts running immediately with no configuration, and the counter updates steadily.
- Both cloth patches are clearly, separately rendered as regular hanging grid lattices with visible nodes and edges, visually distinct from the rope and the three circles.
- The cloth patches remain intact and stable over time, with no tearing or numerical blow-up.
