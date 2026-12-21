# Steps

1. Open the physics playground page at the configured address.
   - Expected: the top of the page shows four labelled counters — tick, bodies, particles and constraints — each with a number, along with Pause and Reset buttons.
2. Read the counters right after the page loads, then wait about two seconds without touching anything.
   - Expected: the tick number increases steadily. The bodies, particles and constraints numbers are each non-zero and stay steady while the scene runs.
3. Compare the bodies counter with the scene.
   - Expected: the bodies count matches the number of circular bodies visible on the canvas.
4. Click Pause and wait about two seconds.
   - Expected: the button now reads Play, and the tick number stops increasing (allowing at most a brief moment for the current frame to finish). The other counter numbers stay steady.
5. Click Play and wait about two seconds.
   - Expected: the button reads Pause again, and the tick number starts increasing again.
6. Click Reset.
   - Expected: the tick number drops sharply back to zero (or a very small number and then climbs from there), the scene returns to its opening layout, and the bodies, particles and constraints counters still show their non-zero opening counts.

# Pass condition

The readout shows the four labelled counters, the tick counter moves while the scene runs, Pause stops it, Play resumes it, and Reset restarts it.
