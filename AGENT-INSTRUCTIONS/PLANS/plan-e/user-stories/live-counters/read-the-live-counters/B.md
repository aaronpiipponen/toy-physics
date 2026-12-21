# Read the live counters - detailed steps

1. Open the playground at the address the tester session is configured to load, at a desktop browser width.
   - Expected: the scene appears on the canvas with a cloth patch and three circles, and the readout shows six labelled counters: tick, step ms, fps, bodies, particles, constraints. Tick starts near 0, and bodies, particles and constraints show 3, 60 and 104.

2. Watch the readout and the canvas for a few seconds without changing anything.
   - Expected: tick climbs steadily while the cloth and circles move; step ms shows a small positive number with two decimals and changes from time to time; fps shows a positive whole number and updates (around 60 in a normal browser); bodies stays at 3, particles at 60 and constraints at 104.

3. Select Pause and watch for a couple of seconds. Then select Play.
   - Expected: the scene stops moving and tick stops changing while paused; after Play the scene moves again and tick continues from the value where it stopped. The readout values remain visible throughout.

4. Select Reset while the scene is running.
   - Expected: the scene returns to its opening arrangement; tick drops to 0 or a very small number and starts climbing again; bodies, particles and constraints show 3, 60 and 104; step ms and fps still show positive numbers.

5. Select Pause, then select Reset while paused.
   - Expected: the scene returns to its opening arrangement and tick stays at 0; the readout still shows 3 bodies, 60 particles, 104 constraints, a positive step ms and a positive fps.
