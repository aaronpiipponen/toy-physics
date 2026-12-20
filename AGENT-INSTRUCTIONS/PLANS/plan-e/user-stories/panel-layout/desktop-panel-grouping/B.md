1. Open the playground in a browser window sized to 960 by 540.
   Expected: the page shows a side panel on the left and the simulation canvas on the right, with no page-level horizontal scrolling and no overlapping controls.

2. Look at the side panel as a whole.
   Expected: the panel is a distinct surface from the canvas, visibly separated at their shared edge, and shows the title Controls at the top. The panel is no wider than one quarter of the window, and the canvas is visibly the largest area of the page.

3. Read down the panel and identify its sections.
   Expected: sections appear in order and are each captioned Readout, Tools, Toggles, Scenarios and Camera. Each caption is readable, on one line, and visually secondary to the Controls title. Adjacent sections are visibly separated by spacing and a divider line, so each group reads as its own block.

4. Inspect the Readout section.
   Expected: all six counters — tick, step, fps, bodies, particles and constraints — sit together in this one section, each with its label and current value on the same line. Each counter is legible at normal zoom, and the values do not wrap, clip or overlap the panel edge.

5. Inspect the controls in the Tools, Toggles and Scenarios sections.
   Expected: every control the page shows is at least 40 pixels tall, has at least 8 pixels of space to its neighbours, and lines up with the other controls in its section. Every control has a readable text label or clearly associated label and is fully visible inside the panel.

6. Look at the canvas beside the panel.
   Expected: the scene fills the canvas with a background clearly distinct from the vivid shapes of bodies, particles and constraints, and the panel covers none of the canvas.
