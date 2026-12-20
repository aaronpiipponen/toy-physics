# Report A: opening-scene/phone-width-opening-scene

## Steps and results
- Step: Open http://127.0.0.1:8912/ in the visual browser to test at phone width.
  Result: fail (configuration gap)
  Actual: the visual browser opened at viewport 1280x720 (desktop) and exposes no resize, device-emulation or viewport control, so phone width could not be reached or tested. The page fits this desktop viewport with no scroll ("Scroll: 0 of 720 in document, viewport 1280x720"), but fit and readability at phone width remain unverified.
- Step: Read the HUD readout and watch it update while playing.
  Result: pass (desktop only)
  Actual: readout shows `tick ... bodies 3 particles 60 constraints 104` in readable monospace text at the top-left and ticks advance continuously (observed tick 12, 478, 520, 566, 1071, ...). Readability at phone width was not verifiable.
- Step: Pause, then click Reset, and inspect the opening scene at tick 0.
  Result: fail
  Actual: after Pause then Reset the readout returns to `tick 0 bodies 3 particles 60 constraints 104` and the visible scene contains only one 10x5 cloth patch at top-left and three white circles. There is no second cloth patch, no soft-body ring and no rope anywhere in the canvas.
- Step: Press Play and observe the opening scene animate.
  Result: fail
  Actual: the one cloth patch and the three circles animate (the cloth stretches/moves and the circles fall under gravity). By around tick 478 the three circles have fallen past the bottom edge of the canvas and are clipped by the viewport; they are no longer visible within the canvas. The second cloth patch, soft-body ring and rope never appear.
- Step: Toggle Pause/Play and Reset repeatedly.
  Result: pass
  Actual: the Play/Pause button toggles its label and the tick counter stops and resumes; Reset while paused restores tick 0 and the opening arrangement.

## Bugs
### Opening scene is missing the second cloth patch, the soft-body ring and the rope
- Steps: Open http://127.0.0.1:8912/, click Pause, click Reset, inspect the canvas at tick 0.
- Expected: the opening scene shows both cloth patches, the soft-body ring, the rope and the three circles inside the canvas.
- Actual: only one cloth patch (60 particles, 104 constraints) and three circles are rendered; the second cloth patch, the ring and the rope are absent. Counter reads bodies 3, particles 60, constraints 104.

### Scene does not stay within the canvas while animating
- Steps: Open http://127.0.0.1:8912/, press Play, watch for roughly 478 ticks.
- Expected: the entire opening scene remains visible and animating within the canvas.
- Actual: the three circles fall below the bottom edge of the canvas and are clipped/disappear from view; the scene is not contained in the canvas.

## Configuration gaps
- Phone-width testing was not possible: the visual browser session is fixed at 1280x720 and the available tools provide no viewport sizing or mobile emulation. The story's central checks (page fits phone screen, readout readable at phone width, whole scene visible at phone width) therefore could not be exercised.

## Improvements
- Provide a viewport/device-emulation control (or have the phone-width story run in a phone-sized browser context) so phone-width stories can actually be tested.
- Keep all opening-scene bodies bounded or scaled so none leave the canvas while animating.

## What works well
- The HUD readout is readable at desktop width and updates live with tick, bodies, particles and constraints.
- Pause/Play toggles correctly and Reset restores tick 0 and the opening arrangement.
- At desktop width the page fits the viewport with no scrolling.
