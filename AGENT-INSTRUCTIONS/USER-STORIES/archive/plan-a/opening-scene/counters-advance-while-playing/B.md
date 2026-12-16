# The counters advance while the scene plays

1. Open the Physics playground and let the opening scene start playing.
   Expected: the counter readout across the top is readable, showing tick, bodies, particles and constraints.
2. Note the tick count, then watch the readout for a few seconds while the scene keeps moving.
   Expected: the tick count keeps increasing the whole time the scene is playing.
3. Read the particle and constraint counts.
   Expected: both counts are above zero, matching the cloth patches, soft body and rope visible on the canvas; the bodies count reads 3, matching the three falling circles the opening scene builds.
4. Keep watching the counters as the cloth hangs and the rope swings.
   Expected: the counters stay readable and consistent with what is on screen, with no flickering back to zero while the scene plays.
