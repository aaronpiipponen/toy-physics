# Report B: layout/panel-holds-at-phone-width

## Steps and results
- Step: 1. Resize the browser window to about 390x844, then open or reload the playground; expected no horizontal scrolling and nothing off the right edge.
  Result: fail
  Actual: Opened http://127.0.0.1:8912/ in the visual browser. The viewport remained 1280x720 on every snapshot ("viewport 1280x720"). No resize/viewport tool is available to this tester, so a 390px-wide phone viewport could not be set and this expected result could not be verified at phone width. At the available 1280px width the page filled the viewport with no horizontal scrolling visible.
- Step: 2. Look at arrangement; expected animated scene is the largest visible area and panel no more than about a third of the width.
  Result: fail
  Actual: Could not verify at 390px width for the reason above. At 1280px width the left panel (buttons at x=14, width 211px) occupied roughly the left 18% and the canvas scene occupied the remaining majority, but this says nothing about phone width.
- Step: 3. Read panel top to bottom; expected counters under "Counters" and controls under "Simulation", with clear separation between groups and between panel and scene.
  Result: fail
  Actual: Could not verify at 390px width. At 1280px width the panel read "Counters" followed by tick, step, fps, bodies, particles, constraints, then a horizontal separator line, then "Simulation" followed by Pause/Reset, with a vertical divider between panel and scene. Phone-width grouping/separation was not observable.
- Step: 4. Read every counter and button label at this width; expected every label/value fully visible on a single line, no clipping/wrapping/overlap, comfortably readable.
  Result: fail
  Actual: Could not verify at 390px width. At 1280px width all labels were on single lines and readable in the screenshot/text output ("tick 413", "step 0.02 ms", "60 fps", "bodies 3", "particles 60", "constraints 104", "Pause", "Reset"). No phone-width evidence was obtainable.
- Step: 5. Look at Pause and Reset; expected generous tap targets with visible space between them and easy to tell apart.
  Result: fail
  Actual: Could not verify at 390px width. At 1280px width the buttons were reported as 211x40 each, Pause at y=229 and Reset at y=277 (8px gap), clearly labelled "Pause" and "Reset". Phone-width tap-target size/gap was not observable.
- Step: 6. Use Pause at this width; expected button responds, switches to pressed "Play" appearance, scene stops, without layout shifting/squeezing.
  Result: fail
  Actual: Partial pass at desktop width only, not at phone width. Clicking Pause (e1 at 1280px width) changed it to "Play" (still 211x40 at 14,229) with a purple pressed appearance in the screenshot; the tick counter then stayed at 709 across repeated reads, so the scene stopped, and button/panel positions did not shift. This could not be exercised at 390px width because the viewport could not be resized.
- Step: 7. Drag window slowly between phone width and wide desktop width; expected smooth adaptation with no overlap, collision, or horizontal scrolling at any point.
  Result: fail
  Actual: Could not perform: no window-resize capability is exposed to this tester and the viewport stayed fixed at 1280x720 throughout. No intermediate widths could be observed.

## Bugs
### Phone-width layout cannot be tested with the provided browser
- Steps: Open http://127.0.0.1:8912/ and try to set a 390x844 viewport, then perform steps 1-7.
- Expected: Tester can resize the browser to about 390x844 and drag between phone and desktop widths.
- Actual: Viewport is fixed at 1280x720 in every snapshot and no resize/viewport tool is available, so steps 1-5 and 7, and the phone-width part of step 6, are unverifiable. This is a test-configuration gap, not evidence that the page does or does not hold at phone width.

## Improvements
- Provide a viewport-resize control in the tester browser (e.g. set 390x844 and intermediate widths) so responsive-layout stories like this one can actually be executed.

## What works well
- At the available 1280x720 width: counters are grouped under "Counters", controls under "Simulation" separated by a line, the scene is the majority of the width, labels are single-line and readable, and Pause/Reset are clearly labelled 211x40 buttons.
- Pause responds correctly at desktop width: it switches to a purple "Play" appearance, the tick counter stops advancing (stayed at 709), and the layout does not shift.
