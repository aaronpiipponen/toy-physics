# Report B: opening-scene/watch-soft-body-and-rope-swing

## Steps and results
- Step: Open http://127.0.0.1:8911/ and let the scene run for a few seconds (tick counter showed 527, later 1049).
  Result: fail
  Actual: Two cloth patches, three circles at the bottom edge, and two short diagonal chain-like objects are drawn. A loop-shaped soft body is not visible anywhere on the canvas. The HUD reads `bodies 3 particles 134 constraints 221`.
- Step: Find the soft body in the lower part of the canvas, to the left of centre (object around x≈322–340, y≈520–571).
  Result: fail
  Actual: The object at that position is a single slanted line of particles joined end to end, not a closed ring of particles with constraint lines. It does not hang as a loop, and it does not swing or tilt over time; it sits at the same fixed down-right tilt at ticks 522, 1049 and 2432.
- Step: Find the rope near the lower-left of the canvas, just left of the soft body's area (object around x≈66–84, y≈513–565).
  Result: pass
  Actual: A short chain of particles joined end to end is present, its upper end pinned near the top, the remaining particles trailing down and toward the right. (It is also completely at rest; see step 4.)
- Step: Watch the soft body and rope continuously for about ten seconds (observed from tick 522 through tick 2432, roughly 30 seconds of simulation).
  Result: fail
  Actual: Neither object moves perceptibly between screenshots spaced 8–15 seconds apart. There is no right-and-back swinging or swaying; there is no movement of the rope's free lower end at all. The cloth patches and circles are likewise frozen in the same pose. The scene reaches a static tilted pose and stays there while the tick counter advances.
- Step: Use Pause, then Play, while watching the wind-blown items.
  Result: fail
  Actual: Pause holds the current positions and freezes the tick counter at 1854 (verified across two screenshots). After Play the tick counter advances (to 2432) but the soft body and rope still do not swing toward the right; they remain exactly where they were before Pause and after Play.
- Ambiguity: The story expects both a loop-shaped soft body and a chain-shaped rope, but the page renders two nearly identical straight particle chains and no loop. Following the story's spatial hint (rope near lower-left just left of the soft body's area), the left chain at x≈75 is read as the rope and the chain at x≈330 as the soft body.

## Bugs
### Soft body renders as a straight chain instead of a closed ring
- Steps: Open http://127.0.0.1:8911/ and look at the lower-left-of-centre object around x≈330, y≈520–571.
- Expected: A closed ring of particles joined by constraint lines, pinned at its topmost particle, hanging below it and staying closed as it moves.
- Actual: A single slanted line of particles joined end to end; no loop or closed shape is visible on the canvas.

### Wind-blown soft body and rope do not swing or sway
- Steps: Open the playground and take screenshots over time (ticks 522, 1049, 2432), including after Pause then Play.
- Expected: The soft body and rope keep swinging and swaying toward the right and back; after Play both continue swinging toward the right in the wind.
- Actual: Both objects (and the cloth and circles) stay in exactly the same static pose across ~30 seconds of running ticks; the tick counter advances but nothing moves. Pause and Play hold and resume the tick counter without any change in pose or motion.

## Improvements
- The whole opening scene settles into a perfectly static pose within the first few seconds; adding a gusting/oscillating wind or lower damping would let the cloth, soft body and rope keep moving as the story describes.

## What works well
- The page loads without errors and renders the HUD counters, two cloth patches, three circles and two particle chains.
- Pause freezes the simulation and the tick counter, and Play resumes the counter.
- The rope's pinned top and down-right trailing chain shape match the story at rest.
