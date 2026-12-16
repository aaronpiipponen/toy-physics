# Report B: tools/erase-the-added-body

## Steps and results
- Step: Open the playground and let the opening scene start moving.
  Result: pass
  Actual: Scene animated (tick advancing, e.g. 433–437 in successive reads); bodies counter showed the opening count of 3, with 60 particles and 104 constraints.
- Step: Click the Add body button in the Tools group, then click once on an empty area near the top of the canvas (point 900,300).
  Result: pass
  Actual: A new round body appeared near the clicked point (it then fell to the floor at bottom-right); bodies counter went from 3 to 4.
- Step: Click the Pause button so the scene holds still, and note where the new body is resting.
  Result: pass
  Actual: Button read Play; tick froze at 1733 across repeated reads/screenshots. The new body was resting on the floor at the bottom-right (around x=900), alongside the three opening bodies at bottom-left.
- Step: Click the Erase button in the Tools group.
  Result: pass
  Actual: Erase became the active tool, as confirmed functionally by the next step erasing the clicked body; scene remained paused at tick 1733 with bodies still 4.
- Step: Click directly on the new body you added (point 900,697, its resting centre).
  Result: pass
  Actual: That body disappeared from the scene.
- Step: Read the bodies counter and look over the rest of the scene.
  Result: pass
  Actual: Bodies counter was back to the opening count of 3 (particles 60, constraints 104 unchanged); the three opening round bodies and the cloth patch were still present.
- Step: Click the Play button to resume.
  Result: pass
  Actual: Button read Pause again and the tick advanced (1733 → 2227 in the following read); the remaining scene resumed moving with bodies still 3 and the erased body gone.

## Improvements
- The selected tool (e.g. Erase after clicking it, Add body after clicking it) was not clearly distinguishable from the unselected Tools buttons in the page screenshots; a clearer selected-state highlight would make the active tool easier to confirm visually. Functionally the correct tool was active in each case.

## What works well
- Bodies counter accurately tracked the opening count (3), the added body (4), and the erasure (back to 3).
- Pause froze the tick and motion completely (tick stayed at 1733), making the resting added body easy to click.
- Erase removed only the clicked added body, leaving the opening bodies, cloth, particles and constraints untouched, and Play resumed the scene normally.
