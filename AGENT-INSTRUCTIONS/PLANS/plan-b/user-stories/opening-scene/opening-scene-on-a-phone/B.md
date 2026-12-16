# Opening scene on a phone

1. Open the playground in a phone-width window, about 390 pixels wide, and leave it untouched.
   - Expected: the whole page fits the narrow width without horizontal scrolling. The counters and controls along the top are all visible and readable, and the stage below them is fully on screen.

2. Watch the opening scene for the first few seconds.
   - Expected: the circles are visible in the air and clearly drop toward the bottom of the stage, just as they do at desktop width. None is cut off at the edges or hidden behind the top controls.

3. Keep watching until the circles reach the bottom, then watch for several more seconds.
   - Expected: each circle lands on the visible floor and comes to a complete stop. None sinks through the floor, bounces forever, or keeps jittering in place.

4. Read the counters at the top while the scene settles, and check the controls are still reachable.
   - Expected: the tick, bodies, particles and constraints readouts can all be read without overlap or clipping, the tick number advances while the scene plays, and Pause and Reset are visible and tappable within the narrow width.

5. Look over the whole page once everything has settled.
   - Expected: the settled circles stay put on the floor, the layout still fits the phone width, and nothing important is squeezed off screen.
