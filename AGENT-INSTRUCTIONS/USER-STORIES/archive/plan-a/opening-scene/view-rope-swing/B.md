# Steps

1. Open the physics playground page at the configured address.
   - Expected: the page loads with the control bar at the top and a large dark canvas below, and the scene is already running.
2. Look at the lower-left part of the canvas, near the soft-body loop and below the two cloth patches.
   - Expected: a rope is visible — a short chain of dots joined by line segments, hanging downward from a held top endpoint, with the bottom endpoint free and not attached to anything.
3. Watch the rope for about ten seconds without touching the controls.
   - Expected: the chain curves and swings sideways in the wind, and its free lower end moves back and forth.
4. Watch its held top endpoint and the links between its dots while it moves.
   - Expected: the held top endpoint stays in one place, the chain stays connected from top to bottom, no dots break off, and the rope neither leaves the canvas nor disappears.

# Pass condition

The rope is drawn as a connected hanging chain, its top endpoint stays held, and its free lower end visibly swings in the wind.
