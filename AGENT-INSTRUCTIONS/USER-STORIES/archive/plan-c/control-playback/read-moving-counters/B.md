# Read the counters moving with playback and stepping

## Steps

1. Set the browser viewport to a phone size, about 390 pixels wide and 844 pixels tall, and open the playground page at the address the tester session is configured to load.
   - Expected: the page loads with the readout above the canvas showing the labels tick, bodies, particles and constraints, each with a readable number beside it. The bodies number is 3, and the particles and constraints numbers are greater than zero. The canvas animates.

2. Watch the tick number and the canvas for a few seconds without changing anything.
   - Expected: the tick number increases steadily while the cloth and circles move. The bodies number stays at 3, and the particles and constraints numbers stay at their opening values. No counter label or number is cut off.

3. Click Pause. Watch the canvas and tick number for a couple of seconds, then click the same pause control again to resume.
   - Expected: pausing stops the canvas motion and the tick number within a moment. Resuming makes the scene animate again and the tick number continue from where it stopped.

4. Press the `P` key once to pause. Note the current tick, then press the `.` key (period) once.
   - Expected: the tick number increases by exactly one and holds there, and the canvas advances by a tiny single step before staying still. Press `.` four more times, pausing a moment between presses: each press adds exactly one to the tick and only a small one-step movement occurs, with no continuous running between presses.

5. Press the `P` key again.
   - Expected: the scene resumes animating and the tick number starts increasing steadily again from the stepped value.

6. Click Reset.
   - Expected: the tick number drops to 0 or a very small number and starts increasing again from the beginning. The scene returns to its opening arrangement, and the bodies, particles and constraints numbers match the opening values you noted in step 1.

7. Let the scene run for a few seconds again, then press the `R` key.
   - Expected: the same reset happens: the scene returns to its opening arrangement, the tick number drops to a very small value and starts increasing again, and the bodies, particles and constraints numbers return to the opening values.
