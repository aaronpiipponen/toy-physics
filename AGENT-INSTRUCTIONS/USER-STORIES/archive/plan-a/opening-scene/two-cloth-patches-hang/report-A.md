# Report A: opening-scene/two-cloth-patches-hang

## Steps and results
- Step: Opened http://127.0.0.1:8912/ and inspected the playing opening scene (screenshots at advancing ticks, e.g. tick 398, 632, 884)
  Result: pass
  Actual: Counter readout `tick … bodies 3 particles 118 constraints 188` runs across the top with Pause and Reset buttons. Two separate purple dot-and-line grids are on the canvas: a larger patch on the left and a smaller patch to its right, with a clear gap between them (a separate vertical string of dots sits in the gap, touching neither patch).
- Step: Checked each patch is a connected grid held along its top row and hanging down from it
  Result: pass
  Actual: Each patch is a rectangular grid of dots joined by horizontal and vertical lines. The top row of each patch forms a straight, fixed horizontal line while the rows below hang down from it, so the patch hangs from its top edge rather than floating or resting on the ground. The grids sit slightly sheared (lower rows shifted a little left) but remain connected and intact.
- Step: Paused (Pause button) and compared the patches over time
  Result: pass
  Actual: Pausing stopped the tick counter (tick 1112) with the patches frozen in the same hanging position; across live ticks 398→884 the top rows stayed in place while the scene played, consistent with the top row being held.
- Step: Clicked Reset, inspected tick 0, then pressed Play and re-inspected
  Result: pass
  Actual: Reset returned both patches to clean rectangular grids (tick 0); after Play they settled back to the same top-held hanging positions (seen again at tick 655), still separated from each other.

## What works well
- Both cloth patches are clearly visible as connected dot-and-line grids hanging from a held top row, matching the story's picture.
- The two patches are well separated on screen and never touch each other.
- Reset reproduces the same opening arrangement, and the patches settle back to the same hanging pose when replayed.
