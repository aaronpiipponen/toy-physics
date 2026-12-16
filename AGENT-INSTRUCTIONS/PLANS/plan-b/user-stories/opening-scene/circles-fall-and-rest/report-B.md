# Report B: opening-scene/circles-fall-and-rest

## Steps and results
- Step: 1. Open the playground in a desktop-width window (1280x720) and leave it untouched.
  Result: pass
  Actual: The dark stage filled the window, with the counters (`tick`, `bodies 3`, `particles 60`, `constraints 104`) and Pause and Reset controls along the top. To see the opening arrangement before the fall completed, the scene was frozen at tick 0 via Pause + Reset: three circles were visible in the air (small near the top, medium overlapping the upper part of the cloth patch, large to its right), all clear of the floor at the bottom edge.
- Step: 2. Watch the opening scene for the first few seconds without clicking or dragging anything.
  Result: pass
  Actual: After resuming, the circles dropped from their tick-0 air positions to the bottom of the stage. Their horizontal positions were unchanged between the tick-0 view and the settled view (medium near x≈195, small near x≈320, large near x≈420), so they fell straight down with no sideways sliding, hanging, or disappearing. The counter showed `bodies 3` throughout.
- Step: 3. Keep watching until the circles reach the bottom, then watch for several more seconds.
  Result: pass
  Actual: By tick 503 all three circles were resting on the floor line at the bottom edge of the stage, neither sunk through it nor bouncing. In later running views (ticks 935 and, in an earlier run, 470 through 892) the circles remained in exactly the same spots with no jitter, rolling, or continued bouncing.
- Step: 4. Look over the whole stage once everything has settled, and compare a few moments apart.
  Result: pass
  Actual: Repeated screenshots a few moments apart (ticks 470 vs 892; 503 vs 935) showed pixel-identical settled positions for all three circles. The rest of the stage (pinned cloth patch at upper left) was also unchanged, with no stray movement.

## What works well
- The opening scene starts with three circles clearly airborne and drops them straight down to the floor.
- Once landed, the circles come to a complete, stable stop on the bottom edge and stay there indefinitely, with no sinking, jitter, or drift.
