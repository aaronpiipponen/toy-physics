# Report B: opening-scene/two-cloth-patches-hang

## Steps and results
- Step: Open the Physics playground at http://127.0.0.1:8912/ and let the opening scene start playing.
  Result: pass
  Actual: Canvas shows the opening scene with the counter readout across the top ("tick 438 bodies 3 particles 118 constraints 188" with Pause/Reset buttons); the tick counter advanced to 617 between screenshots, confirming the scene is playing.

- Step: Look for the two cloth patches: one toward the left of the canvas and one toward the middle-right.
  Result: pass
  Actual: Two separate patches are visible — a larger patch on the left and a smaller patch toward the middle-right — each drawn as a grid of purple dots joined by horizontal and vertical white lines.

- Step: Watch each patch for several seconds.
  Result: pass
  Actual: Over the interval between screenshots (tick 438 → 617), both patches stayed hanging from their top rows and draped downward in roughly vertical columns. Neither fell away nor collapsed into a heap; their positions remained essentially stable in a settled hanging drape (with a slight lean).

- Step: Compare the two patches.
  Result: pass
  Actual: The patches hang clear of each other with empty canvas between them and no lines joining one patch to the other.

## What works well
- Both cloth patches render as distinct dot-and-line grids, hang pinned from their top rows, and remain draped under gravity without falling or collapsing.
- The counter readout across the top advances continuously, confirming the fixed-step simulation is running.
- The two patches are visually separated with no connecting constraints drawn between them.
