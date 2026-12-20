# Report A: layout/judge-desktop-presentation

## Steps and results
- Step: Open the playground at the base URL in the desktop browser and inspect the first view (controls, readout, scene, styling).
  Result: pass (with caveats recorded below and in Bugs)
  Actual: A dark, coherent interface loads: a ~300 px left sidebar holds the Readout counters (tick, step, fps, bodies, particles, constraints), a Tools heading with Toggles (Pause) and Scenarios (Reset) groups, and a Camera heading; a larger canvas fills the rest of the window. Counters are legible with clear label/value rows. The cloth patch sits in the upper-left of the canvas and three white rigid bodies sit at the bottom edge.
- Step: Observe the scene framing relative to the canvas and window.
  Result: fail
  Actual: The three white rigid bodies at the bottom of the scene are clipped by the viewport's bottom edge (only their upper portions are visible); no scroll is available (document height equals viewport height).
- Step: Click Pause / Play and check control feedback.
  Result: pass
  Actual: Clicking Pause changes the button label to Play with a distinct purple highlight and freezes the tick counter (stayed at 2585); clicking Play again resumes.
- Step: Click Reset and check the readout.
  Result: pass
  Actual: Tick returns to 0 while the paused/running state is preserved, and the readout updates immediately.
- Step: Inspect the Camera group.
  Result: fail
  Actual: The "Camera" heading renders with no controls or content beneath it, leaving the lower half of the sidebar empty and the group looking unfinished.

## Ambiguity
- The story specifies a desktop browser window of about 960 x 540 pixels, but the configured browser fleet presents the page at a fixed 1280 x 720 viewport. I could not resize the viewport or change zoom (Ctrl+= had no effect), so the assessment was made at 1280 x 720. At 960 x 540 the empty sidebar space and the bottom clipping of the rigid bodies would be worse, not better.
- In screenshots the pink outlines and "e1"/"e2" tags over the Toggles/Scenarios labels are annotations from the screenshot tool, not page styling; they were ignored in judging the page.

## Bugs
### Rigid bodies clipped by the bottom edge of the scene
- Steps: Open http://127.0.0.1:8912/ in a 1280 x 720 desktop viewport and look at the bottom of the scene.
- Expected: The whole scene (cloth and all rigid bodies) fits inside the visible canvas area, with nothing cut off.
- Actual: Three white circles at the bottom are cut in half by the viewport edge; the document does not scroll, so their lower portions are never visible. At the story's ~960 x 540 window this would hide most of them.

### Empty "Camera" group
- Steps: Open http://127.0.0.1:8912/ and look at the left panel below the Scenarios group.
- Expected: Every displayed group has either controls/content or is not shown; nothing looks bare or half-finished.
- Actual: The "Camera" heading appears with nothing beneath it, and the remainder of the sidebar down to the bottom of the window is empty.

## Improvements
- Frame or center the world content in the canvas: the cloth patch occupies a small upper-left corner and the rest of the large canvas is empty dark space, while the bodies fall off the bottom edge.
- The "Toggles" group currently only contains the Pause/Play button, and "Scenarios" only Reset; consider naming or populating the groups so each heading matches its contents.

## What works well
- Clear two-column layout: control panel beside a larger scene, with consistent spacing and separators between panel sections.
- Readout counters are readable at a glance with high-contrast text on the dark background and update correctly (tick, step, fps, bodies, particles, constraints).
- Coherent dark theme throughout panel and canvas; the active Play state uses a clear accent color, and Pause freezes the tick while Reset returns it to 0.
