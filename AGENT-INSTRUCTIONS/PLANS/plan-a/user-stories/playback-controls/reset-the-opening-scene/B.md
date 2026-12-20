# Reset the opening scene

1. Open the physics playground page in a desktop-sized browser window and let it run for two or three seconds, until the tick counter shows a clearly larger number and the falling circles rest on the floor. Click Reset.
   - Expected: tick drops back to 0 and starts climbing again at once; bodies reads 3, particles 124 and constraints 209. The scene shows the opening arrangement again: both cloth patches hang from their top rows in the upper-left, the rope and the soft-body loop appear high in the upper middle, and the three light circles are back near the top and start falling again.
2. Watch the scene for a few more seconds.
   - Expected: The scene settles the same way as after a fresh page load, and tick keeps climbing from zero without jumping back.
3. Click Pause, note the tick number, click Reset, and wait a second.
   - Expected: tick reads 0 and stays at 0, the opening arrangement is drawn and frozen in place, and the button still reads Play. Click Play: the scene starts running from the opening arrangement and tick climbs from 0.
