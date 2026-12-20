# B: Reset the selected preset

1. Open the playground at the address given for this run in a desktop browser window. In the Scenarios section, select Cloth drape in the Preset selector.
   Expected: a flat rectangular cloth grid appears near the top of the canvas. The Readout shows 0 bodies, 96 particles and 172 constraints, and the tick is near zero and climbing.

2. Let the cloth run for a few seconds until it has visibly dropped or draped and the tick is well above zero, then click Reset.
   Expected: the cloth snaps back to the same flat rectangular grid in the same place on the canvas. The tick drops back near zero and climbs again. The Preset selector still shows Cloth drape, and the counts are still 0 bodies, 96 particles and 172 constraints. It does not rebuild the Opening scene.

3. Let the cloth run again for a few seconds and click Reset once more.
   Expected: the cloth returns to the same flat starting grid in the same spot with the same shape, and the tick drops back near zero. Repeating Reset shows the same starting arrangement every time.

4. Select Rope drop in the Preset selector, let it run until the chain has moved well away from a straight line, then click Reset.
   Expected: the vertical 18-particle chain returns to its starting arrangement near the top of the canvas. The Preset selector still shows Rope drop, the Readout shows 0 bodies, 18 particles and 17 constraints, and the tick is near zero and climbing. It does not rebuild Cloth drape or Opening.