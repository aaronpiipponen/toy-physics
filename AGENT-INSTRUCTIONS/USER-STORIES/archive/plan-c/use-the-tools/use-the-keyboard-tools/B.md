# Use the keyboard to place, pull and erase items

## Steps

1. Set the browser viewport to a phone size, about 390 pixels wide and 844 pixels tall, and open the playground page at the address the tester session is configured to load.
   - Expected: the page loads with the readout, controls and an animating canvas holding the cloth patch and three solid circles. Note the bodies, particles and constraints numbers.

2. Click Pause to hold the scene still, then press the Right, Left, Up and Down arrow keys one at a time.
   - Expected: a small crosshair appears near the centre of the canvas and sits one short step in the direction of the arrow you pressed. Each further arrow press moves it the same short step in that direction. It stays on the canvas. No item moves and no counter changes.

3. Press the `B` key.
   - Expected: one new solid filled circle appears centred on the crosshair and stays there while the scene is paused. The bodies number increases by one.

4. Press the `G` key, then click the pause control again to let the scene run.
   - Expected: a bright ring appears around the new circle when G is pressed. Once the scene runs, the body is pulled toward the crosshair. Press the Right arrow key several times: the crosshair moves right and the body follows it while still ringed, instead of vanishing or jumping away.

5. While the body is still held by G, press the `B` key once and then the `C` key once.
   - Expected: no new body or cloth patch appears, and the bodies, particles and constraints numbers stay unchanged.

6. Press the `G` key again.
   - Expected: the ring disappears. The body is no longer pulled toward the crosshair and falls under gravity, while the rest of the scene keeps moving.

7. Click the pause control to hold the scene still again. Use the arrow keys to move the crosshair to a clear open part of the canvas and press the `C` key.
   - Expected: a small cloth patch appears with its top-left dot at the crosshair and stays there while paused. The particles and constraints numbers both increase.

8. Use the arrow keys to move the crosshair onto one of the dots in the new cloth patch, then press the `E` key.
   - Expected: that dot disappears together with the lines attached to it. The particles number decreases by one and the constraints number decreases by the attached lines. The crosshair stays where it is.

9. Click the pause control again to let the scene run.
   - Expected: the remaining items animate normally and the tick number advances.
