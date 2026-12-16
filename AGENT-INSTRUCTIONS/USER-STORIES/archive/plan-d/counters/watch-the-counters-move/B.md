# Watch the counters move

1. Open the playground on the Opening scene and watch the counter row for a few seconds without touching any control.
   - Expected: the tick number climbs steadily, while bodies stays at 3, particles at 60 and constraints at 104, matching the cloth patch and falling circles on screen.

2. Press Pause and watch the counters for a few seconds.
   - Expected: the tick number stops changing and holds one value; bodies, particles and constraints are unchanged.

3. Press Play and watch again for a few seconds.
   - Expected: the tick number resumes climbing from the value where it stopped.

4. Choose Ball Rain from the Preset menu.
   - Expected: the counters now describe the new scene — 60 bodies and 0 particles — and the tick keeps climbing while the circles fall.
