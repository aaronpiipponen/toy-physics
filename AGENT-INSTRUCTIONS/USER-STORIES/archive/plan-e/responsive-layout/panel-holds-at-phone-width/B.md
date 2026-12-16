# The panel holds at phone width

1. Set the browser window to a phone size, about 390 by 844 pixels, and look at the whole page.
   - Expected: the page fits the width with no horizontal scrolling needed to reach anything.

2. Look at the Counters group.
   - Expected: every counter — tick, step, fps, bodies, particles and constraints — is fully readable, with no label or value clipped, wrapped onto a second line, or overlapped by another counter.

3. Look at the Playback group and its Pause and Reset buttons.
   - Expected: both buttons are fully visible, do not overlap each other or the counters, and are comfortably tappable.

4. Compare the panel with the canvas scene.
   - Expected: the panel reads as a distinct header area above the scene, the canvas remains the largest visible area on the page, and the scene is still visible below the panel rather than pushed off screen.

5. Watch the scene and the tick counter for a few seconds at this size.
   - Expected: the scene keeps animating and the counters keep updating, all readable without zooming in.
