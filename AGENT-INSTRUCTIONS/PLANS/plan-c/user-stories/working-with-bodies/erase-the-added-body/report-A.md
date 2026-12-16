# Report A: working-with-bodies/erase-the-added-body

## Steps and results
- Step: Opened the playground in a fresh tab and noted the starting scene.
  Result: pass
  Actual: Header showed `tick 408 bodies 3 particles 60 constraints 104`. Three white circles rested at the bottom and a cloth patch was visible at top-left.

- Step: Clicked "Add body", then clicked empty canvas at about (800, 300) to add a body of my own.
  Result: pass
  Actual: Counter changed to `bodies 4` (particles 60, constraints 104 unchanged) and a new white circle appeared, settling at the bottom around x=800, distinct from the three original circles.

- Step: Clicked "Erase", then clicked the newly added circle at about (800, 695).
  Result: pass
  Actual: Counter returned to `bodies 3`; the new circle disappeared while the three original circles remained at the bottom and the cloth patch remained intact (`particles 60 constraints 104`).

- Step: Let the scene run after the erase and re-checked the counters and drawing.
  Result: pass
  Actual: Tick continued advancing (3468 → 3702) with `bodies 3 particles 60 constraints 104`; the original circles and cloth stayed rendered with no sign of the erased body.

## What works well
- Adding a body increments the body counter by exactly one and draws the new circle in the scene.
- Erasing that same body decrements the counter back to its original value and removes only that circle.
- The rest of the scene is unaffected and keeps simulating after the erase.
