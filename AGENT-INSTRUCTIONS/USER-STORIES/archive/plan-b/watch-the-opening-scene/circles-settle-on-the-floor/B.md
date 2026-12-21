# Circles settle on the floor

Run this check in a desktop browser window about 1280 pixels wide with the physics playground page open.

1. Look at the page.
   Expected: a header strip shows the readout (tick, bodies, particles, constraints) together with the Pause and Reset buttons. Below it a large dark canvas fills the rest of the window, with a thin horizontal floor line across it near the bottom edge. In the upper left of the canvas hangs a cloth patch: small violet dots joined by thin pale lines, held along its top row. Three solid pale circles of clearly different sizes are on the canvas, either still in the air or already resting on the floor line. All three are fully inside the canvas and stand out clearly against the dark background.

2. Click Reset once and watch the canvas.
   Expected: the opening scene is rebuilt. The cloth patch hangs from its top row again, and the three circles are back in their starting positions high in the canvas: the medium circle on the left over the upper part of the cloth, the smaller circle higher up and to its right, and the largest circle lower down and further right, past the cloth's right edge. The circles fall downward from there. Depending on when you look, you may see them high up, partway down, or just reaching the floor; they never travel upwards, sideways or out of the canvas. A circle may bounce slightly when it meets the floor.

3. Wait about two seconds, then look at the canvas again.
   Expected: all three circles rest on the floor line near the bottom of the canvas, in a row on the left side. Each circle's bottom edge meets the floor line. Left to right they are the medium circle, the small circle and the largest circle, in the order they started. They do not touch or overlap each other, and none is below the floor line or past a side edge of the canvas.

4. Leave the page untouched for several seconds, then look at the canvas again.
   Expected: the three circles are still in the same resting spots on the floor and have not moved: no jitter, no slow rolling sideways and no sinking into or through the floor. The scene is still running rather than frozen: the tick value in the readout keeps advancing while the circles hold still. The cloth patch's own motion is not part of this check.
