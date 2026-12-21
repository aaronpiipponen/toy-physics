# The panel holds at phone width - detailed steps

1. Set the browser viewport to a phone size, about 390 pixels wide and 844 pixels tall, and open the playground at the address the tester session is configured to load.
   - Expected: the page fits the viewport width: there is no horizontal scrollbar, and no part of the page extends past the right edge. The panel sits as a narrow column on the left and the canvas fills the rest of the width, with the canvas clearly larger than the panel.

2. Compare the panel width to the viewport.
   - Expected: the panel takes no more than one third of the browser width, and the canvas remains the largest visible area of the page.

3. Read the panel from top to bottom at phone width.
   - Expected: the five labelled sections — Readout, Tools, Toggles, Scenarios, Camera — are still visible and separated by dividers and spacing. Each counter label and value is complete on one line, with nothing clipped, wrapped or overlapping. Pause and Reset stay fully inside the panel.

4. Inspect Pause and Reset at phone width.
   - Expected: both controls are at least 40 pixels tall, at least 8 pixels apart from anything else, and do not overlap other controls or text. Their labels are readable at a glance.

5. Select Pause, then select Play, then select Reset at phone width.
   - Expected: Pause changes the scene to still and stops the tick; Play resumes motion and tick; Reset rebuilds the opening scene near tick 0 with 3 bodies, 60 particles and 104 constraints. The panel does not jump, overflow or scroll sideways after any of these changes.
