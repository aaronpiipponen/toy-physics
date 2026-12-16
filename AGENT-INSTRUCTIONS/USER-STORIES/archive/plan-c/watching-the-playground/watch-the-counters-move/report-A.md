# Report A: watching-the-playground/watch-the-counters-move

## Steps and results
- Step: Opened http://127.0.0.1:8911/ in a fresh browser tab without pressing anything to start the scene, and read the header counters on a screenshot
  Result: pass
  Actual: Header showed `tick 462  bodies 3  particles 60  constraints 104`. Below were a cloth patch (grid of dots/lines, upper left) and three white circles resting on the floor line at the bottom. The scene was already running on load.
- Step: Took a second screenshot shortly afterwards to check whether tick advances while the scene runs
  Result: pass
  Actual: Tick had advanced from 462 to 659, while bodies/particles/constraints stayed at 3/60/104.
- Step: Cross-checked the non-tick counters against what is on screen
  Result: pass
  Actual: `bodies 3` matches the three circles at the bottom. `particles 60` matches the cloth grid (10 columns × 6 rows of dots). `constraints 104` matches the cloth links (54 horizontal + 50 vertical between those particles).
- Step: Clicked Pause, then took two screenshots, as a corroboration that tick is tied to the running scene
  Result: pass
  Actual: Button changed to Play and tick stayed frozen at 895 across both screenshots; bodies/particles/constraints unchanged.
- Step: Clicked Play to resume and took another screenshot
  Result: pass
  Actual: Button changed back to Pause and tick had advanced to 1387, with the other counters unchanged at 3/60/104.

## What works well
- The scene starts on its own on load; no action is needed before the counters are live.
- Tick advances steadily while running (462 → 659 → 1387 across observations) and freezes exactly when paused, so it believably reflects simulation steps.
- Bodies, particles and constraints stayed stable while nothing was added or removed, and each matches the visible scene: 3 circles, a 10×6 cloth grid, and its 104 links.
