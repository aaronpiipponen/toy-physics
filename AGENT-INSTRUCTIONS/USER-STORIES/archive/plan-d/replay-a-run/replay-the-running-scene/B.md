# B: Replay the running scene

1. Open the playground at the address given for this run in a desktop browser window. In the Scenarios section, select Rope drop in the Preset selector and let it run until the tick is above 200 and the chain has visibly moved away from a straight vertical line.
   Expected: the Readout shows 0 bodies, 18 particles and 17 constraints, and the tick is climbing.

2. Click Replay.
   Expected: the scene returns to the starting vertical chain of 18 particles near the top of the canvas. The tick drops back near zero and climbs again. The Preset selector still shows Rope drop, the Readout still shows 18 particles and 17 constraints, and no alert message appears. The chain keeps moving from the starting arrangement.

3. Let the chain run again until the tick is above 200, then click Pause. Note the frozen drooped shape.
   Expected: the Pause button reads Play and the tick stops at its current value.

4. While paused, click Replay.
   Expected: the scene returns to the starting vertical chain, and the tick drops to zero and stays there with the Pause button still reading Play, so the replay stays paused. No alert message appears.

5. Click Play.
   Expected: the button reads Pause, the tick starts climbing from zero, and the chain moves on from its starting arrangement.