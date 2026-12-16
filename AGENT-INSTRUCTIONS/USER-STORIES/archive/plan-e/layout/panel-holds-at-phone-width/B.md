# The panel holds at phone width

1. Resize the browser window to a phone width of about 390 by 844, then open or reload the playground.
   - Expected: the page fits the narrow screen with no horizontal scrolling; nothing runs off the right-hand edge.
2. Look at how the page is arranged.
   - Expected: the animated scene is still the largest visible area, and the panel beside it takes up no more than about a third of the width.
3. Read the panel from top to bottom.
   - Expected: the counters sit together under their own "Counters" heading and the controls sit together under their own "Simulation" heading, with clear separation between the two groups and between the panel and the scene.
4. Read every counter and button label at this width.
   - Expected: every label and value is fully visible on a single line, with no clipping, wrapping or overlap, and the text is comfortably readable rather than tiny.
5. Look at the Pause and Reset buttons.
   - Expected: each button is a generous tap target with visible space between the buttons, and both are easy to tell apart.
6. Use the Pause button at this width.
   - Expected: the button responds, switches to its pressed "Play" appearance, and the scene stops, all without the layout shifting or squeezing.
7. Drag the window slowly between phone width and a wide desktop width.
   - Expected: the layout adapts smoothly the whole way, with no point where controls overlap, text collides, or the page needs horizontal scrolling.
