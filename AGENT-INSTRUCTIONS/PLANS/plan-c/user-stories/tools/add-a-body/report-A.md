# Report A: tools/add-a-body

## Steps and results
- Step: Opened http://127.0.0.1:8912/ and inspected the opening scene
  Result: pass
  Actual: The scene was already running (tick advancing, e.g. tick 467), showing a cloth patch and three white circular bodies resting at the bottom. The HUD read `bodies 3 particles 60 constraints 104`.
- Step: Clicked the "Add body" button in the Tools group (e2)
  Result: pass
  Actual: The button was clicked with no error; the scene kept running and no body was added yet (still `bodies 3`).
- Step: Clicked an empty area of the canvas at approximately (900, 400)
  Result: pass
  Actual: The HUD body count rose from 3 to 4, and a new white circular body appeared at the bottom of the canvas at roughly the clicked x-position, resting on the floor line like the pre-existing bodies. Particle and constraint counts were unchanged (60 / 104).
- Step: Repeated the procedure — clicked "Add body" again, then clicked the canvas at approximately (700, 300)
  Result: pass
  Actual: The HUD body count rose from 4 to 5, and a second new white circular body appeared at the bottom at roughly x=700, again resting on the floor. As with the first added body, it had travelled from the click point down to the floor between the click and the screenshot, consistent with falling under gravity like the bodies already in the scene.

## What works well
- Selecting "Add body" and then clicking the canvas adds exactly one new circular body per click, at the clicked x-position.
- Added bodies fall to the floor and come to rest there, matching the behaviour of the bodies present in the opening scene.
- The HUD body counter updates immediately to reflect each added body (3 → 4 → 5), while unrelated counts (particles, constraints) stay unchanged.
