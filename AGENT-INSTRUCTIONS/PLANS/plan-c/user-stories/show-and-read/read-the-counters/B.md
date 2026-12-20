# B: Read the counters as the scene changes

1. Open the playground at the address given for this run in a desktop browser window and find the Readout at the top of the page.
   Expected: the Readout lists tick, bodies, particles and constraints, each with its number beside it. Bodies shows 3, particles 60 and constraints 104, and the tick is climbing several times a second.

2. Watch the Readout without touching anything for a few seconds.
   Expected: the tick keeps climbing on its own while bodies, particles and constraints stay at 3, 60 and 104, matching the cloth patch of 60 dots and the 3 round bodies drawn on the canvas.

3. Click Pause in the Toggles section.
   Expected: the tick stops at a fixed number and stays there. The other three counters stay at 3, 60 and 104.

4. Click Play.
   Expected: the tick starts climbing again from the number it stopped at.

5. Click Add body, click an empty spot on the canvas, then click Add cloth and click another empty spot.
   Expected: after the new body, bodies reads 4. After the new cloth, particles reads 84 and constraints reads 142, while bodies stays at 4.

6. Click Erase, click any round body, then click one dot of the added cloth.
   Expected: bodies drops back to 3. Particles drops to 83, and constraints drops below 142 because the lines attached to the erased dot are gone. The tick is still climbing throughout.

7. Click Reset in the Scenarios section.
   Expected: the tick drops back to zero or a few ticks and climbs again. Bodies reads 3, particles 60 and constraints 104.
