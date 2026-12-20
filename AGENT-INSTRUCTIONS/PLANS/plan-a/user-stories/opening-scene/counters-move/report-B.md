# Report B: opening-scene/counters-move

## Steps and results
- Step: Open the physics playground page at http://127.0.0.1:8912/ in the browser (viewport 1280x720).
  Result: fail
  Actual: The readout shows `tick 576  bodies 3  particles 60  constraints 104`. Labels tick, bodies, particles and constraints are visible with numbers, bodies reads 3 and tick is already increasing, but particles reads 60 (expected 125) and constraints reads 104 (expected 195). The canvas shows only one cloth patch (a 10x6 grid) and three circles; no second cloth patch, soft-body ring or rope is visible.
- Step: Watch the readout for a few seconds without touching anything.
  Result: pass (for motion) / fail (for values)
  Actual: tick climbed 576 -> 1066 and then to 2118 over the watch period, never jumping backward or freezing. Bodies, particles and constraints stayed steady at 3, 60 and 104 with no flickering or drops to zero, but the values are 60 and 104 rather than the expected 125 and 195.
- Step: Compare the counts with the canvas.
  Result: partial
  Actual: bodies 3 matches the three circles on the canvas. particles 60 matches the single visible 10x6 cloth patch (60 dots). constraints 104 matches the 104 mesh lines of that one patch (9x6 horizontal + 10x5 vertical). The second cloth patch, soft-body ring and rope the story expects are not on the canvas, and the counts track only the one patch rather than 125 particles / 195 constraints.
- Step: Keep watching for several more seconds while the circles bounce and settle, the patches drape and the rope swings.
  Result: pass (for steadiness) / fail (for scene)
  Actual: tick kept climbing (to 2118 and beyond) while bodies, particles and constraints stayed steady at 3, 60 and 104. Only the single patch and three circles were present; no second patch, ring or rope was seen to drape or swing. The counts did track the visible scene, but the scene itself is missing the expected elements.

## Bugs
### Readout and scene do not match the expected opening scene
- Steps: Open http://127.0.0.1:8912/ (viewport 1280x720) and read the top readout and view the canvas.
- Expected: particles reads 125 and constraints reads 195; the canvas shows two cloth patches, a soft-body ring and a rope along with the three circles; the counts match those elements.
- Actual: particles reads 60 and constraints reads 104; the canvas shows only one 10x6 cloth patch and three circles. No second cloth patch, soft-body ring or rope is present.

## What works well
- The readout labels tick, bodies, particles and constraints are always visible with their numbers.
- tick increases smoothly and steadily (576 -> 1066 -> 2118), never freezing or jumping backward, with no interaction.
- bodies stays at 3 and matches the three circles on the canvas.
- particles and constraints stay steady and match the single visible cloth patch (60 dots, 104 mesh lines); the readout tracks the scene rather than transient motion.
