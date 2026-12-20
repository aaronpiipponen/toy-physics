# Report A: opening-scene/soft-body-and-rope-swing

## Steps and results
- Step: Open http://127.0.0.1:8912/ and pause at the opening scene (Reset, tick 0).
  Result: fail
  Actual: The HUD reads `tick 0 bodies 3 particles 60 constraints 104`. The canvas shows one cloth grid (10 columns x 6 rows, top row pinned in orange), three white circular rigid bodies, and a ground line. No soft-body ring and no hanging rope are visible.
- Step: Zoom out several times and pan left/right/up/down to survey the whole scene for the ring and rope.
  Result: fail
  Actual: At every zoom level and pan position the scene contains only the cloth grid, the three white circular bodies, and the ground line. No closed loop of particles and no pinned chain/rope appears anywhere on the canvas.
- Step: Play the simulation for ~1100 ticks and watch the scene.
  Result: fail
  Actual: The three circular bodies fall and settle on the ground and the cloth sways in the wind, but no ring or rope appears. The HUD stays at `particles 60 constraints 104 bodies 3` for the whole run, i.e. exactly the cloth's 60 particles and 104 constraints with no extra particles or constraints for a ring or rope.
- Step: Zoom in on the cloth and ground area and pan right to check for anything hidden nearby.
  Result: fail
  Actual: Only the cloth partially at the left edge, the three balls on the ground, and the ground line are present; the rest of the canvas is empty.
- Step: Verify the wind and cloth behavior promised alongside the ring and rope.
  Result: pass
  Actual: With the simulation running, the cloth visibly sways/bends left-to-right in the breeze while its top row stays pinned, and the rigid bodies fall under gravity onto the ground.

## Bugs
### Opening scene has no soft-body ring or pinned hanging rope
- Steps: Open http://127.0.0.1:8912/, press Reset (HUD `tick 0 bodies 3 particles 60 constraints 104`), observe the canvas; zoom out and pan across the whole scene; then press Play and watch ~1100 ticks.
- Expected: The opening scene contains, besides the cloth, a free soft-body ring (a closed loop of connected particles) and a rope whose top end is pinned so it hangs, both visible on the canvas and pushed by the same left-to-right breeze.
- Actual: The opening scene contains only one cloth grid (60 particles, 104 constraints) and three white circular rigid bodies above a ground line. No ring and no rope are drawn at any zoom or pan position, none appears once the simulation runs, and the particle/constraint counters never include any extra bodies/constraints for a ring or rope.

## Improvements
- The HUD already reports `bodies`, `particles` and `constraints`; the opening-scene check would be easier to verify if these counters made clear that the ring and rope contribute particles/constraints distinct from the rigid circular bodies and cloth.

## What works well
- The page loads cleanly and the HUD counters update accurately.
- The cloth bends visibly in the left-to-right breeze while its pinned top row holds.
- Pause/Play, Reset, Zoom in/out and Pan controls all work.
