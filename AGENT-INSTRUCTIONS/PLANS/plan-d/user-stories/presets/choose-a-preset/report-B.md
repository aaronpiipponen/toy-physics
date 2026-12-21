# Report B: presets/choose-a-preset

## Steps and results
- Step: Open the playground page at http://127.0.0.1:8911/
  Result: pass
  Actual: A scene was already animating on the canvas. Preset showed Opening; the readout showed tick 1170, bodies 3, particles 60 and constraints 104 (positive). The tick climbed on subsequent screenshots.
- Step: Choose Cloth drape in the Preset list
  Result: pass
  Actual: Preset showed Cloth drape; readout showed tick 636 (restarted, later 1698), bodies 0, particles 80 (at least 60), constraints 142 (positive). The canvas shows a hanging cloth sheet pinned along its top row in the upper part of the scene (10 columns by 8 rows). The sheet looked identical at tick 0 (paused) and at ticks 636 and 1698, so a falling/swaying motion was not observable; it appears in equilibrium from tick 0.
- Step: Choose Rope drop in the Preset list
  Result: pass
  Actual: Preset showed Rope drop; readout showed tick 662, bodies 0, particles 15 (between 12 and 16), constraints 14 (positive). The canvas showed a single narrow vertical rope of particles.
- Step: Choose Ball rain in the Preset list
  Result: pass
  Actual: Preset showed Ball rain; readout showed tick 634, bodies 24, particles 0, constraints 0. Circles were visible along the bottom of the scene (the initial fall was not captured because of tool latency, but the scene was animating and the tick restarted near 0).
- Step: Choose Stack corner in the Preset list
  Result: fail
  Actual: Preset showed Stack corner; readout showed tick 866, bodies 25, particles 0, constraints 0 (tick later climbed to 2710 and 5654). The canvas showed only a single row of 5 circles in the lower-left corner, not a five-by-five stack; the remaining 20 circles were not visible. When paused and Stack corner was re-selected, the tick-0 view showed the full 5-by-5 stack; after running, it collapsed and only 5 circles remained visible.
- Step: Choose Stress in the Preset list
  Result: pass
  Actual: Preset showed Stress; readout showed tick 674, bodies 2000, particles 0, constraints 0. At tick 0 the canvas was filled with thousands of small circles (falling); after settling they formed a dense band along the bottom. Clicking Pause changed the button to Play and paused the scene; clicking Play resumed it, so panel controls responded while the scene kept animating.
- Step: Choose Opening in the Preset list again
  Result: pass
  Actual: Preset showed Opening; readout showed tick 692, bodies 3, particles 60, constraints 104 (same constraints count as step 1). The opening cloth patch and three circles returned looking as at page load, and the tick climbed afterwards.

## Bugs
### Stack corner collapses and 20 of 25 circles disappear from view
- Steps: Choose Stack corner in the Preset list and let the scene run (alternatively pause, select Stack corner to see the tick-0 5-by-5 stack, then Play).
- Expected: A five-by-five stack of 25 circles in the lower-left corner settles together and remains visible.
- Actual: At tick 0 the full 5-by-5 stack is drawn, but after running only a single row of 5 circles is visible in the lower-left corner (observed at ticks 526, 866, 2710 and 5654). The other 20 circles are no longer drawn, although the readout still reports 25 bodies.

## Improvements
- Cloth drape starts already hanging vertically at tick 0 and is unchanged at ticks 636 and 1698, so the story's fall and sway are not visible; starting from a non-equilibrium shape or documenting the resting hang would match the expected behaviour better.

## What works well
- Preset switching updates the readout immediately and the counts matched the story for Cloth drape (0/80/142), Rope drop (0/15/14), Ball rain (24/0/0), Stress (2000/0/0) and Opening (3/60/104).
- The tick restarted near 0 and climbed after every preset selection.
- Stress handled 2000 bodies while Pause and Play still responded.
- Returning to Opening restored the same readout (3 bodies, 60 particles, 104 constraints) and visual layout as at page load.
