# Report B: presets/reset-reproduces-selected-preset

## Steps and results
- Step: 1. Choose Ball Rain from the Preset menu, then press Pause so the scene holds still.
  Result: pass
  Actual: Preset showed "Ball Rain", counters showed 60 bodies and 0 particles, and tick stayed identical (630) on consecutive reads while paused, with the button changed to Play. Because time elapsed between selecting the preset and pressing Pause, the circles had already fallen to the floor at that first pause. To capture the unfallen starting arrangement the story expects, Reset was pressed while still paused: tick returned to 0, counters remained 60 bodies / 0 particles, and circles were spread across the upper part of the playground.
- Step: 2. Note the starting arrangement and tick, then press Play and let the scene run for a few seconds.
  Result: pass
  Actual: Starting state noted as tick 0 with circles in the upper area. After Play, tick rose to 461 and then 774, and the circles had visibly moved down to the floor.
- Step: 3. Press Pause to hold the scene still, then press Reset.
  Result: pass
  Actual: After Pause and Reset, the same starting Ball Rain arrangement was rebuilt in the upper area, counters again showed 60 bodies and 0 particles, and tick was 0 (near the starting value, not the 774 reached). Preset remained "Ball Rain"; no Opening cloth scene appeared.
- Step: 4. Press Play briefly, then press Pause and press Reset once more.
  Result: pass
  Actual: After Play tick rose to 563; after Pause and a second Reset, the same Ball Rain starting arrangement was rebuilt again, with 60 bodies, 0 particles and tick 0. At no point did the Opening cloth scene appear; the preset stayed on Ball Rain throughout.

## What works well
- Reset while paused reproducibly rebuilds the selected Ball Rain preset at tick 0 with the identical starting circle arrangement, on repeated attempts.
- Pause reliably freezes the tick and flips the button to Play; Play resumes tick advancement.
- Counters for Ball Rain consistently read 60 bodies and 0 particles.
