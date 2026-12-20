# B: Show and hide trails

1. Open the playground at the address given for this run in a desktop browser window and look at the moving scene.
   Expected: the cloth patch sways and the round bodies fall and bounce. There are no trailing lines behind any item yet. Trails is in the Toggles section.

2. Click Trails.
   Expected: thin trail lines appear behind the moving bodies and the swaying cloth dots. The trails sit behind each item and grow as the items move.

3. Wait a few seconds without clicking anything.
   Expected: each trail follows the actual path of its item and stays a short recent history rather than stretching across the whole canvas. The scene keeps running and the tick keeps climbing.

4. Click Trails again.
   Expected: all trail lines disappear at once and the scene returns to the plain view of bodies and cloth.

5. Click Trails a third time, wait a second, then click Trails once more.
   Expected: the recent trails appear again when Trails is clicked on, then disappear when it is clicked off, leaving no trails on the canvas.
