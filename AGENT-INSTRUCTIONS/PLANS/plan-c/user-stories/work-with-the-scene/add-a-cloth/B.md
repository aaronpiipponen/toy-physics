# B: Add a cloth patch

1. Open the playground at the address given for this run in a desktop browser window and find the Tools section and Readout.
   Expected: Add cloth is in the Tools section. The Readout shows bodies 3, particles 60 and constraints 104, and the tick is climbing.

2. Click Add cloth, then click an empty spot in the upper part of the canvas to the right of the existing cloth and clear of the bodies.
   Expected: a new small rectangular grid of dots appears with its top row fixed at the clicked height and its lower rows hanging below it. The particles counter rises from 60 to 84 and the constraints counter rises from 104 to 142.

3. Watch the new cloth patch for a couple of seconds.
   Expected: the top row stays anchored at the clicked spot while the lower rows droop, sway and settle like the opening cloth patch, with the connecting lines between the dots intact. The bodies, particles and constraints counters stay at 3, 84 and 142.

4. Click Add cloth again to clear the tool, then click another empty spot on the canvas.
   Expected: no new cloth patch appears and the counters stay at 84 particles and 142 constraints.

5. Click Reset.
   Expected: the added cloth is gone, the scene returns to the opening arrangement, and the Readout shows 60 particles and 104 constraints.
