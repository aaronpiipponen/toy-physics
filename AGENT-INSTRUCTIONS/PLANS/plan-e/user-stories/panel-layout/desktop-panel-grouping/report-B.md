# Report B: panel-layout/desktop-panel-grouping

Viewport note: the browser tool reported a 1280x720 viewport and exposed no resize control; pressing `Control+Minus` did not change it. The observations below are therefore at 1280x720, not the requested 960x540. The missing panel is fundamental and already present at this wider viewport.

## Steps and results
- Step: Open http://127.0.0.1:8912/ in the browser.
  Result: fail
  Actual: The page is a full-window dark canvas with one inline row at the top: `tick <n> bodies 3 particles 60 constraints 104` followed by the Drag, Pause and Reset buttons. There is no side panel on the left and no Controls title. The document reports 1280x720 of content with no scrolling. The three buttons do not overlap each other, but they sit directly over the canvas. The 960x540 size could not be set with the available browser tools.

- Step: Examine the side panel as a whole.
  Result: fail
  Actual: No side panel exists, so there is no separate panel surface, shared edge or divider with the canvas, and no Controls heading. The canvas background spans the whole viewport.

- Step: Read down the panel for its sections.
  Result: fail
  Actual: None of the captions Readout, Tools, Toggles, Scenarios or Camera appear, and there are no section blocks or divider lines.

- Step: Inspect the Readout section.
  Result: fail
  Actual: There is no Readout section or panel. The only readout is the top-left inline HUD text, which contains four counters (`tick`, `bodies`, `particles`, `constraints`), not the six expected counters; `step` and `fps` are absent. The four visible values are legible on one line and did not wrap in the observed viewport.

- Step: Inspect the controls in the Tools, Toggles and Scenarios sections.
  Result: fail
  Actual: No Tools, Toggles or Scenarios sections exist. The only controls on the page are Drag (69x33), Pause (78x33) and Reset (78x33) in a single top row. All three are 33 pixels tall, below the required 40 pixels, with roughly 15-16 pixels between neighbours. Their labels are readable and the buttons are fully visible, but they are not grouped or aligned within the named sections.

- Step: Inspect the canvas.
  Result: pass
  Actual: The dark navy canvas fills the viewport. White/grey bodies, bright green particles and blue constraints are clearly distinct from the background. No panel exists to cover the canvas; however, the HUD text and three buttons are drawn over the top-left of the canvas.

## Bugs
### Side panel and grouped control sections are absent
- Steps: Open http://127.0.0.1:8912/ in a 1280x720 browser viewport and inspect the page.
- Expected: A left side panel captioned Controls, narrower than a quarter of the window, with Readout, Tools, Toggles, Scenarios and Camera sections separated by spacing and dividers; the canvas sits to its right.
- Actual: The page shows only a full-window canvas with an inline top HUD row containing four counters and three buttons. There is no panel, Controls title, section caption or divider.

### Visible counters are incomplete and controls are undersized
- Steps: Open http://127.0.0.1:8912/ and inspect the top-left readout and the three buttons.
- Expected: Six counters (`tick`, `step`, `fps`, `bodies`, `particles`, `constraints`) in a Readout section, and every control at least 40 pixels tall.
- Actual: Only four counters are shown (`tick`, `bodies`, `particles`, `constraints`; `step` and `fps` are missing), and Drag, Pause and Reset each measure 33 pixels tall.

## Improvements
- Reserve fixed space for readout values so the top row does not shift sideways when the tick value gains digits (observed the buttons move right when `tick 741` changed to `tick 2201`).
- Keep the HUD controls out of the simulation canvas so they do not overlay the top of the scene.

## What works well
- The canvas renders immediately with a clear dark background and visually distinct bodies, particles and constraints.
- The tick value updates continuously, and the visible readout text and Drag/Pause/Reset labels are legible and do not overlap one another.
