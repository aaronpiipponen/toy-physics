# Report B: use-the-tools/add-and-erase-a-body

## Steps and results
- Step: Set the browser viewport to a phone size (about 390x844) and open the playground at http://127.0.0.1:8911/.
  Result: fail (test-tool limitation, product not at fault)
  Actual: The tester browser exposed no viewport-setting control and ran at its fixed 1280x720 viewport, so the phone-size part of the step could not be performed. At 1280x720 the page loaded with the readout showing `tick 714 bodies 3 particles 60 constraints 104`, the tool buttons and toggles above an animating canvas, and the canvas holding the cloth patch and three solid circles. The phone-size layout remains untested.
- Step: Click Pause.
  Result: pass
  Actual: The button changed to Play. Tick stayed at 1488 across successive screenshots and the canvas stopped moving.
- Step: Click Add body, then press an open spot near the middle of the canvas.
  Result: pass
  Actual: Pressed (640,400), well away from the cloth patch and the three circles. One new solid circle appeared centred at about (640,400) and stayed there while paused. The readout changed `bodies 3` to `bodies 4`; tick stayed at 1488.
- Step: Click the same pause control again to let the scene run.
  Result: pass
  Actual: The button changed to Pause. Tick advanced (1488 to 1982) and the new circle settled at the bottom around horizontal position x=640 (centre y about 702), fully inside the canvas. The cloth and other circles kept moving, and `bodies` stayed at 4. The mid-fall path was not captured because the tick advanced during the screenshot round trip, but the landing matched the expected outcome.
- Step: Pause again, click Erase, and press the newly added circle at the noted position.
  Result: pass
  Actual: The button changed to Play and the paused readout was `tick 3174 bodies 4`. After clicking Erase and pressing (640,701), the new circle disappeared. The readout changed to `bodies 3`; the cloth patch and the three original circles were unchanged.
- Step: Click the pause control again to resume the scene.
  Result: pass
  Actual: The button changed to Pause; tick advanced from 3174 to 3768. The erased circle did not return, the cloth and remaining circles kept moving, and `bodies` stayed 3.
- Step: With Erase still selected, press an empty canvas area away from every dot, circle and cloth line.
  Result: pass
  Actual: Pressed (800,300). Tick advanced from 3768 to 5076 while running, while `bodies 3`, `particles 60` and `constraints 104` stayed unchanged and all cloth and circles remained visible.

## Improvements
- Expose the HUD readout (tick, bodies, particles, constraints) as DOM text or an accessible live region instead of canvas-only text; the browser text view returned an empty page body.
- For the test tooling, provide viewport sizing and a way to capture transient motion (such as the initial fall) so phone layout and intermediate states can be verified.

## What works well
- Pause froze the tick and canvas, and Play resumed them.
- Add body created a solid circle centred on the pointer, rendered it while paused, and incremented `bodies` by exactly one.
- After resuming, the new circle fell, stayed inside the canvas, settled at the bottom, and did not affect the existing cloth or circles.
- Erase deleted only the pressed circle, restored `bodies` to 3, and left the remaining items untouched.
- The erased circle stayed gone after resuming, and pressing empty canvas with Erase active changed none of the bodies, particles or constraints counts.
