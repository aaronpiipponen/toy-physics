# Report B: dragging/drag-a-body

## Steps and results
- Step: 1. Open the playground and let the opening scene start moving.
  Result: fail
  Actual: Three round white bodies were visible at the bottom of the canvas and the HUD tick advanced (500, then 517, 1339, 2879, 4425 across captures), but by the first screenshot the bodies were already settled on the floor line at the very bottom edge, partly clipped by the viewport. The falling motion itself was not observed in any capture.
- Step: 2. Make sure the Drag tool is selected in the Tools group.
  Result: fail
  Actual: Clicked the "Drag" button (e1) in Tools without error, but neither the page text nor the annotated screenshot shows a distinct selected/pressed state for Drag versus Add body/Add cloth/Erase, so selection could not be confirmed from the available browser output.
- Step: 3. Press and hold the pointer on a visible round body, then move the pointer slowly sideways and upward while holding it.
  Result: fail
  Actual: The visual browser tools provide click (a press-and-release at a point) but no pointer-down/move/up or drag primitive. Clicking the large body at (425, 690) and then clicking at (550, 500) left the body unmoved at the bottom of the canvas in the next screenshot; the body was not pulled toward the second point. A true hold-and-move drag could not be performed with the given tools.
- Step: 4. Keep holding the pointer still for a moment at the new position.
  Result: fail
  Actual: Could not be performed: there is no way to hold the pointer with the provided tools (see Step 3), so whether a held body stays against gravity is unverified.
- Step: 5. Release the pointer.
  Result: fail
  Actual: Could not be performed as a drag release: no held drag was established. Bodies simply remained settled on the floor.
- Step: 6. Press and hold on empty canvas, move the pointer, and release.
  Result: pass
  Actual: As a click sequence on empty canvas (800, 400) then (900, 450), nothing was created or removed: HUD stayed at bodies 3, particles 60, constraints 104 while the tick continued advancing (to 4425). Note this exercised press-and-release clicks only, not a sustained hold, for the reason in Step 3.

## Bugs
### Hold-and-move drag cannot be performed or verified with the tester browser
- Steps: With Drag clicked, click the large round body at (425, 690), then click at (550, 500), then screenshot.
- Expected: The grabbed body is pulled toward the moving pointer (sideways and upward) while held, stays with a still held pointer, and resumes motion on release.
- Actual: The body did not move at all; it remained settled at the bottom edge. The tester browser exposes only discrete clicks, with no pointer-down/hold/move/release sequence, so Steps 3-5 of this story are not executable as written in this environment. This blocks verification of the drag behaviour rather than proving the product's drag is broken.

## Improvements
- Give the tester visual browser a drag primitive (pointer down at a point, move along points while held, pointer up) so hold-drag stories like this one can be exercised.
- Make the selected tool visibly (and programmatically) distinct in the page text/snapshot, so "Drag is selected" can be confirmed.
- The opening bodies settle at the floor at the very bottom of the viewport (partly clipped) almost immediately; starting them higher in view, or letting Reset/pause make the initial fall observable, would make the scene easier to interact with.

## What works well
- The playground loads with the Tools/Camera/Toggles groups, Pause and Reset, and a live HUD (tick, bodies, particles, constraints).
- Clicks on empty canvas create/remove nothing and the simulation keeps running (tick advancing, counts unchanged).
