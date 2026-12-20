1. Open the playground in a browser window sized to 390 by 844, in a phone-width viewing mode.
   Expected: the whole page fits the window width. There is no horizontal scrollbar, and dragging sideways does not move the page.

2. Look at the side panel on the left.
   Expected: the panel takes no more than one third of the window width, and the canvas beside it is visibly the largest area of the page. The panel and canvas show no overlapping content.

3. Read every caption and counter in the panel.
   Expected: the Controls title and the Readout, Tools, Toggles, Scenarios and Camera captions are each on one line and not cut off. All six counters — tick, step, fps, bodies, particles and constraints — show their full label and value on one line each, legible at normal zoom, with no clipping, wrapping or spill past the panel edge and no overlapping with neighbouring lines.

4. Inspect every control the page shows.
   Expected: each control is at least 40 pixels tall with at least 8 pixels of vertical gap to the next control, fits inside the panel with its full label visible, and no two controls overlap.

5. Tap the Pause button.
   Expected: the button responds to the tap, changes its label to Play and shows its pressed appearance. The tick counter stops advancing. Tap it again: the label returns to Pause and the tick counter resumes advancing.

6. Look at the canvas at this width.
   Expected: the scene is still drawn clearly within the canvas, the panel does not cover it, and the shapes are distinguishable from the canvas background.
