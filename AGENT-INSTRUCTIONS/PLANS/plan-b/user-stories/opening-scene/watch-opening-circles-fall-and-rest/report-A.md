# Report A: opening-scene/watch-opening-circles-fall-and-rest

## Steps and results

This is an A story (starting context and goal, no prescribed steps). Explored freely.

- Step: Open http://127.0.0.1:8911/ and let the scene run, then take a screenshot.
  Result: pass (partially)
  Actual: Page shows the counter readout (`tick 533  bodies 3  particles 60  constraints 104`), Pause and Reset buttons, a cloth patch near the upper-left, and three light solid circles of different sizes resting at the bottom of the viewport. All three circles fell and remained at rest (same pixel positions at tick 490 and tick 1422). However, the circles sit at the very bottom edge of the 1280x720 viewport and their bottom edges are clipped by the viewport/canvas edge (the largest circle's bottom is cut off); no floor line is visible anywhere along the bottom.

- Step: Click Pause, then Reset (while paused), and take a screenshot to inspect the opening scene.
  Result: pass
  Actual: Reset returns the readout to `tick 0  bodies 3  particles 60  constraints 104` and Pause holds the scene. The opening scene shows the cloth patch near the upper-left and three solid circles of different sizes in the upper part of the canvas (small around x=320, medium around x=205, large around x=418). The medium circle overlaps the cloth patch drawn at the upper-left. No floor line is visible in the opening scene either.

- Step: Click Play and screenshot several times (tick ~490 through ~1422).
  Result: pass
  Actual: The circles fall to the bottom and stay at rest; positions are stable between screenshots, and none pass through the floor or disappear. But their bottoms are cut off at the viewport bottom edge (y=720) and there is no visible floor line they can be seen resting on.

- Step: Scroll the page.
  Result: pass
  Actual: Page reports "Scroll: 0 of 720 in document"; the page does not scroll, so there is no hidden area below the viewport where the floor line or the bottoms of the circles could be seen.

## Bugs

### Floor line is not visible and the settled circles are clipped at the bottom edge
- Steps: Open http://127.0.0.1:8911/, wait for the circles to settle (or Pause, Reset, then Play), and look at the bottom of the page.
- Expected: A floor line is drawn along the bottom, and all three settled circles sit on it as clearly visible shapes that do not pass through it or get cut off by the page edge.
- Actual: No floor line is drawn/visible along the bottom of the canvas. All three circles come to rest at the very bottom edge of the 1280x720 viewport with their bottom edges cut off (the largest circle is visibly clipped by the viewport edge). The page does not scroll, so the clipped portion and any floor line cannot be viewed.

## Improvements
- Keep the floor line and the settled circles fully inside the viewport (leave visible margin below the floor line) so the fall, the floor contact and the rest read clearly at a glance.
- The opening scene's medium circle overlaps the cloth patch's grid lines; if the intention is "cloth near upper-left, circles above the floor", consider spacing the starting positions so the circles and cloth do not overlap.

## What works well
- The page loads instantly with the readout (tick, bodies 3, particles 60, constraints 104) and Pause/Reset buttons visible above the canvas.
- The opening scene has the cloth patch near the upper-left and three solid circles of distinctly different sizes in the upper part of the canvas.
- All three circles fall under gravity, reach the bottom, and stay at rest with stable positions across hundreds of ticks (tick 490 vs 1422); they do not disappear or tunnel through the bottom.
- Pause/Play toggles the label and holds the simulation; Reset returns to tick 0, and Reset while paused keeps the scene paused at tick 0, which makes the opening scene easy to inspect.
