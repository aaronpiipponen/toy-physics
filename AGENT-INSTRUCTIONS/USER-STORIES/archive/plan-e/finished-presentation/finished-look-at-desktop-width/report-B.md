# Report B: finished-presentation/finished-look-at-desktop-width

## Steps and results
- Step: Open the playground at a desktop viewport (about 960x540).
  Result: pass (with note)
  Actual: The tester browser session's viewport was fixed at 1280x720 and the available browser tools offered no way to resize it, so the steps below were judged at 1280x720 rather than the requested 960x540. At 1280x720 the document was 720 tall with no horizontal scrollbar, the panel filled the left column from the top to the bottom edge and the canvas filled the rest to the same top and bottom edges. Palette was coherent: dark panel, slightly lighter dark canvas backdrop, light readable text, one lavender/purple accent.
- Step: Look over the panel spacing, headings, counters, and button sizes.
  Result: pass (with note)
  Actual: The Readout rows (tick, step ms, fps, bodies, particles, constraints) have left-aligned labels and right-aligned values on a clean column. Section headings (Readout, Tools, Toggles, Scenarios, Camera) share one style and consistent gaps (~34px between groups). Pause and Reset are the same size (290x40) and shape (full-width, rounded corners). Nothing crowds an edge, clips or overlaps. Note: the panel below the Camera heading (y≈407 to 720) is empty, a large unused-looking blank area.
  Note: the magenta boxes labelled e1/e2 in the screenshots are the tester browser's own element annotations, not part of the product.
- Step: Watch the scene on the canvas.
  Result: fail
  Actual: The cloth patch renders its particles (dots) and constraint lines clearly at top-left; the three circles are light/white and distinct from the dark backdrop and the purple cloth; the canvas backdrop is distinct from the panel; motion is smooth and readable (tick advanced steadily at ~60 fps) and nothing from the panel covers the canvas. However, no floor line is visible anywhere on the canvas: the three circles rest at the very bottom edge of the viewport (~y=690-712) and the bottom strip of the canvas is uniformly dark with no visible floor line.
- Step: Operate Pause, Play, Reset and move focus with Tab.
  Result: pass
  Actual: Clicking Pause changed the button to read "Play" and switched it to the pressed lavender accent with dark text; selecting Play changed it back to neutral and reading "Pause". Pressing Tab moved focus to Reset, which showed a clear lavender focus outline. Enter (and Reset) rebuilt the scene: tick dropped from ~2958 back to 669 and the scene returned to its initial state. No layout shift or page jump occurred in any of these actions.
- Step: Judge the page as a finished tool.
  Result: fail (partial)
  Actual: Hierarchy between labels and values, grouped sections, comfortable control sizes and a dedicated scene backdrop all read as a deliberate interface. Remaining defects: the floor line expected by step 3 is not visible, and the lower half of the panel below the Camera heading is a large empty area.

## Bugs
### Floor line is not visible at the bottom of the canvas
- Steps: Open http://127.0.0.1:8911/ at a desktop viewport and watch the canvas while the simulation runs; the three circles rest near the bottom edge.
- Expected: The floor line is visible on the canvas.
- Actual: No floor line can be seen; the area behind and below the resting circles is uniformly the dark canvas backdrop, and the circles sit against the bottom edge of the viewport with no visible ground line.

## Improvements
- Provide a way for a tester session to set the viewport to the story's requested 960x540 so this story can be judged at its stated desktop size.
- The panel below the Camera heading is a large empty region (~300px at 720px tall); either fill/populate the group or avoid leaving so much unused space when judged as a finished tool.

## What works well
- Page fills the window cleanly at desktop width with no horizontal scrollbar and aligned panel/canvas edges.
- Coherent single accent palette; counters right-align cleanly; section headings and group gaps are consistent.
- Cloth patch reads clearly with particles and constraint lines; circles contrast well against the backdrop and cloth; canvas backdrop is distinct from the panel.
- Pause/Play toggle gives a clear pressed accent and correct label; Tab focus ring is clear; Reset rebuilds the scene; no layout shifts.
