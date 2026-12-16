# Report B: working-with-bodies/drag-a-body

## Steps and results
- Step: 1. Open the playground and let the opening scene settle.
  Result: pass
  Actual: Three circles were visible at rest on the floor line and the header counters were readable (`tick … bodies 3 particles 60 constraints 104`). In the initial view the circles sat at the very bottom edge of the viewport and were partly cut off; after one Zoom out they were fully visible resting on the floor.
- Step: 2. Select the Drag tool, then press on the middle of one resting circle and hold the pointer down.
  Result: fail
  Actual: Clicked the Drag button, then point-clicked the centre of the large resting circle (after Zoom out, centre approx. viewport 340,600). The circle did not become visibly marked/held in the returned screenshot and showed no disturbance; it stayed in place. The tester browser click is a press-and-release with no press-hold or drag operation, so a held grab could not be established or observed with the available tools.
- Step: 3. While still holding, move the pointer sideways and upward inside the playground area, stopping well above the floor.
  Result: fail
  Actual: After point-clicking the circle centre, point-clicked well above the floor at approx. 600,300 (also tried intermediate points approx. 460,640 and 560,520). The circle did not follow, lift off the floor, or travel toward the pointer; it remained resting at its original floor position.
- Step: 4. Keep holding for a moment, then release the pointer there.
  Result: fail
  Actual: No held/lifted state was achieved in steps 2–3, so release behaviour (letting go near the release point and falling under gravity) could not be observed. The circle simply remained at rest on the floor throughout.
- Step: 5. Watch until the circle settles again.
  Result: pass
  Actual: The dragged circle was already at rest on the floor, the other objects were undisturbed, and the scene kept running (tick counter continued increasing across screenshots, e.g. to tick 10823).

## Bugs
### Drag-a-body gesture could not be performed or verified with the tester browser
- Steps: Select Drag; point-click the centre of the large resting circle (approx. 340,600 after one Zoom out; also tried approx. 420,695 in the initial view); then point-click approx. 600,300 above the floor.
- Expected: The pressed circle is marked differently while held, follows the pointer with lag while held, and on release falls and settles again.
- Actual: No held marking and no movement were observed; the circle stayed resting on the floor unchanged. Note: the available `tester_browser_click` tool performs a click (press-and-release) at a ref/point with no hold-while-moving/drag operation, so this may be a tester-tooling limitation rather than proof that a human mouse drag fails in the product. A drag-capable tester operation (pointer down, move, pointer up) is needed to verify steps 2–4.

## Improvements
- In the opening/default view at this viewport size the resting circles are at the bottom edge and partly cut off; a default camera that shows the whole floor line and circles (or slightly zoomed-out initial view) would make the first step of this story directly readable without needing Zoom out first.
- Provide a press-hold-drag operation in the visual tester browser so drag interactions can be tested as a human would perform them.

## What works well
- The opening scene settles with three circles at rest on the floor and readable header counters (bodies/particles/constraints).
- The scene keeps running steadily while untouched, and the other objects remain undisturbed.
