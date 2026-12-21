# Add a cloth patch and erase a particle from it

## Steps

1. Set the browser viewport to a phone size, about 390 pixels wide and 844 pixels tall, and open the playground page at the address the tester session is configured to load.
   - Expected: the page loads with the readout, tool buttons and toggles above an animating canvas. The cloth patch and three solid circles are visible. Note the numbers beside particles and constraints.

2. Click Pause, then click the Add cloth button and press an open spot in the upper-middle part of the canvas, leaving clear space to its right and below and staying away from existing items.
   - Expected: a small rectangular patch of 4 columns and 3 rows of dots joined by lines appears with its top-left dot at the spot you pressed. Its whole top row stays fixed in place while the scene is paused. The particles number and the constraints number both increase.

3. Click the same pause control again to let the scene run, and watch the new patch for several seconds.
   - Expected: the patch hangs from its fixed top row, drops and sways under its own weight while its lines stay connected. The particles and constraints numbers keep their increased values, and the rest of the scene keeps moving.

4. Click Pause again, click the Erase button, and press on a corner dot on the bottom row of the new patch.
   - Expected: exactly that dot disappears, together with every line attached to it. The neighbouring dots remain. The particles number decreases by one, and the constraints number decreases by the number of lines that were attached to the erased dot. Other items in the scene are unchanged.

5. Click the same pause control again to resume the scene.
   - Expected: the remaining part of the patch keeps moving without the erased dot, and the missing dot and its lines do not return.

6. With Erase still selected, press an empty area of the canvas well away from all items.
   - Expected: nothing is erased and the counters stay unchanged.
