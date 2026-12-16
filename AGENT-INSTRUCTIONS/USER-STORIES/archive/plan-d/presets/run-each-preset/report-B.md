# Report B: presets/run-each-preset

## Steps and results
- Step: 1. Open the playground and pause the running scene.
  Result: pass
  Actual: Button changed from **Pause** to **Play**; tick read 623 on two consecutive reads and did not advance.

- Step: 2. Choose **Opening** in the **Preset** menu, then press **Play**.
  Result: fail
  Actual: Counters showed 3 bodies and 60 particles and the scene animated after Play, but it did not rebuild or reset: the tick continued from 623 to 1189 instead of climbing from 0. Opening was already the selected preset, and re-choosing it did not restart the scene (the falling circles were already settled at the bottom).

- Step: 3. Choose **Cloth Drape** in the **Preset** menu.
  Result: pass
  Actual: Scene rebuilt without page reload as a larger hanging cloth patch with circles below; counters showed 3 bodies and 126 particles; tick restarted well below its previous value (512 on first read) and climbed.

- Step: 4. Choose **Rope Drop** in the **Preset** menu.
  Result: pass
  Actual: Scene rebuilt as two hanging ropes with a falling circle between/below them; counters showed 1 body and 24 particles; tick restarted and climbed (988 on first read after the change, down from the prior scene's higher tick).

- Step: 5. Choose **Ball Rain** in the **Preset** menu.
  Result: pass
  Actual: Scene rebuilt with many circles across the scene (already fallen to the floor by first screenshot); counters showed 40 bodies and 0 particles; tick restarted (541 on first read) and climbed.

- Step: 6. Choose **Stack Corner** in the **Preset** menu.
  Result: pass
  Actual: Counters showed 16 bodies and 0 particles and tick restarted and climbed (1450 on first screenshot). Circles were visible in a row at the bottom-right corner, largely below the 720px viewport fold, so the full square stack could not be seen without scrolling the page (scrolling did not move the canvas into view).

- Step: 7. Choose **Stress** in the **Preset** menu.
  Result: pass
  Actual: Counters showed 2000 bodies and 0 particles; tick restarted (1174 on first read) and climbed (1929 shortly after); the page remained usable.

- Step: 8. While **Stress** is running, look over the whole panel and scene.
  Result: pass
  Actual: All control labels (Preset, Slot name, Save, Saved slot, Load, Export, Import, Replay, Pause, Reset) and counter values (tick, bodies, particles, constraints) were readable with no overlapping or cut-off text.

- Step: 9. Choose **Opening** in the **Preset** menu again.
  Result: pass
  Actual: Opening scene returned at once; counters showed 3 bodies and 60 particles and the tick restarted (468 on first read, down from Stress's ~1929) and climbed.

## Bugs
### Re-choosing the already-selected preset does not rebuild/reset the scene
- Steps: Open playground (Opening loads by default), press Pause (tick settles at 623), choose **Opening** in the Preset menu again, then press Play.
- Expected: Scene rebuilds at once and tick counter climbs from 0 (step 2).
- Actual: No rebuild and no tick reset; tick continued from 623 to 1189 after Play. Choosing a *different* preset and then returning to Opening (step 9) does rebuild and reset correctly.

## Improvements
- The scene canvas extends below the browser viewport fold at 1280x720, so bottom-corner content (Stack Corner stack, Stress pile) is only partly visible; fitting the canvas to the viewport or making the page scrollable to it would help.

## What works well
- Pause/Play toggling works and the tick counter stops accurately when paused.
- Switching between different presets rebuilds the scene immediately without a page reload, with exactly the expected body/particle counters for every preset: Opening 3/60, Cloth Drape 3/126, Rope Drop 1/24, Ball Rain 40/0, Stack Corner 16/0, Stress 2000/0.
- Stress (2000 bodies) keeps the panel fully readable and usable.
- The Preset menu can be revisited freely: returning to Opening from Stress restores 3 bodies / 60 particles with a restarted tick.
