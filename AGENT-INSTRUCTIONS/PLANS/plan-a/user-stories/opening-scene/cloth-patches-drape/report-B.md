# Report B: opening-scene/cloth-patches-drape

## Steps and results
- Step 1: Opened http://127.0.0.1:8912/ (page was already playing at tick 520), then clicked Reset while paused to inspect the opening state at tick 0. Tester browser viewport is 1280x720 and the document has no scroll (720 tall), not 1280x800.
  Result: fail
  Actual: Only ONE cloth patch is on the canvas near the upper left — a 10x6 grid (HUD: bodies 3, particles 60, constraints 104, which matches a single 10x6 patch). There is no second, lower patch anywhere below it. Dots are green/cyan with an orange top row (not purple), joined by thin light-blue lines. No ring and no rope are drawn anywhere on the canvas. The three white circles start at tick 0 overlapping/next to the patch (centres near (205,129), (323,97) and (422,172)) and later fall to the bottom edge, where they are clipped by the 720px viewport.
- Step 2: Let the scene play and watched the patch from tick 0 through tick 478 to tick 2160, taking screenshots at each.
  Result: fail
  Actual: The patch never moves. At ticks 0, 478 and 2160 the grid is pixel-identical: a perfectly upright rectangle (top row y≈112, rows at y≈139, 165, 191, 217, 243; columns x≈122 to 365). No bending to the right, no breeze sway, no swinging or draping rows. The mesh does stay connected with no dots flying off and no holes, but only because nothing moves. There is no second patch to watch.
- Step 3: Picked out the top row of dots (orange, y≈112) and compared its position at tick 0 and after playing.
  Result: fail
  Actual: The top-row dots stay at their starting position and height — but the rows below them also stay exactly where they started, so the "rows below move while top row hangs" expectation is not met.
- Step 4: Kept watching past the settle point (paused/observed at tick 478 and tick 2160, several seconds of wall time after Reset).
  Result: fail
  Actual: The single patch remains a perfectly upright rectangle with no lean to the right and no draped shape. It does stay connected in rows and columns, does not vanish, does not collapse into a line, and does not slide off the canvas. There is no second patch, so "the two patches stay separate from each other" cannot be observed.
- Step 5: Looked at the rest of the canvas around the patch.
  Result: fail
  Actual: No ring and no rope exist on the canvas. The three white circles fall from the patch area to the bottom-centre edge of the canvas, where they are cut off by the bottom of the 1280x720 viewport (centres around y≈700-708, radius ~13-22). The patch stays in the left portion (x≈117-372, y≈108-252) and does not cover anything to its right. At tick 0 the circles overlap the upper part of the patch itself.

## Bugs
### Second cloth patch is missing from the opening scene
- Steps: Open http://127.0.0.1:8912/, click Reset (tick 0), look at the upper-left area.
- Expected: Two separate cloth patches near the upper left: a larger upper patch and a smaller lower patch hanging well below it with a clear gap between them.
- Actual: Only one 10x6 cloth grid exists (HUD: particles 60, constraints 104 — exactly one patch's worth). Nothing hangs below it.

### Cloth patch never sways, bends or drapes
- Steps: Click Reset (tick 0), click Play, observe the patch at tick 478 and tick 2160.
- Expected: The patch hangs from its top row and bends to the right in the breeze; rows below swing and drape; it settles into a shape leaning slightly right.
- Actual: The patch is pixel-identical at tick 0, 478 and 2160 — a static upright rectangle with no motion at all.

### Ring and rope are not drawn; circles are not to the right of the patches
- Steps: Open the page (or Reset to tick 0) and inspect the whole canvas.
- Expected: A ring, a rope and circles drawn to the right of the cloth patches.
- Actual: No ring and no rope appear anywhere on the canvas. Only three white circles exist; at tick 0 they overlap the upper part of the patch, and they then fall to the bottom-centre edge.

### Dots are not purple
- Steps: Open the page, inspect the patch dots and lines.
- Expected: A grid of small purple dots joined by thin light lines.
- Actual: Dots are green/cyan (orange on the top row) with light-blue lines.

### White circles are clipped at the bottom of the canvas and pass through the cloth
- Steps: Open the page and let it play; observe the three white circles relative to the patch and the bottom edge.
- Expected: Circles should rest fully visible on the canvas and not overlap the cloth patch.
- Actual: At tick 0 the circles start overlapping the cloth (centres near (205,129) and (323,97), over the grid); they end resting at the bottom centre with their lower parts cut off by the 1280x720 viewport's bottom edge. The cloth never reacts to them.

## Improvements
- Make the opening scene fit a 1280x720 window: the three circles rest below the visible bottom edge, so the bottom of the world appears to be taller than the visible canvas. Either scale the world to the viewport or keep resting bodies inside it.
- The story asks for a window about 1280x800, but the tester browser viewport is fixed at 1280x720; if the intended layout relies on 800px of height, the page should still look complete at 720.

## What works well
- Drag, Pause/Play and Reset buttons render and respond: Pause changes to Play, Play resumes, and Reset returns the scene to tick 0 with the same starting arrangement.
- The HUD counters (tick, bodies, particles, constraints) update as the simulation runs and are consistent (60 particles / 104 constraints = one 10x6 grid).
- The single existing patch stays connected in rows and columns with no flying dots, holes, collapse or slide-off, and it stays in the left portion of the canvas.
- The top row of the patch stays fixed in place while the scene plays.
