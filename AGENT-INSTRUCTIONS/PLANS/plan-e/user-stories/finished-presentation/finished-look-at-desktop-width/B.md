# The interface looks finished at desktop width - detailed steps

1. Set the browser viewport to a desktop size, about 960 pixels wide and 540 pixels tall, and open the playground at the address the tester session is configured to load.
   - Expected: the whole page fills the browser window without a horizontal scrollbar. The panel and canvas are aligned to the same top and bottom edges, and the page presents one coherent palette: a dark panel, a clear dark canvas backdrop, light readable text and one purple accent.

2. Look over the panel as a whole.
   - Expected: spacing is even throughout: the panel's outer padding, the gap between sections, the gap between counters and the gaps between controls look intentional and consistent. Section headings share one style, counters line up cleanly, and Pause and Reset share one size and shape. No element crowds the edge, overlaps another, clips or looks out of place.

3. Watch the scene on the canvas while it runs.
   - Expected: the scene reads clearly at a glance: the cloth patch shows its particles and constraint lines, the three circles are distinct in color from the backdrop and from the cloth, the floor line is visible, and the canvas backdrop is distinct from the panel. Motion is smooth enough to follow, and nothing from the panel covers the scene.

4. Operate the controls: select Pause, select Play, select Reset and move focus with Tab.
   - Expected: each control gives a visible response: Pause shows its pressed accent while reading Play and returns to neutral when Play is selected; the focused control shows a clear outline; Reset rebuilds the scene. None of these actions shifts the layout or makes the page jump.

5. Judge the page as a finished tool.
   - Expected: the page reads as a complete, deliberate interface rather than a bare assemblage: clear hierarchy between labels and values, distinct grouped sections, controls sized for comfortable use, and a scene presented with its own backdrop. You see no remaining visual defects such as misaligned edges, uneven spacing, a stray color, clipped text or unused-looking empty gaps.
