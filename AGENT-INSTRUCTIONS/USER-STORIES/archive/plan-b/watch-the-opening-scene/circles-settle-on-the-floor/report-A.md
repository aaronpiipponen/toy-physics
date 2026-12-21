# Report A: watch-the-opening-scene/circles-settle-on-the-floor

## Steps and results
- Step: Open http://127.0.0.1:8912/ in the visual browser and look at the page (header, readout, Pause/Reset buttons, dark canvas with cloth patch upper left and three pale circles).
  Result: pass (partially)
  Actual: Header shows `tick 461 bodies 3 particles 60 constraints 104` with Pause and Reset buttons. The cloth patch hangs from its top row in the upper left and three pale circles of different sizes are present. However, the page had already been running and the circles were already at the very bottom edge of the viewport (partially cut off); no floor line was visible.
- Step: Click Pause while the scene is running.
  Result: pass
  Actual: Button label changes from "Pause" to "Play" and the readout freezes (`tick 928`), confirming the scene stays paused.
- Step: Click Reset while paused to inspect the opening scene.
  Result: fail
  Actual: The readout resets to `tick 0`, the cloth patch is restored in the upper left, but the three circles appear near the top of the canvas around the cloth patch (approx. centers (200,132), (320,92), (420,172); the left circle overlaps the cloth patch), not "loose above a thin floor line near the bottom of the canvas". No thin floor line is visible anywhere on the canvas.
- Step: Click Play and watch the circles fall.
  Result: pass
  Actual: The three circles move down toward the bottom of the canvas under gravity.
- Step: Let the scene run until the circles settle, then pause (and also compare with an earlier paused state at tick 482 vs tick 928).
  Result: fail (partial)
  Actual: The three circles end up at the very bottom of the viewport at fixed positions (left ~x=200, middle ~x=320, right ~x=420, centers around y≈700) and stay visibly motionless there across hundreds of ticks. However, their lower parts are clipped by the bottom edge of the viewport (the page has no scroll: "Scroll: 0 of 720 in document", scroll down and End key do not move it) and no thin floor line is visible, so the circles cannot be seen resting on a floor.
- Step: Try to scroll the page to see the rest of the canvas/floor.
  Result: fail
  Actual: `tester_browser_scroll` reports "Scrolled down." but the scroll position stays `0 of 720`; pressing End does not change it either. The bottom of the canvas (where the floor line would be) is unreachable.

## Bugs
### Circles come to rest clipped at the bottom edge with no visible floor line
- Steps: Open http://127.0.0.1:8912/, let the three circles fall and settle (or Pause then Play), then look at the bottom of the canvas.
- Expected: The three circles come to rest on a thin floor line near the bottom of the canvas, fully visible and visibly at rest.
- Actual: No floor line is visible anywhere; the circles stop at the very bottom edge of the 720px viewport with their lower parts cut off, and the page cannot scroll to reveal the rest.

### Opening scene places circles near the top around the cloth instead of loose above the floor line
- Steps: Pause the running scene, then click Reset.
- Expected: The opening scene has the cloth patch in the upper left and three pale circles "loose above a thin floor line near the bottom of the canvas".
- Actual: At `tick 0` the circles are near the top of the canvas around the cloth patch (one overlapping the cloth), with no floor line visible.

## Improvements
- Make the canvas fit inside the viewport (or make the page scrollable) so the whole scene, including the floor line and the full resting circles, is visible without clipping.

## What works well
- The header layout, tick/bodies/particles/constraints readout, and Pause/Play and Reset buttons work cleanly.
- The cloth patch hangs from its top row in the upper left and stays there.
- Three solid pale circles of different sizes are present.
- The circles fall under gravity and then stay motionless at the bottom of the canvas (identical positions at tick 482 and tick 928).
