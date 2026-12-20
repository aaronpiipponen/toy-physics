1. Open the playground in a browser window sized to 960 by 540, with no reduced-motion preference set.
   Expected: the scene starts running and the Readout section shows non-zero, sensible values for bodies, particles and constraints. The tick, step and fps counters are visible beside them.

2. Watch the tick, step and fps values for a few seconds without touching anything.
   Expected: tick keeps increasing steadily; step is a small positive number shown with two decimals followed by ms; fps shows a positive whole number that updates as the scene runs. The values change in place without the labels or panel jumping.

3. Watch the bodies, particles and constraints counts during this time while the opening scene settles.
   Expected: the counts are whole numbers matching the number of objects you can see on the canvas; they remain stable rather than flickering to zero.

4. Click Pause.
   Expected: the button becomes Play with its pressed appearance, and the tick value stops increasing while you watch for a couple of seconds. The fps counter continues to report the current display rate; step keeps a sensible value.

5. Click Play.
   Expected: the button returns to Pause, and tick resumes increasing from the value where it stopped, without jumping to a much lower or higher number.

6. Click Reset.
   Expected: the scene is rebuilt, tick returns to 0, and the bodies, particles and constraints counts return to their opening values. With the simulation playing, tick starts advancing again from 0.
