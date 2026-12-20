# B: Pause and resume

1. Open the playground at the address given for this run in a desktop browser window. Find the button in the Toggles section and note the Readout tick value.
   Expected: the button reads Pause and has the ordinary unpressed button appearance, with the same shape, color and text style as Reset. The simulation is running and the tick counter is climbing.

2. Click Pause.
   Expected: the button's label changes to Play, and the button becomes visibly highlighted as pressed: it fills with a distinct accent color and border that sets it apart from an ordinary button. The tick counter stops changing and the scene stays drawn in place instead of advancing.

3. Take a screenshot, then press the Tab key once to move keyboard focus off the button.
   Expected: the pressed highlight on the Play button stays visible. It is part of the button's pressed state, not just a hover or focus effect.

4. Click Play.
   Expected: the button's label returns to Pause and it returns to the ordinary unpressed appearance. The tick counter starts climbing again.

5. Click Pause once more, then click Play to leave the simulation running.
   Expected: the highlighted pressed look and the Play label appear while paused, and both clear again when running. The scene resumes each time.
