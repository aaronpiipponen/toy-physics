# Watch the readout counters move and match the scene - steps

1. Open the physics playground page in a browser window about 1280 by 800.
   - Expected: the readout at the top shows the labels tick, bodies, particles and constraints, each with a visible number. Bodies reads 3, particles reads 125 and constraints reads 195. Tick shows a small number that is already increasing.

2. Watch the readout for a few seconds without touching anything.
   - Expected: tick increases steadily and never jumps backward or freezes while the scene is animating. Bodies, particles and constraints stay at 3, 125 and 195 without flickering or dropping to zero.

3. Compare the counts with the canvas.
   - Expected: bodies 3 matches the three circles on the canvas; particles 125 is plausible for the many small dots making up the two cloth patches, the soft-body ring and the rope; constraints 195 is plausible for the mesh lines joining all those dots.

4. Keep watching for several more seconds while the circles bounce and settle, the patches drape and the rope swings.
   - Expected: the three counts stay steady at 3, 125 and 195 while tick keeps climbing, so the readout tracks the scene rather than any transient motion.
