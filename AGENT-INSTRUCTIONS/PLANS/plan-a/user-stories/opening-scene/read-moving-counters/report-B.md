# Report B: opening-scene/read-moving-counters

## Steps and results
- Step: open the playground at http://127.0.0.1:8911/
  Result: pass
  Actual: the readout above the canvas showed `tick 503 bodies 3 particles 134 constraints 221`, each label beside a readable number, with bodies, particles and constraints all greater than zero. The buttons Pause and Reset were present.
- Step: watch the tick number for a few seconds without changing anything
  Result: pass
  Actual: tick went 503 → 949 across two screenshots; bodies stayed 3, particles 134, constraints 221, all readable and unchanged.
- Step: watch the canvas and tick number together for about five seconds
  Result: pass
  Actual: tick advanced 949 → 1243 → 1603 monotonically (no freeze, no backwards jump). The canvases differed between screenshots: the rope tips and the three balls shifted position and the cloth grids deformed slightly as the scene animated.
- Step: click Pause and watch the tick number and canvas for several seconds
  Result: pass
  Actual: the button changed to Play. Two screenshots several seconds apart both showed `tick 2215` with an identical canvas, so the tick stopped increasing and the scene stopped moving.
- Step: click Play and wait a few seconds
  Result: pass
  Actual: the button changed back to Pause. tick resumed from 2215 → 2735 and the canvas moved again.
- Step: note the counts (bodies 3, particles 134, constraints 221), then click Reset
  Result: pass
  Actual: after Reset the tick read a small value (650 by the time the screenshot was taken, down from 2735) and the scene returned to the opening arrangement (top cloth grid pinned, lower cloth grid, two ropes, three balls at the bottom). Counts matched the noted opening values: bodies 3, particles 134, constraints 221.
- Step: after Reset, watch the scene for several seconds again
  Result: pass
  Actual: tick kept increasing 650 → 1068, particles stayed 134 and constraints 221, bodies stayed 3, and the rope, balls and cloth continued to animate.

## Improvements
- The readout is drawn on the canvas, so page text extraction returns no text for it; a DOM-based (or accessibility-exposed) readout would make the counters readable by assistive technology and by page-level checks. This is an observation, not part of the story.
- The Pause/Play toggle changes the button width slightly (Pause ~78px, Play ~69px), shifting the Reset button a few pixels each toggle; aligning them would avoid the tiny layout jump.

## What works well
- Counters are clearly labelled and easy to read above the canvas.
- Pause froze both the tick counter and the canvas and the label switched to Play; Play resumed the tick exactly where it left off.
- Reset returned the tick to a small value, restored the opening arrangement, and kept the bodies/particles/constraints counts at their opening values (3 / 134 / 221).
- The tick advanced steadily without backwards jumps across every observation window.
