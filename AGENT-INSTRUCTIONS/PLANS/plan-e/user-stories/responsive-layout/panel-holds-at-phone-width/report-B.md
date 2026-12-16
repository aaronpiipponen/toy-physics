# Report B: responsive-layout/panel-holds-at-phone-width

## Steps and results
- Step: 1. Set the browser window to a phone size, about 390 by 844 pixels, and look at the whole page; expected the page fits the width with no horizontal scrolling.
  Result: fail
  Actual: The visual browser reported a fixed viewport of 1280x720 (`viewport 1280x720`) on every page state, and the tester browser tools provide no way to resize the viewport to 390x844. The phone-width layout therefore could not be exercised at all. This is a test-configuration gap that blocks steps 1-4, not a pass.
- Step: 2. Look at the Counters group; expected every counter — tick, step, fps, bodies, particles and constraints — fully readable, with no label or value clipped, wrapped, or overlapped.
  Result: fail
  Actual: At the (wrong, desktop) 1280x720 viewport the visible counter line read `tick 548 bodies 3 particles 138 constraints 225` (later `tick 1288 ...`). `step` and `fps` counters were not visible anywhere on the page. Phone-width readability could not be checked because the viewport could not be set to 390x844 (see step 1).
- Step: 3. Look at the Playback group and its Pause and Reset buttons; expected both fully visible, non-overlapping, and comfortably tappable.
  Result: fail
  Actual: At desktop width Pause (78x33) and Reset (78x33) were visible and did not overlap. Tappability and overlap at phone width could not be checked because the viewport could not be set to 390x844, and 33px-high buttons are below typical comfortable touch targets. No verdict on the phone-width expectation is possible with this browser configuration.
- Step: 4. Compare the panel with the canvas scene; expected a distinct header panel above the scene, canvas the largest visible area, and the scene visible below the panel.
  Result: fail
  Actual: At desktop width the controls formed a header band above a large canvas with the cloth/ball scene visible below it. At phone width this could not be checked because the viewport could not be set to 390x844.
- Step: 5. Watch the scene and tick counter for a few seconds at this size; expected continuous animation and updating, readable counters.
  Result: fail
  Actual: At the desktop viewport the tick counter advanced from 548 to 1288 between screenshots and the cloth scene visibly changed shape, so animation and counter updates work at desktop width. Readability without zooming at phone width could not be checked (see step 1).

## Bugs
### Browser viewport cannot be set to phone width
- Steps: Open http://127.0.0.1:8911/ in the tester visual browser and try to set a ~390x844 viewport.
  Expected: A way to size the browser window to phone dimensions so the responsive layout can be tested.
  Actual: The browser stays at 1280x720 and no tester tool offers a viewport resize, so steps 1-4 of this story are untestable as configured. A resize tool or a phone-sized browser context is needed before this story can pass.

### step and fps counters not visible
- Steps: Open http://127.0.0.1:8911/ and read the counters.
  Expected: step and fps counters present and readable (story step 2).
  Actual: Only `tick`, `bodies`, `particles`, and `constraints` are shown; no `step` or `fps` value appears anywhere on the page at 1280x720. (Observed at desktop width because phone width was unreachable; if step/fps exist only at some other width or state, that still needs verifying.)

## Improvements
- Provide a viewport-resize capability (or a 390x844 preset) in the tester browser so responsive-layout stories can actually be run.
- Give Pause and Reset (and other primary controls) a minimum touch-target height of about 44px at phone width, rather than the current 33px.

## What works well
- At desktop width the page fits without horizontal scrolling, the counters that are shown are readable and unclipped, Pause and Reset are visible and non-overlapping, the canvas is the largest area below the header controls, and the scene animates with the tick counter advancing (548 to 1288).
