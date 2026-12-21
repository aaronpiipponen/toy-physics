# The interface looks finished at phone width - detailed steps

1. Set the browser viewport to a phone size, about 390 pixels wide and 844 pixels tall, and open the playground at the address the tester session is configured to load.
   - Expected: the page fits the viewport with no horizontal scrollbar and no cut-off content. The panel forms a narrow left column, the canvas fills the rest, and the page keeps the same coherent dark palette and purple accent as at desktop width.

2. Look over the panel as a whole at phone width.
   - Expected: spacing stays even and intentional: section headings, counters and controls all sit inside the panel with a clear margin from its edges. Labels and values remain readable at a glance without clipping or wrapping, and Pause and Reset keep one consistent size and shape.

3. Look at the scene on the canvas at phone width while it runs.
   - Expected: the canvas remains the largest visible area and the scene reads clearly against its backdrop: the cloth's particles and constraint lines and the three circles are visible in distinct colors from the backdrop and from each other, and the floor line is visible. Nothing from the panel covers the scene.

4. Operate the controls at phone width: select Pause, select Play, select Reset, and move focus with Tab.
   - Expected: each control is reachable and gives a visible response: Pause switches to its pressed accent while reading Play and back to neutral when Play is selected; the focused control shows a clear outline; Reset rebuilds the opening scene. The layout stays still, with no overlap, no horizontal scroll and no awkward jump.

5. Judge the page as a finished phone interface.
   - Expected: the page reads as a deliberate, coherent small tool at phone width rather than a cramped desktop page: the narrow panel is tidy and legible, controls are comfortable to tap, the canvas is the main area, and you see no remaining visual defects such as clipped or cramped text, overlapping controls, uneven spacing or a scene lost behind the panel.
