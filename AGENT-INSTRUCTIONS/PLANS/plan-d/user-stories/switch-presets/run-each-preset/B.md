# B: Run each preset

1. Open the playground at the address given for this run in a desktop browser window. Find the Scenarios section in the control panel and look at the Preset selector.
   Expected: the Preset selector is set to Opening. Its list holds six names in this order: Opening, Cloth drape, Rope drop, Ball rain, Stack corner and Stress, with Opening selected. The canvas shows a cloth patch and three circles. The Readout shows 3 bodies, 60 particles and 104 constraints. The scene is moving and the tick value is climbing.

2. Select Cloth drape in the Preset selector.
   Expected: the scene changes immediately to a regular cloth grid of 12 columns and 8 rows near the top of the canvas, and the cloth starts moving from its flat shape. The Readout shows 0 bodies, 96 particles and 172 constraints. The tick is near zero and climbing. The selector shows Cloth drape.

3. Select Rope drop.
   Expected: the scene becomes a single vertical chain of 18 particles hanging near the top of the canvas, and the chain starts moving. The Readout shows 0 bodies, 18 particles and 17 constraints. The tick is near zero and climbing.

4. Select Ball rain.
   Expected: two dozen circles of different sizes appear scattered across the upper part of the canvas and fall. The Readout shows 24 bodies, 0 particles and 0 constraints. The tick is near zero and climbing.

5. Select Stack corner.
   Expected: eight circles appear stacked in a column against the lower-left corner of the canvas. The Readout shows 8 bodies, 0 particles and 0 constraints. The tick is near zero and climbing.

6. Select Stress.
   Expected: the canvas fills with a dense field of small circles. The Readout shows 2000 bodies, 0 particles and 0 constraints. The page stays responsive and the tick keeps climbing.

7. Select Opening again.
   Expected: the opening scene returns with the cloth patch and three circles, the Readout shows 3 bodies, 60 particles and 104 constraints, and the selector displays Opening. The scene animates from its starting arrangement.