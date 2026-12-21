# Report B: opening-scene/watch-counters

## Steps and results
- Step: Open the physics playground page at http://127.0.0.1:8912/.
  Result: pass
  Actual: The canvas readout at the top shows four labelled counters — `tick 489`, `bodies 3`, `particles 138`, `constraints 225` — with Pause and Reset buttons beside them. (The readout is painted on the canvas, so the DOM text is empty; a screenshot shows it.)
- Step: Read the counters right after load, then wait about two seconds without touching anything.
  Result: pass
  Actual: First reading `tick 489 bodies 3 particles 138 constraints 225`; next reading `tick 929 bodies 3 particles 138 constraints 225`. The tick increased steadily (60 ticks per second) while bodies, particles and constraints stayed non-zero and constant.
- Step: Compare the bodies counter with the scene.
  Result: pass
  Actual: `bodies 3`, and three white circular bodies are visible along the bottom of the canvas (left, middle and right, partly clipped by the bottom edge of the viewport). Count matches.
- Step: Click Pause and wait about two seconds.
  Result: pass
  Actual: Button label changed from "Pause" to "Play". Tick readings before and after the wait were both `tick 1279` (stopped after the current frame). bodies 3, particles 138, constraints 225 stayed steady.
- Step: Click Play and wait about two seconds.
  Result: pass
  Actual: Button label changed back to "Pause" and the tick reading moved from 1279 to 1759, so the tick increased again. Other counters steady.
- Step: Click Reset.
  Result: pass
  Actual: Tick reading dropped sharply from the running value (>=1759) to `tick 488` and then climbed steadily to `tick 796` on the next reading. The scene returned to the opening layout (two tilted cloth grids, two short hanging chains, three circles at the bottom) and the counters still read `bodies 3 particles 138 constraints 225`. (The ~488 figure after Reset is consistent with the capture latency between click and screenshot; the tick restarted from near zero.)
  Note: because of tool-call latency the very first reading after load and the reading right after Reset were both around 490 ticks, not literally 0; the drop from 1759+ to 488 plus the subsequent climb shows Reset restarts the tick.

## Improvements
- The counter readout is drawn on the canvas, so the page body has no text: the counters cannot be selected, copied or read by a screen reader. Rendering them as DOM text (or adding accessible text) would make them readable and testable without screenshots.
- In the opening layout the three circular bodies sit along the very bottom edge of the viewport and are partly clipped by it. Moving them fully into view would make the bodies counter easier to verify at a glance.

## What works well
- All four labelled counters are present at the top and clearly legible; bodies/particles/constraints remain constant while the tick advances smoothly.
- Pause/Play toggling is immediate and cleanly stops and resumes the tick without disturbing the other counts or the scene.
- Reset restarts the tick and restores the opening layout while keeping the body, particle and constraint counts intact.
