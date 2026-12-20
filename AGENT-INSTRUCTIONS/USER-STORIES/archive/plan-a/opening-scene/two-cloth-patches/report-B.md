# Report B: opening-scene/two-cloth-patches

## Steps and results
- Step 1: Open the playground page at http://127.0.0.1:8911/ and let the scene run for a second or two.
  Result: pass
  Actual: Page loaded with a dark full-page canvas showing a live scene, the counter readout (`tick … bodies 3 particles 95 constraints 146`) at the top left, and Pause/Reset buttons at the top. Two separate cloth patches (dots joined by thin pale lines) appear in the upper part of the canvas.

- Step 2: Inspect the larger cloth patch in the upper middle.
  Result: pass
  Actual: It is a grid of about 10 dots across and 6 rows deep (60 particles). Its top row stays fixed at y≈113 near the top of the canvas; the rows below hang down and lean to the right under the wind. Every dot stays connected to its neighbours and the grid reads as one coherent hanging cloth.

- Step 3: Inspect the smaller cloth patch to the left of the larger one.
  Result: pass
  Actual: It is a 4-dot × 4-row grid. Its top row is held at the same height as the larger patch's top row (y≈113), its lower rows hang down and lean to the right, and a clear empty gap (about 32 px at the top, wider at the bottom because both lean right) separates it from the larger patch.

- Step 4: Watch both patches for a few more seconds.
  Result: fail
  Actual: Both patches stay attached to their fixed top rows, do not go flat, do not break apart, do not slide left, do not drop to the floor and do not leave the canvas. However, after their initial quick shift to the right they stop moving completely and do not sway. Screenshots at tick 442, 950, 3501 and 4111 show the two patches in pixel-identical positions and shapes (same lean, same straight rows). The lower rows also do not visibly sag: row spacing stays ~25 px and the bottom row is only ~2 px lower than at reset, while shifted right in a flat parallelogram shear.

- Step 5: Check the scene as a whole.
  Result: pass
  Actual: Both cloth patches are visible at the same time and easy to tell apart as two separate hanging grids, with the larger patch to the right of the smaller one.

## Bugs
### Cloth patches settle into a fixed sheared shape and never sway in the wind
- Steps: Open http://127.0.0.1:8911/, let the scene run past ~1 second, then compare screenshots over the next minute (observed at ticks 442, 950, 3501, 4111; also after Reset then Play).
- Expected: The free lower rows of both hanging patches keep drifting/swaying in the wind while the top row stays held.
- Actual: After the initial lean to the right (reached within the first few hundred ticks) both patches become completely static; their shape and position are identical across more than 60 seconds of ticks. Only gravity/wind-bent parallelogram shape is shown, with no ongoing sway and negligible sag.

## Improvements
- At tick 0 (on load and after Reset) the three white circular bodies start overlapping the large cloth patch's area (one sits right on the top-left cells and one above the top row). Starting them clear of the cloth would avoid obscuring the cloth when first inspected, though they fall away within the first second.
- Consider adding a time-varying or gusting wind (or lower damping) so the hanging cloth visibly sways as the story describes, instead of reaching a static equilibrium.

## What works well
- Both patches load as distinct grids drawn with small dots and thin pale connecting lines on the dark canvas.
- Larger patch is ~10×6, smaller is 4×4; both top rows are pinned at the same height near the top of the canvas.
- The smaller patch is to the left with a clear gap from the larger one, and the larger patch is clearly on the right.
- No patch goes flat, breaks apart, slides left, falls to the floor or leaves the canvas over a minute of running.
- Readout and Pause/Reset buttons are present at the top of the page; Pause/Play and Reset work (Reset returns both patches to their vertical starting grid).
