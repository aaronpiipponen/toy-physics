# Switch presets and run each scene - steps

1. Open the physics playground page.
   - Expected: the **Preset** list shows Opening selected. The canvas shows a cloth patch hanging near the top and three circles falling below it. The readout shows a tick near zero and advancing, bodies 3, particles 60 and constraints 104.

2. Choose **Cloth drape** from the **Preset** list.
   - Expected: the canvas immediately shows a 12 by 8 cloth patch near the top, with no circles. The readout shows bodies 0, particles 96, constraints 172. The tick counter restarts near zero and advances while the cloth drapes.

3. Choose **Rope drop** from the **Preset** list.
   - Expected: the canvas shows one vertical chain of 14 particles. The readout shows bodies 0, particles 14, constraints 13. The tick restarts near zero and advances.

4. Choose **Ball rain** from the **Preset** list.
   - Expected: 24 circles appear across the upper part of the canvas and fall. The readout shows bodies 24, particles 0, constraints 0. The tick restarts near zero and advances.

5. Choose **Stack corner** from the **Preset** list.
   - Expected: 12 circles appear grouped in a block in the bottom-left corner. The readout shows bodies 12, particles 0, constraints 0. The tick restarts near zero and advances.

6. Choose **Stress** from the **Preset** list.
   - Expected: the canvas fills with a dense field of many small circles. The readout shows bodies 2000, particles 0, constraints 0. The scene keeps animating and the page still responds when you point at or click a control.

7. Choose **Opening** from the **Preset** list again.
   - Expected: the opening cloth-and-circles scene is rebuilt at its starting arrangement. The tick restarts near zero and advances, the readout returns to bodies 3, particles 60, constraints 104, and **Preset** still shows Opening.
