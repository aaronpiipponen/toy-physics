# Steps

1. Open the physics playground page at the configured address.
   - Expected: the page loads with the control bar at the top and a large dark canvas below, and the scene is already running.
2. Look at the lower-left part of the canvas, below the two cloth patches.
   - Expected: a soft-body loop is visible — a closed loop of dots joined by short line segments, with its top point held in place. The loop sits apart from the nearby rope chain.
3. Watch the loop for about ten seconds without touching the controls.
   - Expected: the loop sways and rocks from side to side in the wind. It may stretch or flatten into a hanging shape, but it stays one connected closed loop.
4. Watch its held top point and its outline while it moves.
   - Expected: the held top point stays in one place; the loop does not collapse into a single point, break into loose dots, lose dots, leave the canvas, or disappear.

# Pass condition

The soft-body loop is drawn as a connected closed loop, hangs from its held top point, and visibly swings in the wind without breaking apart.
