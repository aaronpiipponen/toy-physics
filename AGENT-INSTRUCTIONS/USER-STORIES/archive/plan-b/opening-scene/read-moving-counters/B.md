# Read the counters moving with the scene

## Steps

1. Open the playground page in the browser at the address the tester session is configured to load.
   - Expected: the page loads with the readout above the canvas showing the labels tick, bodies, particles and constraints, each with a readable number beside it. The bodies, particles and constraints numbers are all greater than zero, and the bodies number is 3.

2. Watch the tick number for a few seconds without changing anything.
   - Expected: the tick number increases steadily while the scene animates. The bodies number stays constant at 3, and the particles and constraints numbers show the opening scene's counts and remain readable.

3. Watch the canvas and the tick number together for about five seconds.
   - Expected: the canvas visibly changes as the circles fall and the cloth patch moves, and the tick number keeps advancing with it rather than staying frozen or jumping backwards.

4. Click Pause and watch the tick number and the canvas for several seconds.
   - Expected: the canvas stops moving, with the circles and cloth holding in place, and the tick number stops increasing. The button now reads Play.

5. Click Play and wait a few seconds.
   - Expected: the canvas animates again, with the circles continuing their fall and the cloth moving, and the tick number resumes increasing from where it stopped. The button reads Pause again.

6. Note the bodies, particles and constraints numbers, then click Reset.
   - Expected: the tick number drops back to a small value and starts increasing again from the beginning, the scene returns to its opening arrangement with the three circles back in the upper part of the canvas and falling again, and the bodies, particles and constraints numbers match the opening values you noted.

7. After Reset, watch the scene for several seconds again.
   - Expected: the tick number keeps increasing, the bodies, particles and constraints numbers stay at their opening values, and the circles fall and settle and the cloth patch animates on the canvas.
