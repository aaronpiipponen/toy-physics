# Report A: opening-scene/view-soft-body-swing

## Steps and results
- Step: Opened http://127.0.0.1:8912/ and observed the already-running opening scene.
  Result: fail
  Actual: At tick 464 the lower-left area showed two near-vertical chains of dots and short segments. There was no closed loop visible, so the soft-body loop had already lost its shape before the first observation.

- Step: Clicked Pause, then Reset, and observed the scene at tick 0.
  Result: pass
  Actual: A closed loop of dots joined by short line segments was drawn at the lower left (about x=11..53, y=471..513), with a point at the top of the loop. A separate straight chain was drawn to its right.

- Step: Clicked Play and sampled the running scene at ticks 468, 524 and 1125, pausing to inspect each state.
  Result: fail
  Actual: By tick 468 the closed loop had collapsed into a single near-vertical strand anchored at the same top point, with its sides overlapping. It remained a straight strand at ticks 524 and 1125 instead of a closed loop, and no loop swing was visible. The HUD still reported `bodies 3 particles 138 constraints 225`.

- Step: Checked that the loop's top point stayed in place while the rest moved.
  Result: pass (partial)
  Actual: The top end stayed anchored at the loop's original top position, and the rest of the loop moved under gravity and wind. However, the hanging body was no longer a loop.

## Bugs
### Soft-body loop collapses into a straight line while running
- Steps: Open the page, or Pause then Reset to see the loop at tick 0, then Play and pause after the tick counter passes 468.
- Expected: The loop stays a closed, recognizable loop hanging from its held top point and swings in the wind without falling apart.
- Actual: By tick 468 the loop has collapsed into a near-vertical line whose two sides overlap. It remains that way at ticks 524 and 1125. The particle and constraint counts do not change, but the visible loop is gone, so the opening scene no longer shows a soft-body loop.

## Improvements
- Give the held/pinned point a distinct visual marker so the player can tell which dot is fixed.
- Keep the opening scene's loop readable after the page has been left running for several seconds; at present a player arriving a few seconds after load only sees a straight chain.

## What works well
- At tick 0 the closed loop is clearly drawn as dots joined by short segments, with one point at the top.
- The top point remains anchored while the rest of the body moves, and the wind visibly deflects the hanging bodies.
- Pause, Reset and Play work, and Reset restores the loop's initial shape.
- The HUD counts stay stable (`bodies 3 particles 138 constraints 225`) throughout the observations.
