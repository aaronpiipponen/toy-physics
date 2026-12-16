# Check the live readout

1. Open the playground and let the opening scene load.
   - Expected: the scene is already animating, and the counter panel beside it shows the tick, step time in milliseconds, frame rate in frames per second, and the counts of bodies, particles and constraints.
2. Note the tick counter, then wait about three seconds without touching any control.
   - Expected: the tick counter has increased noticeably, matching the visible motion in the scene.
3. Read the frame-rate counter.
   - Expected: it shows a non-zero frames-per-second value rather than staying at zero, and it stays in a plausible range for a running page instead of flickering wildly or freezing.
4. Read the step counter.
   - Expected: it shows a step time in milliseconds with a decimal part, and it does not stay fixed at zero while the scene is moving.
5. Read the body, particle and constraint counts.
   - Expected: each count is a positive whole number that matches the opening scene, and the counts stay steady over a few seconds while the simulation runs.
6. Keep watching for a few more seconds.
   - Expected: the tick counter keeps climbing, the scene keeps moving, and every counter in the group remains fully legible with nothing cut off or wrapped onto a second line.
