# Report A: opening-scene/see-both-cloth-patches

## Steps and results
- Step: Open `http://127.0.0.1:8911/` and inspect the opening scene.
  Result: pass
  Actual: The page loaded with the readout (`tick`, `bodies`, `particles`, `constraints`), Pause and Reset controls, and the canvas showing the opening scene.
- Step: Check that two separate cloth patches are drawn on the canvas at the same time.
  Result: pass
  Actual: Two separate rectangular cloth grids were visible together. Each had purple particles forming its top row and thin constraint lines extending downward to the lower rows.
- Step: Try to tell the two patches apart.
  Result: pass
  Actual: The patches were visually distinct and easy to tell apart, with one positioned higher and one positioned lower.
- Step: Check that the right-hand patch hangs lower than the left-hand one.
  Result: fail
  Actual: The two patches did not sit side by side: both occupied the same horizontal range (roughly x=118 to x=417 px), with the second patch hanging directly below the first (top rows at roughly y=112 px and y=353 px). There was no right-hand patch.
- Step: Let the scene run and observe both patches over time.
  Result: pass
  Actual: Across a tick readout change from 494 to 1094, both patches remained drawn with their top rows held in place; neither disappeared, collapsed, or folded out of view.
- Step: Click Reset and observe the scene again.
  Result: pass
  Actual: Both patches reappeared in the same clear, separate layout with their top rows pinned, and both remained visible as the tick counter advanced again.

## Bugs
### Second cloth patch hangs directly below the first instead of side by side to its right
- Steps: Open `http://127.0.0.1:8911/`, wait for the scene to draw, and compare the positions of the two cloth patches.
- Expected: Two separate cloth patches hang side by side at different heights, with the right-hand patch lower than the left-hand one.
- Actual: Both patches span the same horizontal range (roughly x=118 to x=417 px). The lower patch is directly beneath the upper one, with its top row around y=353 px versus y=112 px for the upper patch, so there is no right-hand patch.

## What works well
- Both cloth patches are clearly drawn at once, with visible pinned top rows and constraint grids.
- Both patches stayed visible, separate, and undeformed through running ticks and after Reset.
