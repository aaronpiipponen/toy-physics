# See the opening scene animate at phone width

## Steps

1. Set the browser viewport to a phone size, about 390 pixels wide and 844 pixels tall, and open the playground page at the address the tester session is configured to load.
   - Expected: the page loads without error. The readout showing tick, bodies, particles and constraints, and the Pause and Reset buttons, appear above a canvas that fills most of the remaining page.

2. Look at the canvas at this width.
   - Expected: both cloth patches are visible as two separate grids of particles and constraint lines, the soft body appears as a closed ring hanging from its top particle, and the rope appears as a chain hanging from its top end. None of these items is clipped off the right or bottom edge of the canvas.

3. Watch the scene for several seconds.
   - Expected: the cloth patches, soft body and rope all animate. The lower rows of the cloth, the soft body ring and the rope trail all swing toward the right in the wind while their pinned tops stay in place. The falling circles settle on the floor.

4. Check the readout while the scene runs.
   - Expected: the tick counter increases, and the bodies, particles and constraints counters show readable non-zero numbers. No counter label or number is cut off.

5. Click Pause and then Play.
   - Expected: Pause stops the scene motion and the tick counter; Play resumes both. The opening items are still visible and moving after resuming.

6. Click Reset.
   - Expected: the scene returns to its opening arrangement at phone width, with both cloth patches, the soft body and the rope visible and animating again, and the tick counter restarting from a small value.
