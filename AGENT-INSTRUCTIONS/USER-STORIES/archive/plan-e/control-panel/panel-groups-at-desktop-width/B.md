# Panel groups and labels at desktop width - detailed steps

1. Set the browser viewport to a desktop size, about 960 pixels wide and 540 pixels tall, and open the playground at the address the tester session is configured to load.
   - Expected: the page is a two-column layout: the control panel runs down the left side and the scene on the canvas fills the right. The panel has its own darker background and a visible border, so it reads as a distinct region from the canvas.

2. Compare the panel and the canvas.
   - Expected: the canvas is the largest visible area of the page, clearly wider and larger than the panel. The panel takes no more than one quarter of the browser width, and neither region overlaps the other.

3. Read the panel from top to bottom.
   - Expected: five labelled sections appear in order: Readout, Tools, Toggles, Scenarios, Camera. Each heading is legible, and a divider and spacing visibly separate one section from the next. Pause sits in the Toggles section and Reset sits in the Scenarios section.

4. Look at the reading order and alignment inside the panel.
   - Expected: the section headings line up along the same left edge; the counters form one tidy block in Readout; Pause and Reset span the panel's inner width or line up evenly; no label, counter or button overlaps another or runs past the panel edge.

5. Inspect the two controls.
   - Expected: Pause and Reset are each at least 40 pixels tall, with at least 8 pixels of clear space between controls and between sections. Both controls are easy to aim at and read at a glance.
