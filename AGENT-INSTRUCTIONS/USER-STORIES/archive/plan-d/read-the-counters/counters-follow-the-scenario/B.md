# B: Counters follow the scenario

1. Open the playground at the address given for this run in a desktop browser window. Find the Readout and the Scenarios section.
   Expected: the Readout lists tick, bodies, particles and constraints, each with a number beside its name, clearly readable on one line each. The opening scene is running: bodies shows 3, particles shows 60 and constraints shows 104. The tick is climbing several times a second.

2. Watch the Readout without clicking anything for a few seconds.
   Expected: the tick keeps climbing on its own. Bodies, particles and constraints stay at 3, 60 and 104 and match the cloth patch and three circles drawn on the canvas.

3. Select Cloth drape in the Preset selector.
   Expected: the tick drops back near zero and starts climbing again. The Readout shows 0 bodies, 96 particles and 172 constraints, matching the cloth grid on the canvas.

4. Select Ball rain.
   Expected: the tick drops back near zero and climbs. The Readout shows 24 bodies, 0 particles and 0 constraints.

5. Select Stack corner.
   Expected: the tick drops back near zero and climbs. The Readout shows 8 bodies, 0 particles and 0 constraints.

6. Select Stress.
   Expected: the tick drops back near zero and climbs. The Readout shows 2000 bodies, 0 particles and 0 constraints, and every counter is readable without clipping or going blank.

7. Select Opening again and click Reset.
   Expected: the tick drops back near zero and climbs. The Readout shows 3 bodies, 60 particles and 104 constraints again.