# Report A: dragging/drag-a-body

## Steps and results
- Step: Opened http://127.0.0.1:8912/ and observed the opening scene
  Result: pass
  Actual: The page loaded as "Physics playground" with tick advancing (e.g. tick 464, later 825), `bodies 3 particles 60 constraints 104`, a pinned cloth patch, and white round bodies falling and settling on the floor at the bottom of the canvas. The Tools group showed Drag, Add body, Add cloth and Erase.
- Step: Paused, reset to tick 0, selected the Drag tool, and point-clicked the large round body on the right of the cloth (about 420, 325 in the 1280x720 viewport)
  Result: fail
  Actual: No visible grab or movement of the body; the scene stayed at tick 0 because it was paused. The available browser tools provide point clicks only — there is no press-and-drag (pointer down, move, release) action — so a continuous drag could not be performed.
- Step: Resumed play, selected Drag again, point-clicked the settled large body at the floor (about 420, 700), then point-clicked a destination up and to the right (700, 400), and took a screenshot
  Result: fail
  Actual: The body did not move toward the second point and remained settled at the floor (tick advanced to 2394, then 4162 in later screenshots). A later point-click on the same body followed by ArrowUp also produced no movement. Separate clicks are not a drag, so the "grabbing and moving the pointer pulls the body" goal could not be confirmed with these tools.
- Step: Letting go leaves the body to the simulation again
  Result: pass
  Actual: After the click attempts the simulation kept running (tick kept increasing, Pause remained available) and the bodies stayed under the simulation at the floor. No body was left stuck in a grabbed state. This only covers release after separate clicks, not release after a real drag.

## Bugs
### Dragging a body could not be verified / no movement from point clicks
- Steps: Open the playground, click Drag in the Tools group, then click on a round body (e.g. the large settled body near 420, 700) and then click at 700, 400; screenshot.
- Expected: Grabbing the body and moving the pointer pulls the body with the pointer; letting go returns it to the simulation.
- Actual: The body did not move. Caveat: the tester browser exposes only point clicks, not a press-move-release drag, so this may be a test-harness limitation rather than a product defect. It needs re-testing with a real drag gesture before being counted as a product bug.

## Improvements
- The tester/browser harness needs a drag (mouse down, move, up) primitive to test canvas dragging stories like this one.
- A visible grab affordance (e.g. highlighting the grabbed body or a pull line from pointer to body) would make drag state judgeable from screenshots; no such feedback was visible after clicking a body with the Drag tool selected.

## What works well
- The opening scene animated as described: round bodies fell and settled at the floor while the tick counter advanced.
- Pause/Play and Reset worked (Reset returned to tick 0 with the bodies at their start positions).
- After the interaction attempts, the simulation continued normally with no body left apparently grabbed.
