# Report B: readout/watch-counters-move

## Steps and results
- Step: Opened http://127.0.0.1:8912/ in the desktop browser.
  Result: pass
  Actual: The page showed a dark canvas on the right with the cloth patch and three circles, and a control panel on the left. The panel's top section was headed Readout and listed tick, step, fps, bodies, particles and constraints, each with a number beside it (first observed: tick 505, step 0.02, fps 60, bodies 3, particles 60, constraints 104).
- Step: Watched the Readout without clicking for several seconds.
  Result: pass
  Actual: tick climbed continuously by itself (505, 527, 1053, 1339, 1676 across observations). bodies stayed at 3, particles at 60 and constraints at 104, all positive whole numbers matching the drawn scene (3 circles and a 10x6 cloth grid). Names and values were clearly readable on the same line, without wrapping or clipping. step changed between 0.02, 0.01 and 0.04, and fps stayed at 60.
- Step: Looked away for a moment, then checked the Readout again.
  Result: pass
  Actual: tick had advanced from 1339 to 1676 and continued climbing on later checks. No counter was blank, shown as a dash, or nonsensical.
- Step: Clicked Reset in the Scenarios section while the simulation was running.
  Result: pass
  Actual: The scene returned to its opening arrangement. Before Reset tick was 1676; after Reset it was observed at 556 and then 558 immediately after a second Reset, consistent with resetting to zero and immediately climbing again during the tool response time. A later check showed tick had climbed to 1588. counts remained bodies 3, particles 60, constraints 104, matching the restarted scene.

## Improvements
- The step counter changed between 0.01, 0.02 and 0.04 and has no unit shown. A fixed value or a unit label would make it clearer what the number represents.

## What works well
- All six named counters appeared in the Readout with readable, unstyled-looking values on single lines.
- The scene counts exactly matched the drawn 10x6 cloth patch and three circles.
- The tick counter updated continuously without interaction and Reset restored both the opening scene and the counters.
