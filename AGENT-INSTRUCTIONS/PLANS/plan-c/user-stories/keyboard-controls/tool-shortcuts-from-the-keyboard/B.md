# B: Tool shortcuts from the keyboard

1. Open the playground at the address given for this run in a desktop browser window and note the Readout and the centre of the canvas.
   Expected: the Readout shows 3 bodies, 60 particles and 104 constraints, and the tick is climbing.

2. Press Space to pause, then press the R key.
   Expected: the Pause button reads Play and the scene is held still with the tick at 0 and the opening counts 3, 60 and 104. The view is at its default framing with the cloth in the upper left.

3. Press the B key.
   Expected: a new round body appears centred at the centre of the canvas and stays there because the simulation is paused. The bodies counter rises from 3 to 4.

4. Click Erase in the Tools section so the pointer tool is Erase. Then press the B key again.
   Expected: a second new round body appears at the centre of the canvas and the bodies counter rises to 5. Now click on the overlapping bodies at the centre of the canvas: the Erase tool is still the selected pointer tool, so one body is removed at once and the bodies counter drops back to 4.

5. Press the E key.
   Expected: the remaining round body at the centre is erased and the bodies counter returns to 3. The cloth and the other bodies are untouched.

6. Press the C key.
   Expected: a small rectangular cloth patch appears with its pinned top row starting at the centre of the canvas and its lower rows hanging beneath. The particles counter rises from 60 to 84 and the constraints counter rises from 104 to 142. Because the simulation is paused, the patch holds its grid shape.

7. Press the period key (`.`) once and watch the new cloth patch.
   Expected: the patch advances one tick and its lower rows droop slightly, while its top row stays fixed at the centre and the counters stay at 84 particles and 142 constraints.

8. Press the R key to reset (still paused). Click Add body in the Tools section, then click about 12 pixels to the left of the centre of the canvas.
   Expected: the tick is 0 again with the opening counts. A new round body appears just left of the canvas centre and stays there because the simulation is paused.

9. Press the G key.
   Expected: a contrasting ring appears around the body just left of the centre, marking it as grabbed. The tick stays frozen.

10. Press the period key five or six times, watching the marked body.
    Expected: on each step the body moves closer to the centre of the canvas, pulled toward it rather than jumping there at once. The ring follows the body. The tick rises by 1 per press.

11. Press the G key again.
    Expected: the ring disappears and the grab is released. Press the period key once more: the body is no longer pulled toward the centre and instead begins to fall normally under gravity.

12. Click Reset, then press Space to return to the running opening scene.
    Expected: the opening counts 3, 60 and 104 are restored, the button reads Play until Space is pressed, and the simulation then resumes with the tick climbing.
