# Report B: opening-scene/soft-body-and-rope-swing

Note: the available visual browser viewport was 1280x720 (not ~1280x800). I tested the visible scene in that viewport; zoom-out was used to check the wider world.

## Steps and results
- Step: Open the physics playground page and look at the opening scene (Reset while paused, tick 0).
  Result: fail
  Actual: The only scene objects are a rectangular cloth grid at the upper left (about 10x6 dots, with orange pins along its top row) and three white circular bodies overlapping it. The middle-right and far-right canvas are empty: there is no ring of purple dots and no hanging rope. HUD reads "bodies 3 particles 60 constraints 104"; the cloth accounts for all 60 particles and 104 constraints, so no ring/rope particles are present. Zooming out only reveals a ground line and still no ring or rope.
- Step: Watch the ring for a few seconds after pressing Play (observed at tick 476 and tick 2198).
  Result: fail
  Actual: No ring exists in the scene, so nothing moves downward/right, deforms, sways, or loops.
- Step: Watch the rope for a few seconds.
  Result: fail
  Actual: No rope exists in the scene, so there is no fixed top dot or swinging chain.
- Step: Compare the rope and ring with the cloth patches on the left.
  Result: fail
  Actual: There is only one cloth grid on the left and neither rope nor ring to compare. The cloth also stays exactly the same upright rectangle at tick 0, 476 and 2198 (its columns do not lean right), so no wind push is visible on it either.
- Step: Wait until the scene settles, several seconds after opening (observed at tick 2198 and tick 4195).
  Result: fail
  Actual: No ring or rope is present to settle. The cloth grid remains intact and unchanged at its starting position, and the three white bodies lie at the bottom of the page. Neither a resting ring loop nor a hanging rope exists; neither has "vanished", because neither was ever shown.

## Bugs
### Opening scene is missing the soft-body ring and the rope
- Steps: Open http://127.0.0.1:8912/, pause and press Reset to return to tick 0 (and also after playing to tick 476/2198/4195 and after zooming out).
- Expected: A closed loop of small purple dots joined by thin light lines sits in the middle-right of the canvas, and farther right a chain of dots hangs from a single held dot near the upper right.
- Actual: Neither object appears anywhere on the canvas. Only a cloth grid and three white circular bodies are drawn; HUD counts (particles 60, constraints 104) are fully consumed by the cloth grid.
### Wind does not visibly move the cloth or the bodies
- Steps: Open the page, press Play, and compare the scene at tick 0 with tick 476/2198.
- Expected: Cloth patches on the left lean to the right in the breeze (and the missing rope/ring would drift right too).
- Actual: The cloth grid is an identical upright rectangle at tick 0, tick 476 and tick 2198; the three white bodies fall straight down to the bottom without any rightward drift.

## Improvements
- Reset restores tick and physics state but does not restore the camera: after pressing Zoom in once and then Reset, the cloth stayed zoomed/cropped at the left instead of returning to the initial view. Resetting the camera with the scene would be clearer.
- The HUD counter row shifts the tool buttons left/right as the tick number gains or loses digits (for example Pause moves from x=901 at tick 0 to x=910 at tick 2198). A fixed-width tick readout would stop controls moving under the pointer.

## What works well
- The page loads without errors and the HUD updates particle/constraint/body counts.
- Play/Pause and Reset work: tick advanced while playing (0 -> 476 -> 2198), stopped when paused, and Reset returned to tick 0 with the bodies restored to their starting positions.
- Gravity works: the three white bodies fall and come to rest at the bottom, and the pinned cloth hangs intact.
- Zoom in/out work and the ground line becomes visible when zoomed out.
