# Report B: use-the-tools/use-the-keyboard-tools

## Steps and results

- Step 1: Open the playground at http://127.0.0.1:8911/ (see ambiguity below on viewport size).
  Result: pass (with note)
  Actual: The page loaded with the readout (tick 949, bodies 3, particles 60, constraints 104), the tool buttons and an animating canvas holding the cloth patch and three solid circles. Note/ambiguity: the tester browser exposes no viewport-resize control and stayed at its fixed 1280x720 viewport, so the requested 390x844 phone size could not be applied; the story's content checks were done at 1280x720.

- Step 2: Click Pause, then press Right, Left, Up, Down arrows one at a time.
  Result: pass
  Actual: Pause froze the scene at tick 1757 (bodies 3, particles 60, constraints 104). Right made a small red crosshair appear near the canvas centre (~640,406) and step right to ~660,406; Left, Up and Down each moved it one short step in that direction (~640,386 after Up, ~640,406 after Down). It stayed on canvas. No body moved and tick/bodies/particles/constraints counters were unchanged.

- Step 3: Press `B`.
  Result: pass
  Actual: One new solid white circle appeared centred on the crosshair at (~640,406) and stayed there while paused (tick still 1757). Bodies went 3 -> 4.

- Step 4: Press `G`, then click Play again to let the scene run, then press Right arrow several times.
  Result: pass
  Actual: Pressing G put a bright pink ring around the new circle (tick 1757 unchanged). After clicking Play the scene ran (tick 2967) and the ringed circle stayed attracted to the crosshair. Four Right presses moved the crosshair 640 -> 660 -> 680 -> 700 while the ringed circle followed it (staying centred under the crosshair) and did not vanish or jump away. Counters stayed bodies 4, particles 60, constraints 104.

- Step 5: While the body was held by G, press `B` then `C`.
  Result: pass
  Actual: No new body or cloth patch appeared. Counters stayed bodies 4, particles 60, constraints 104 (tick advanced normally to 6379 during the run).

- Step 6: Press `G` again.
  Result: pass
  Actual: The ring disappeared. The body was no longer held at the crosshair and fell under gravity to the bottom of the canvas (landing near x=700, y=690), while the rest of the scene kept moving (tick 7673, bodies 4, particles 60, constraints 104).

- Step 7: Click Pause, move the crosshair with the arrow keys to a clear open area, press `C`.
  Result: pass
  Actual: Paused at tick 8091. Moved the crosshair to (~680,486) using arrows. Pressing C created a small 4x3 cloth patch whose top-left dot was at the crosshair. It stayed motionless while paused (tick 8091). Particles 60 -> 72 (+12) and constraints 104 -> 121 (+17).

- Step 8: Move the crosshair onto one of the new patch's dots, press `E`.
  Result: pass
  Actual: Moved the crosshair Right one step onto the top-edge dot at (~700,486), then pressed E. That dot and its three attached lines (left, right, down) disappeared. Particles 72 -> 71 (-1), constraints 121 -> 118 (-3). The crosshair stayed at (~700,486) and tick stayed 8091.

- Step 9: Click Play again to let the scene run.
  Result: pass
  Actual: The remaining items animated normally (the edited cloth patch sagged and hung from its remaining top corners, the big cloth patch and circles kept moving) and the tick advanced 8091 -> 8631 -> 10033, with counters staying bodies 4, particles 71, constraints 118.

## Bugs

None found.

## Improvements

- None observed in the product for this story.

## What works well

- Arrow-key crosshair navigation is crisp and consistent (one short step per press, stays on canvas, no counters change).
- B/G/C/E keyboard tools respect the paused/running state and the "while holding with G" lockout of B and C exactly as described.
- E removes only the targeted particle and its attached constraints, with exact counter deltas (-1 particle, -3 constraints for a top-edge dot's three lines).
- Temporary G-hold ring is visually clear and the released body falls naturally under gravity.
