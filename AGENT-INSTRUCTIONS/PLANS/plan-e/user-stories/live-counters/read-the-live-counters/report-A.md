# Report A: live-counters/read-the-live-counters

## Steps and results
- Step: Load http://127.0.0.1:8911/ and read the six counters.
  Result: pass
  Actual: The readout showed tick, step ms, fps, bodies, particles and constraints. Initial observed values were tick 6, step ms 0.35, fps 121, bodies 3, particles 60, constraints 104. The left panel also showed Pause and Reset, and the canvas showed the cloth and three bodies.

- Step: Watch the counters while the scene runs and sample them repeatedly.
  Result: pass
  Actual: tick climbed 6 -> 624 -> 1614 -> 2865 across observations. step ms showed live values (0.35, 0.02, 0.01, 0.05) and fps showed live values (121, 60, 67). Bodies remained 3, particles 60 and constraints 104 throughout.

- Step: Check the body, particle and constraint counts against the opening scene.
  Result: pass
  Actual: The canvas showed three bodies and a cloth grid consistent with 60 particles and 104 constraints (10x6 grid: 9x6 horizontal + 10x5 vertical constraints). The counts stayed at bodies 3, particles 60, constraints 104 after Reset as well.

- Step: Click Pause, then wait and read the counters again.
  Result: pass
  Actual: The button changed to Play. tick stayed frozen at 2865 across repeated reads, and the canvas scene stayed still. The readout remained readable while paused.

- Step: Click Reset while paused, then read the counters and screenshot the scene.
  Result: pass
  Actual: tick became 0, the bodies were restored to their opening positions above the cloth, and the button remained Play (still paused). The six counters stayed readable, with bodies 3, particles 60 and constraints 104.

- Step: Click Play, observe the counters, then click Reset while running.
  Result: pass
  Actual: After Play, tick climbed from 0 to 690 and step ms updated to 0.05. After Reset while running, tick dropped and then continued from the reset (next read was 666, i.e. 0 plus elapsed ticks), while step ms was 0.02 and counts stayed 3 / 60 / 104. The button remained Pause, so Reset does not stop playback.

## Improvements
- While paused, the fps value still fluctuated slightly (60 to 59) although tick was frozen. Labeling fps as render/display rate, or showing a paused state in the readout, would make it clearer that the simulation is not advancing.
- The readout is clear, but there is no visual freshness indicator beyond changing numbers. A subtle confirmation when Reset is applied while running would help a watcher notice the tick restart.

## What works well
- All six counters were present and readable at the top of the control panel, and stayed readable while Pause, Play and Reset were operated.
- tick advanced continuously while running and froze immediately on Pause, then resumed from the frozen value on Play.
- Reset set tick back to 0, restored the opening scene and preserved the paused state when used while paused.
