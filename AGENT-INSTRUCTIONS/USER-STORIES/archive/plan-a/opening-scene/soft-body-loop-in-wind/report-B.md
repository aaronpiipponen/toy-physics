# Report B: opening-scene/soft-body-loop-in-wind

## Steps and results
- Step: Open http://127.0.0.1:8911/ and let the scene appear and run for a second or two.
  Result: fail
  Actual: The page loads with the dark canvas, the readout (`tick 477  bodies 3  particles 95  constraints 146`) and the Pause/Reset buttons above it, and the tick counter advances. However, nothing drawn on the canvas changes: the same frame at tick 477 and tick 8132 (several minutes of ticks at ~60/s). The scene is displayed but not live.

- Step: Find the soft-body loop — a closed ring of dots joined by lines, top dot held — below the two cloth patches and to the left of the hanging rope.
  Result: fail
  Actual: Below the two cloth grids (which top out near y=113 and end near y=240), the only object to the left of the hanging rope is a short, straight chain of about 3-4 dots running from roughly (104, 330) to (124, 397). It is a line segment, not a closed ring/loop. Its top dot sits at (104, 330). The hanging rope to its right runs from (254, 330) down to (292, 439). The middle of the canvas is empty; no ring shape is visible anywhere.

- Step: Watch the loop for a few seconds.
  Result: fail
  Actual: Across ticks 468 → 1098 → 2353 → 2513 → 8132 the chain's dots stayed at identical pixel positions ((104, 330) to (124, 397)). There was no sagging or stretching into a loop shape, no push toward the right, and no swing around any rest position. Pause froze the tick counter at 1973 and Play resumed it; Reset restarted from tick ~468; the rendering was identical afterwards. Even the hanging rope and the cloths never moved.

- Step: Check that the loop stays whole, in the middle of the canvas, and neither collapses nor flattens nor leaves the canvas.
  Result: fail
  Actual: No closed loop exists to check. The straight chain never changes, never collapses or flattens further, and stays in the upper-left quadrant (x≈104-124, y≈330-397), not in the middle of the canvas. It does not leave the canvas.

## Bugs
### Soft-body loop is drawn as a straight line, not a closed ring
- Steps: Open http://127.0.0.1:8911/ and look below the two cloth patches, to the left of the hanging rope.
- Expected: A closed ring of small dots joined by lines, with the top dot held and the rest of the ring hanging below it.
- Actual: A short, nearly straight chain of a few dots from about (104, 330) to (124, 397); no closed ring/loop is visible.

### Scene is frozen: nothing on the canvas moves, including the loop, despite the tick counter advancing
- Steps: Open the page and watch the canvas for several seconds; optionally Reset and Pause/Play.
- Expected: The loop sags/stretches, is pushed right by the wind, and swings back and forth over several seconds, changing direction around a right-tilted rest position.
- Actual: The canvas frame is identical from tick 468 through tick 8132 (well over a minute of simulated ticks). The loop, the hanging rope and the cloth grids all stay at fixed pixel coordinates. Only the tick readout changes.

### Three white discs are clipped by the bottom edge of the canvas
- Steps: Open the page and look at the bottom edge of the canvas.
- Expected: Not part of this story; objects on the canvas should presumably be fully visible.
- Actual: Three white circles at roughly x=200, 320 and 420 are cut in half by the bottom edge of the viewport (y≈683-720).

## Improvements
- Make the canvas visibly reflect the simulation state each frame (or show that stepping has stalled) so the readout and the drawing cannot disagree.

## What works well
- Page loads on the configured URL with no errors; the readout with tick/bodies/particles/constraints is legible, and the Pause and Reset buttons work (Pause toggled to Play and stopped the tick counter; Play resumed it; Reset restarted the tick at ~468).
- The two cloth patches and the hanging rope render as expected as dot-and-line grids/chains, with their top dots held in place.
