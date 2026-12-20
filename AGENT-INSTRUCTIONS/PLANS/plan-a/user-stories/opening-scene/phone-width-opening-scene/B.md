# See the whole opening scene at phone width - steps

1. Open the physics playground page in a browser window sized to a phone, about 390 by 844.
   - Expected: the page fits the window width with no horizontal scrollbar. The readout at the top shows tick, bodies, particles and constraints with readable labels and numbers on one line each, and the canvas below takes the rest of the page as the largest visible area.

2. Watch the readout for a few seconds.
   - Expected: tick increases steadily; bodies reads 3, particles reads 125 and constraints reads 195. None of the labels or numbers is clipped or cut off.

3. Look at the canvas.
   - Expected: both cloth patches are visible in the upper-left area with their top rows held in place and their lower rows draping to the right. The soft-body ring, the hanging rope and all three circles are also visible inside the canvas, not hidden off the right edge and not squeezed flat against an edge.

4. Watch the scene for several seconds.
   - Expected: the cloth patches sway and settle, the ring and the rope hang and swing to the right in the wind, and the three circles drop and come to rest on the floor, all within the visible canvas.

5. Keep watching the counters while the scene plays.
   - Expected: tick keeps advancing and the three counts stay at 3, 125 and 195 throughout.
