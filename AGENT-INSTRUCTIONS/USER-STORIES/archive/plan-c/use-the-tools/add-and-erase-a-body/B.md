# Add a body at the pointer and erase it again

## Steps

1. Set the browser viewport to a phone size, about 390 pixels wide and 844 pixels tall, and open the playground page at the address the tester session is configured to load.
   - Expected: the page loads with the readout, tool buttons and toggles above an animating canvas holding the cloth patch and three solid circles. Note the current number beside bodies; it is 3.

2. Click Pause.
   - Expected: the canvas stops moving and the tick number stops increasing.

3. Click the Add body button, then press an open spot near the middle of the canvas, well away from the cloth, the existing circles and the canvas edges.
   - Expected: one new solid circle appears centred on the spot you pressed and stays there while the scene is paused. The bodies number increases by exactly one.

4. Click the same pause control again to let the scene run.
   - Expected: the new circle begins falling toward the floor, stays inside the canvas and settles at the bottom. The cloth and the other circles keep moving, and the bodies number keeps the increased value. Note the horizontal position where the new circle landed.

5. Wait for the new circle to settle, click Pause again, and click the Erase button. Press on the newly added circle at the position you noted.
   - Expected: that circle disappears at once. The bodies number decreases by one, back to 3. The other circles and the cloth patch remain unchanged.

6. Click the same pause control again to resume the scene.
   - Expected: the erased circle does not return. The remaining items continue moving and the tick number advances.

7. With Erase still selected, press an empty area of the canvas well away from every dot, circle and cloth line.
   - Expected: nothing is erased. The canvas and the bodies, particles and constraints numbers stay unchanged.
