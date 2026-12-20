# B: Pause and resume with the button

1. Open the playground at the address given for this run in a desktop browser window and look at the scene, the Pause button and the Readout.
   Expected: the Pause button is in the Toggles section and reads Pause. The scene is moving and the tick counter is climbing.

2. Click Pause.
   Expected: the button's label changes to Play. The tick counter stops changing and stays at a fixed number. The cloth stops swaying and the bodies hold still where they are, still drawn on the canvas.

3. Wait two seconds without clicking anything.
   Expected: the tick is still the same number, and the cloth and bodies stay frozen in place.

4. Click Play.
   Expected: the button's label returns to Pause. The tick counter starts climbing again from the number it had stopped at, and the cloth and bodies continue moving from where they were held.

5. Click Pause again, wait a moment, then click Play to leave the simulation running.
   Expected: each click holds the scene still and freezes the tick when it shows Play, and resumes motion and the climbing tick when it shows Pause.
