# Report B: change-the-view/pan-and-zoom-the-view

## Steps and results
- Step 1: Set the viewport to about 390x844 and open http://127.0.0.1:8911/.
  Result: fail (test-environment gap; the phone viewport could not be set)
  Actual: The tester browser exposes no viewport-resize control, so the page loaded at 1280x720. The readout, tool/toggle/Reset/camera buttons were above the animating canvas, which showed the cloth patch and three circles. The floor line sat at the 720px canvas boundary and was not visible in the opening 1280x720 view. At 1280x720 the steps below were executed instead of at phone size.
- Step 2: Click Pause and note the scene.
  Result: pass
  Actual: The button changed to Play and the tick readout stopped at 1659; two screenshots taken after the click showed the same tick and identical scene positions. Opening positions at this viewport: cloth x≈118..370, y≈153..295; circles around (201,180), (321,216) and (420,281).
- Step 3: Click Pan right once.
  Result: pass
  Actual: The whole scene moved left by one 80px step (cloth x≈118→38, each circle center −80px); the floor segment and all scene items moved together. The controls above the canvas did not move.
- Step 4: Click Pan left twice.
  Result: pass
  Actual: First press restored the opening view exactly (cloth x≈118); second press moved the scene one further 80px step right (cloth x≈198), with circles and floor moving together.
- Step 5: Click Reset, then Pan up once.
  Result: pass
  Actual: Reset returned the camera to the opening view and reset the tick to 0. Pan up shifted the scene down by one 80px step (cloth y≈153→233); the marks above moved with it.
- Step 6: Click Pan down twice.
  Result: pass
  Actual: First press returned the scene to the pre-Pan-up position (cloth y≈153); second press moved it another 80px step up (cloth y≈73). The floor line also moved into view during the second press, showing the area further down in the world.
- Step 7: Click Reset, then Zoom in twice.
  Result: pass
  Actual: The cloth grid, circle radii and spacing grew by about 1.25× per press (cloth column spacing ≈36→45→56px; circle radius ≈17→21→27px) and spread outward around the canvas centre. After the second press most items had moved off the upper-left edges, as items near the edge may. The controls stayed above the canvas.
- Step 8: Click Zoom out three times.
  Result: pass
  Actual: First press restored the view from after one Zoom in; second press restored the opening size and placement; third press shrank the scene to about 0.8× the opening (cloth x≈224..425) gathered around the canvas centre (640,360), with the floor line visible near y≈650. Controls were unchanged.

## Bugs
### Control bar reflows when the tick readout width changes
- Steps: Open the page, Pause after the tick readout reaches four digits (e.g. tick 1659), then click Reset.
- Expected: The controls stay in stable positions above the canvas.
- Actual: When the readout changes from `tick 1659 ...` to `tick 0 ...`, the buttons shift left and `Collision shapes` jumps from the second row to the first row (for example Reset moves from x=308 to x=108 and Pan left from x=402 to x=202).

## Ambiguities
- The story requires a ~390x844 phone viewport, but this tester session has no viewport-resize tool. It ran at 1280x720; phone-width wrapping and phone-height visibility remain unverified.
- At 1280x720 the opening view clips the floor line at the bottom and partially clips the settled circles. This is likely due to the shorter test viewport (the line is at y=720, visible in an 844-tall window) and is not counted as a product bug here.

## Improvements
- Show a zoom-level indicator or an explicit reset-view control in the camera panel; after two Zoom in presses most of the scene can leave the canvas with no indication of the current zoom.
- Avoid initial-world clipping on shorter viewports, so the floor line and settled circles fit in the opening canvas at 1280x720 as well as at phone height.

## What works well
- Pause stops the tick and freezes the scene immediately.
- Pan moves every scene item by the same 80px step in the expected direction and is exactly reversible.
- Zoom in/out is consistent and reversible in equal multiplicative steps around the canvas centre; a third Zoom out produces a visibly smaller scene without moving the controls.
- Reset returns the camera to the opening view (and resets the simulation tick).
