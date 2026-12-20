# Report A: opening-scene/two-cloth-patches

## Steps and results
- Step: Open the page at http://127.0.0.1:8911/ and observe the opening scene.
  Result: pass
  Actual: The dark canvas opens on a live scene with the readout "tick 490 bodies 3 particles 95 constraints 146" and the Pause/Reset buttons. Two cloth grids are visible at once: a smaller grid on the left (roughly 3 columns x 4 rows) and a larger grid to its right (roughly 6 columns x 5 rows). Each has its top row held in place by purple pin dots and both lean/shear to the right, with the lower rows displaced right of the held top rows. A clear gap separates the two grids, so each reads as its own piece of cloth rather than one mass.
- Step: Let the scene run without interacting and take a second screenshot.
  Result: pass
  Actual: The counter advanced from tick 490 to tick 994, so the scene is animating straight away. Both patches stayed distinct, pinned at the top rows, and pushed right; the wind deformation is stable and does not tangle the two patches.
- Step: Click Reset and observe the scene rebuild.
  Result: pass
  Actual: The counter restarted (tick 514 shortly after the click) and the scene returned to the same opening configuration with the two distinct cloth patches hanging pinned and sheared right.
- Step: Click Pause, then screenshot again.
  Result: pass
  Actual: The button changed to "Play" and the tick counter stayed at 977 between two screenshots, confirming the simulation paused.

## Improvements
- Once settled, the wind displacement is fairly subtle: the patches mostly read as neat sheared grids with only a slight rightward lean. A little more visible flutter or billowing at the free bottom edge would make the wind effect easier to judge at a glance.
- The two thin pinned chains and the three balls near the bottom are not part of the story; they do not interfere, but a first-time viewer might wonder how they relate to the cloth patches.

## What works well
- Two cloth patches of clearly different sizes open on screen at once, each pinned along its top row and visibly pushed right by wind, with a gap keeping them separate.
- The page animates immediately on load and the readout/buttons are already present.
- Pause/Reset both behave as expected and Reset restores the opening scene.
