# Report A: presets/choose-a-preset

Note: the story names no exact expected counts, so "matching readout counts" was judged as counts consistent with the built scene (cloth grid size, rope nodes / segments, circles drawn). The HUD counts are drawn on the canvas and were read from screenshots.

## Steps and results
- Step: Open http://127.0.0.1:8911/ and inspect the opening state.
  Result: pass
  Actual: The Preset select lists six options: Opening, Cloth drape, Rope drop, Ball rain, Stack corner, Stress. Opening is selected. Readout shows tick 708, bodies 3, particles 60, constraints 104. Canvas shows a 10x6 cloth grid pinned at the upper-left and 3 balls; tick advanced between snapshots, so the page opens animating.
- Step: Choose Cloth drape and confirm a distinct, moving scene with matching counts.
  Result: fail
  Actual: The canvas rebuilds to a distinct 10x8 cloth grid (80 particles, 142 constraints, 0 bodies; counts match the grid: 9x8 + 10x7 = 142 constraints) and the tick resets to 0. But the scene does not move: snapshots at tick 774 and tick 2232 are identical, and after Pause -> Reset -> Play it is the same rectangle at tick 0 and tick 1104. No motion or deformation was observed.
- Step: Choose Rope drop.
  Result: pass
  Actual: The canvas rebuilds to a distinct vertical rope of 15 particles, 14 constraints, 0 bodies (14 segments match 15 particles); tick resets to 0. It does move, but only very slowly: the bottom end is at y=388 at tick 0, y=390 at tick 742, and y=418 at tick 5750; the rope stays almost straight and the change is not noticeable in the first seconds.
- Step: Choose Ball rain.
  Result: pass
  Actual: The canvas rebuilds to 24 circles scattered across the upper canvas; readout bodies 24, particles 0, constraints 0; tick resets to 0. After Play the balls fall (tick 0 top -> tick 868 along the bottom edge). All initial positions were distinct, though after settling some balls overlap and their lower halves are clipped by the bottom of the viewport.
- Step: Choose Stack corner and confirm a distinct, moving scene with matching readout counts.
  Result: fail
  Actual: At tick 0 the canvas shows a 5x5 block of 25 circles at the bottom-left; readout bodies 25, particles 0, constraints 0. After Play (tick 616) only 5 circles are visible in a single row at the very bottom-left edge; the other 20 overlap the same five columns and are mostly cut off below the viewport. Readout still says bodies 25, but the drawn scene shows 5.
- Step: Choose Stress.
  Result: pass
  Actual: At tick 0 the canvas shows a dense field of 2000 differently sized circles filling the canvas; readout bodies 2000, particles 0, constraints 0; tick resets to 0. After Play (tick 722) all bodies have fallen to the bottom and overlap into a thin white band clipped by the bottom edge. Distinct and moving.
- Step: Choose Opening again.
  Result: pass
  Actual: The canvas returns to the 10x6 cloth grid at the upper-left plus 3 balls; readout bodies 3, particles 60, constraints 104; tick resets and runs, matching the initial opening scene.

## Bugs
### Cloth drape preset never moves
- Steps: Open the page, choose **Cloth drape**, compare screenshots (tick 774 vs tick 2232); or Pause, Reset, Play and compare tick 0 vs tick 1104.
- Expected: A "Cloth drape" scene should visibly drape/move (the story expects each preset to be a moving scene).
- Actual: The 10x8 cloth is a perfectly regular, identical rectangle at every snapshot; no motion or deformation over thousands of ticks.

### Stack corner collapses to 5 visible circles
- Steps: Choose **Stack corner**, press Play, observe after ~600 ticks.
- Expected: A stack of 25 balls in the bottom-left corner, matching readout bodies 25.
- Actual: The 5x5 grid collapses so all 25 balls in each column occupy the same floor position; only 5 circles (one row, partly clipped) are visible while the readout still reports bodies 25. Balls appear to pass through each other (no body-body collision).

### Resting bodies are clipped by the bottom edge
- Steps: Choose **Ball rain**, **Stack corner**, **Stress** (or let Opening's 3 balls land) and let the bodies settle.
- Expected: Resting bodies fully visible above the world floor.
- Actual: Body centres sit at the bottom of the 720px viewport so their lower halves are cut off; in Stress only a thin strip of the 2000 bodies is visible.

## Improvements
- Give **Rope drop** an initial drop/swing so it reads as moving; currently the only motion is a ~30px slow extension over 5750 ticks.
- Give **Cloth drape** a non-equilibrium starting pose (or corner pins) so it visibly drapes instead of resting as a static rectangle.
- Raise the world floor, or fit the canvas to the viewport, so settled bodies are not cut off at the bottom.
- Enable body-body collision (or spread/settle stacks) so Ball rain, Stack corner and Stress remain legible after they settle instead of overlapping into a few shapes or a strip.

## What works well
- The Preset select offers all six named scenes; the page opens with Opening selected and animating.
- Every preset change resets the tick and rebuilds a clearly distinct scene with the expected readout counts: Opening 3/60/104, Cloth drape 0/80/142, Rope drop 0/15/14, Ball rain 24/0/0, Stack corner 25/0/0, Stress 2000/0/0. Cloth/rope counts match the drawn geometry.
- Choosing Opening again restores the exact opening scene and counts.
- Pause, Play and Reset interact correctly with preset switching (reset rebuilds the current preset at tick 0).
