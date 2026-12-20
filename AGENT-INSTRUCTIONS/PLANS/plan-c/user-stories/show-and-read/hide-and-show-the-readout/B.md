# B: Hide and show the counter readout

1. Open the playground at the address given for this run in a desktop browser window. Find the Readout and the Stats button in the Toggles section.
   Expected: the Readout shows tick, bodies, particles and constraints with their numbers, and the tick is climbing. Bodies reads 3, particles 60 and constraints 104.

2. Click Stats.
   Expected: the Readout disappears from the top of the page, taking all four counters with it. The canvas keeps animating and the rest of the controls stay in place and usable.

3. While the Readout is hidden, wait a couple of seconds, then click Add body in the Tools section and click an empty spot on the canvas.
   Expected: the canvas still accepts the click and a new round body appears and falls. There is still no Readout on the page.

4. Click Stats again.
   Expected: the Readout reappears with the tick much higher than it was before hiding, showing that the simulation kept running. The bodies counter shows 4, including the body added while the Readout was hidden.

5. Click Stats once more, then click it again to bring the Readout back, then click Reset.
   Expected: the Readout hides and shows each time Stats is clicked. After Reset the Readout shows 3 bodies, 60 particles and 104 constraints with the tick near zero and climbing.
