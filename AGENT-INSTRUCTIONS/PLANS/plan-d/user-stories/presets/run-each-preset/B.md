# Run each preset

1. Open the playground and pause the running scene if it is moving too quickly to read.
   - Expected: the button reads **Play**, the scene stops, and the tick counter stops advancing.

2. Choose **Opening** in the **Preset** menu, then press **Play** (if the button reads **Play**).
   - Expected: the scene rebuilds at once and animates — a hanging cloth patch with a few falling circles. The counters show 3 bodies and 60 particles, and the tick counter climbs from 0.

3. Choose **Cloth Drape** in the **Preset** menu.
   - Expected: the scene rebuilds at once without reloading the page — a larger hanging cloth patch with falling circles below and beside it. The counters show 3 bodies and 126 particles, and the tick counter starts again near 0 and climbs.

4. Choose **Rope Drop** in the **Preset** menu.
   - Expected: the scene rebuilds at once and animates — two hanging ropes with a falling circle between them. The counters show 1 body and 24 particles, and the tick counter starts again near 0 and climbs.

5. Choose **Ball Rain** in the **Preset** menu.
   - Expected: the scene rebuilds at once and animates — many circles scattered across the top of the scene falling together. The counters show 40 bodies and 0 particles, and the tick counter starts again near 0 and climbs.

6. Choose **Stack Corner** in the **Preset** menu.
   - Expected: the scene rebuilds at once — a neat square stack of circles in a bottom corner of the scene. The counters show 16 bodies and 0 particles, and the tick counter starts again near 0 and climbs.

7. Choose **Stress** in the **Preset** menu.
   - Expected: the scene rebuilds at once and is densely filled with circles across the top of the scene. The counters show 2000 bodies and 0 particles, and the tick counter starts again near 0 and climbs while the page remains usable.

8. While **Stress** is running, look over the whole panel and scene.
   - Expected: every control label and counter value is readable and nothing overlaps or is cut off, so the presets can still be switched comfortably.

9. Choose **Opening** in the **Preset** menu again.
   - Expected: the opening scene returns at once with 3 bodies and 60 particles, confirming the menu can be revisited freely.
