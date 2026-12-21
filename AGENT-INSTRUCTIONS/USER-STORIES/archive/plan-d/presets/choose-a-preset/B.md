# Choose a preset - detailed steps

1. Open the playground page at the address given for the run.
   - Expected: a scene is already animating on the canvas; **Preset** shows **Opening**; the readout shows 3 bodies, 60 particles and a positive constraints count; the tick value climbs as the scene runs.

2. Choose **Cloth drape** in the **Preset** list.
   - Expected: the canvas immediately shows a hanging cloth sheet in the upper part of the scene, pinned along its top row; the readout shows 0 bodies, at least 60 particles and a positive constraints count; the tick drops back to near 0 and climbs; the sheet falls and sways under gravity.

3. Choose **Rope drop** in the **Preset** list.
   - Expected: the canvas shows a single narrow hanging rope of particles; the readout shows 0 bodies, between 12 and 16 particles and a positive constraints count; the tick restarts near 0 and climbs; the rope drops and swings.

4. Choose **Ball rain** in the **Preset** list.
   - Expected: the canvas shows 24 circles falling from the upper part of the scene and bouncing on the floor; the readout shows 24 bodies, 0 particles and 0 constraints; the tick restarts near 0 and climbs.

5. Choose **Stack corner** in the **Preset** list.
   - Expected: the canvas shows a five-by-five stack of circles in the lower left corner settling together; the readout shows 25 bodies, 0 particles and 0 constraints; the tick restarts near 0 and climbs.

6. Choose **Stress** in the **Preset** list.
   - Expected: the canvas fills with many small falling circles; the readout shows 2000 bodies, 0 particles and 0 constraints; the tick restarts near 0 and climbs; the scene keeps animating and the panel controls still respond.

7. Choose **Opening** in the **Preset** list again.
   - Expected: the opening cloth patch and three circles return, looking as they did at page load; the readout shows 3 bodies, 60 particles and the same positive constraints count as in step 1; the tick drops back to near 0 and climbs.
