# Report A: opening-circles/counters-move-as-the-scene-runs

## Steps and results
- Step: Open http://127.0.0.1:8911/ in a fresh browser tab without pressing anything to start the scene, and read the header counters and playground area
  Result: pass
  Actual: Page titled "Physics playground" loaded with header showing `tick 584`, `bodies 3`, `particles 60`, `constraints 104` and Pause/Reset buttons. The playground showed a cloth patch and three white circles (of differing sizes) resting along the floor line at the bottom.
- Step: Re-read the header after a short interval to check whether tick advances while the scene runs unattended
  Result: pass
  Actual: Tick advanced from 584 to 590 between the first text read and screenshot, then to 1530 on a subsequent read, and to 1794 on a later screenshot — with no clicks or key presses. Bodies remained 3 throughout.
- Step: Compare the bodies counter against the visible circles
  Result: pass
  Actual: `bodies 3` matched the three visible circles in the screenshot on every check.

## What works well
- The scene starts running on its own on load; no interaction is needed for tick to advance.
- The tick counter advances continuously and monotonically (observed 584 → 590 → 1530 → 1794).
- The bodies counter (3) matches the three circles visible in the playground.
