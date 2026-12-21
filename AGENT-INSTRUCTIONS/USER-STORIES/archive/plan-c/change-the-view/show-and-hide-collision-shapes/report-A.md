# Report A: change-the-view/show-and-hide-collision-shapes

## Steps and results
- Step: Open http://127.0.0.1:8911/ and look at the default view with Collision shapes off.
  Result: pass
  Actual: Three solid white bodies and the cloth render with no outline around any body.
- Step: Switch Collision shapes on.
  Result: pass
  Actual: A thin salmon/red outline appears around each of the three solid circles, sized and centred on each circle. The cloth grid has no such outline.
- Step: Check that each outline tracks its body while the bodies move, including when a body overlaps the cloth.
  Result: pass
  Actual: After Reset, the three outlined circles sit near/over the cloth at tick 0; after playing to tick 1680 the same three outlines are placed around the bodies at their new positions at the bottom of the canvas. Zooming in kept the outline concentric with each circle, including the circle drawn over the cloth. The outline is clearly distinct from the white fill, and its salmon colour is visibly different from the cloth's purple lines and teal nodes, so the cloth is not confused with a collision shape.
- Step: Switch Collision shapes off while zoomed in.
  Result: pass
  Actual: All outlines disappear immediately; bodies and cloth remain unchanged.
- Step: Set the browser viewport to phone width before toggling.
  Result: not verified
  Actual: The available tester browser stayed at 1280x720 and exposes no viewport resize control, so the phone-width condition could not be reproduced. All functional checks above were carried out at 1280x720.

## Bugs
### Incidental (outside this story): Add body click does not add a body
- Steps: With the simulation paused at tick 0 (also seen while playing), click "Add body".
- Expected: A new solid body appears and the HUD "bodies" count increases from 3 to 4.
- Actual: The HUD stays at "bodies 3" and no new circle is visible. The button click is delivered ("Clicked e2").

## Improvements
- The toolbar reflows whenever the tick counter changes width: at tick 0 the "Collision shapes" button sits on the first row at x≈1071, while from tick 1000 it wraps to the second row at x≈14; Reset moves it back. Reserving a fixed width for the tick readout would stop the controls jumping during playback, especially at narrower widths.
- Collision shapes has no easily visible on/off pressed state (apart from the canvas outlines); a clear active style would make its state obvious without inspecting the canvas.

## What works well
- Enabling Collision shapes reliably draws a thin outline around every solid body, with no outline added to the cloth.
- The outline stays centred on each body as it moves and remains unambiguous when a body overlaps the cloth.
- Disabling Collision shapes removes every outline immediately without changing the bodies or cloth.
