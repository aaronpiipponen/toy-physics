# Report A: tools/erase-the-added-body

## Steps and results
- Step: Open the playground and note the opening scene
  Result: pass
  Actual: Scene already running; HUD read tick 514, bodies 3, particles 60, constraints 104. A pinned cloth was visible at upper left and three original bodies rested along the floor at the bottom.

- Step: Select the Add body tool and click an empty place of my choosing in the canvas (around 800,350)
  Result: pass
  Actual: A new white circular body appeared and fell to the floor at the right. HUD changed to bodies 4, with particles 60 and constraints 104 unchanged.

- Step: Select the Erase tool and click the added body where it rested on the floor (around 805,690)
  Result: pass
  Actual: The added body disappeared. HUD returned to bodies 3, particles 60, constraints 104. The three original bodies and the cloth remained visible and unchanged in count.

- Step: Confirm the rest of the scene keeps running after the erase, including an Erase click on empty canvas (around 900,350)
  Result: pass
  Actual: Tick continued advancing (4117 shortly after the erase, 4963 on a later read). The empty-canvas erase removed nothing: bodies stayed 3, particles 60, constraints 104, and the cloth and original bodies remained.

## What works well
- Erase removed exactly the targeted added body and no other body.
- Particle and constraint counts were untouched by adding and erasing a rigid body, so the cloth was unaffected.
- The simulation kept running throughout, before and after the erase.
- Erasing empty space was a harmless no-op rather than removing or disturbing the rest of the scene.
