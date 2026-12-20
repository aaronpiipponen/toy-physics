# Report A: panel-layout/desktop-panel-grouping

## Steps and results
- Step: Open http://127.0.0.1:8912/ in a desktop-sized window (visual browser, viewport 1280x720).
  Result: fail
  Actual: The page is a single full-viewport canvas. The only visible UI is a top row with canvas-drawn counters ("tick 473  bodies 3  particles 60  constraints 104") and three boxed buttons: Drag, Pause and Reset. The page body reports no text.
- Step: Check that the panel reads as one distinct region titled "Controls" beside the canvas.
  Result: fail
  Actual: No control panel and no "Controls" title exist. The canvas spans the whole viewport and the three buttons float in the top row next to the counters. The interactive element list contains only e1 "Drag", e2 "Pause", e3 "Reset"; there are no other controls.
- Step: Check the contents are grouped into labelled sections Readout, Tools, Toggles, Scenarios and Camera with visible separation between them.
  Result: fail
  Actual: None of the five labelled sections exist. There are no toggles, scenario or camera controls, and no visible grouping or separation. At most, the counters and the three buttons appear as one unlabelled top row.
- Step: Check that the canvas is the largest visible area.
  Result: pass
  Actual: The canvas fills the entire 1280x720 viewport, so it is the largest visible area; there is simply no panel beside it.
- Step: Check that the controls and counters are easy to read without overlap or clipping.
  Result: pass
  Actual: The counters and the three buttons in the top row are legible and do not overlap or clip. Minor observation: the button row shifts horizontally as the tick counter's digit count changes (Drag was at x=466, later at x=475, then back to x=466).

## Bugs
### No Controls panel or labelled control groups on the page
- Steps: Open http://127.0.0.1:8912/ at a desktop viewport (1280x720) and inspect the page and its interactive elements.
- Expected: A distinct control panel titled "Controls" beside the simulation canvas, with its contents grouped into labelled, visibly separated sections: Readout, Tools, Toggles, Scenarios and Camera. The canvas is the largest area with the panel beside it.
- Actual: A single full-viewport canvas with canvas-drawn counters and only three buttons (Drag, Pause, Reset). There is no "Controls" title, no labelled sections, and no toggles, scenario or camera controls. The page body has no text.

## Improvements
- The three top-row buttons shift horizontally whenever the tick counter changes width (observed 466 vs 475 px for Drag), so the layout depends on counter text width; a fixed-width HUD slot would stop the jitter.
- While the story is unimplemented, the counters and buttons are drawn directly over the canvas; moving them into a real side panel would also keep them from sitting on top of the simulated scene.

## What works well
- Drag, Pause and Reset are clearly boxed, legible and non-overlapping in the top row.
- The counters are readable and the simulation is running (tick counter advances).
