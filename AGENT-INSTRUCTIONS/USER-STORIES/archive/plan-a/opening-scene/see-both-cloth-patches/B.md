# See both cloth patches in the opening scene

## Steps

1. Open the playground page in the browser at the address the tester session is configured to load.
   - Expected: the page loads with a canvas filling most of the view, a readout showing tick, bodies, particles and constraints, and Pause and Reset buttons. No error dialog or blank canvas appears.

2. Look at the upper-left area of the canvas.
   - Expected: one cloth patch is drawn as a grid of many small particles joined by thin lines. Its top row stays fixed near the top-left of the canvas while the rest of the grid hangs below it and bends to the right.

3. Look below that first patch for the second cloth patch.
   - Expected: a second, separate grid of the same kind of particles and constraint lines hangs lower on the canvas. It is distinct from the first patch, with a clear gap between them, and its top row also stays fixed while the grid below bends.

4. Watch the two patches for several seconds while the scene runs.
   - Expected: both patches remain visible at the same time and keep their grid shape; their lower rows sway and shift while the pinned top rows stay in place. Neither patch vanishes or collapses into a single point.

5. Wait until the falling circles have settled on the floor and check the two patches again.
   - Expected: both cloth patches are still drawn and still distinct, with their particle grids and constraint lines readable against the canvas background.
