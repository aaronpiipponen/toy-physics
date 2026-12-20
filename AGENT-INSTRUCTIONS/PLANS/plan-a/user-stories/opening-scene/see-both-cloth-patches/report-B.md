# Report B: opening-scene/see-both-cloth-patches

## Steps and results
- Step: Open the playground page at http://127.0.0.1:8911/
  Result: pass
  Actual: Page loaded with the canvas filling the view, readout "tick 452 bodies 3 particles 134 constraints 221", and Pause and Reset buttons visible at top. No error dialog and no blank canvas.
- Step: Look at the upper-left area of the canvas
  Result: pass
  Actual: One cloth patch drawn as a 10-column grid of particles joined by thin lines. Its top row is fixed near the top-left of the canvas (purple pinned particles); the rows below hang down and lean/bend to the right.
- Step: Look below the first patch for the second cloth patch
  Result: pass
  Actual: A second, separate cloth grid of the same kind sits lower on the canvas with a clear gap below the first patch. Its top row is fixed and the rest of the grid bends to the right.
- Step: Watch the two patches for several seconds while the scene runs (tick 452 → 1026 → 1604)
  Result: pass
  Actual: Both patches stayed visible simultaneously and kept their grid shape; the lower rows swayed slightly while the pinned top rows stayed in place. Neither vanished or collapsed.
- Step: Wait until the falling circles settled on the floor and check the patches again (tick 1604 → 2112)
  Result: pass
  Actual: The three circles settled at the bottom of the canvas. Both cloth patches remained drawn and distinct with their particle grids and constraint lines clearly readable against the dark canvas background.

## Improvements
- The settled white circles at the bottom are partly clipped by the bottom edge of the viewport/canvas; a small floor margin would keep them fully visible.

## What works well
- The opening scene shows both cloth patches clearly in the upper-left and middle-left, with pinned top rows and bending lower rows as described.
- HUD counters (tick, bodies, particles, constraints) are legible and advance while the scene runs.
