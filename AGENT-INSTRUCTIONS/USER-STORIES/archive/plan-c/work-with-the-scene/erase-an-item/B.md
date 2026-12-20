# B: Erase an item and its trail

1. Open the playground at the address given for this run in a desktop browser window. Note the Readout and the Tools section.
   Expected: the Readout shows bodies 3, particles 60 and constraints 104, and the tick is climbing. Erase is in the Tools section.

2. Click Erase, then click on a round body.
   Expected: the body disappears at once and the bodies counter drops from 3 to 2. Then click a blank spot on the canvas away from all items: nothing disappears and the counters do not change.

3. Click one of the lower dots of the hanging cloth patch.
   Expected: that dot disappears, the particles counter drops by 1, and the constraints counter drops because the lines attached to that dot are gone too.

4. Click one of the pinned dots on the top row of the cloth patch.
   Expected: the pinned dot is also erased. The particles counter drops by 1 again and the constraints counter drops again.

5. In the Toggles section, click Trails, wait a second while the scene moves, then click Pause.
   Expected: trail lines appear behind the moving items. Clicking Pause freezes the scene and stops the tick at a fixed number.

6. With the simulation still paused and Erase still selected, click on a round body that has a visible trail behind it (after the scene has moved for a couple of seconds every bouncing body has one).
   Expected: the body disappears together with its trail immediately, while the tick value does not change. The trails of the remaining items stay where they are, and the bodies counter drops by 1.

7. Click Erase again to clear the tool, then click on another round body.
   Expected: the body is not erased, no ring or removal happens, and the counters do not change.

8. Click Play to resume, then click Reset.
   Expected: the opening scene returns and the Readout shows 3 bodies, 60 particles and 104 constraints.
