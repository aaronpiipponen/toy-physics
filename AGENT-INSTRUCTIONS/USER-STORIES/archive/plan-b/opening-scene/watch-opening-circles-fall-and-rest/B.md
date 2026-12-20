# Watch the opening circles fall and come to rest on the floor

## Steps

1. Open the playground page in the browser at the address the tester session is configured to load.
   - Expected: the page loads with the canvas filling most of the view, the readout above it showing tick, bodies, particles and constraints, and the Pause and Reset buttons. No error dialog and no blank canvas appears. Three solid circles of different sizes are visible in the upper part of the canvas, above the thin horizontal floor line along the bottom, with the cloth patch near the upper-left.

2. Watch the three circles for the first few seconds after the page opens.
   - Expected: all three circles fall downward on their own from their starting heights toward the floor line. They move smoothly, stay near their starting horizontal positions (left, middle and right parts of the canvas), and none disappears or leaves the canvas.

3. Keep watching until each circle reaches the floor line at the bottom of the canvas.
   - Expected: each circle meets the floor line with at most a small bounce, then settles with its bottom edge resting on the line. No circle passes through or below the floor, sinks out of view, or gets cut off at a canvas edge.

4. Watch the settled circles for several more seconds without touching the controls.
   - Expected: all three remain still at rest on the floor line at their horizontal positions. None drifts sideways, jitters, keeps bouncing, sinks, or slides off the canvas. All three stay clearly visible as filled shapes distinct from the canvas background, and none overlaps another circle.
