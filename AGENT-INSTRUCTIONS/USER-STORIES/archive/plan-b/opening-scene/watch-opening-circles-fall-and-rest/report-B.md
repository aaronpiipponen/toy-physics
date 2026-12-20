# Report B: opening-scene/watch-opening-circles-fall-and-rest

Tested at http://127.0.0.1:8911/ with the visual browser (1280x720 viewport).

## Steps and results

- Step 1: Open the playground page.
  Result: partial fail
  Actual: The page loads with no error dialog and no blank canvas. The HUD readout shows tick, bodies 3, particles 60, constraints 104, with Pause and Reset buttons. Three solid white circles of different sizes are in the upper part of the canvas (world centres about (200,80) r18, (320,40) r14, (420,120) r22), and the pinned cloth patch is near the upper-left. However, the thin horizontal floor line along the bottom is not visibly rendered as a line: the canvas ends at the bottom edge of the viewport and the circles' bottoms are flush with / clipped by that edge. Resetting while Pause is active gives a clean tick 0 starting state with all the above.

- Step 2: Watch the circles fall for the first few seconds.
  Result: pass
  Actual: Sampled ticks 12, 20, 28, 38, 40, 52, 54, 66, 72, 86, 96, 116, 124, 132, 144, 156, 168, 192, 198, 202, 214, 230, 240, 252, 264, 272, 284, 296, 306, 318, 332, 346 using Reset + chained screenshots. All three fall downward on their own from their starting heights, moving smoothly and monotonically. Horizontal positions stay within a couple of pixels of their starts (about x=200, 320, 420). None disappears or leaves the canvas.

- Step 3: Keep watching until each circle reaches the floor.
  Result: partial fail
  Actual: The circles meet the floor with at most a small bounce (restitution 0.2, sleeping via updateBodySleep) and come to rest by about tick 240; they never pass through or below the floor and never sink out of view. But their resting position is flush with the bottom edge of the canvas/viewport: the bottom edges are clipped at the canvas edge rather than resting on a visible floor line above the bottom edge. No circle is cut off at a left or right edge.

- Step 4: Watch the settled circles for several more seconds without touching the controls.
  Result: pass (with the Step 3 edge issue)
  Actual: From tick 240 through tick 565, tick 1502 and further screenshots, all three circles remain still at the same horizontal positions (about x=200, 320, 420); no drift, jitter, continued bouncing, sinking or sliding. All three remain clearly visible as solid light shapes distinct from the dark canvas background and none overlaps another. The only defect is the bottom clipping / missing visible floor line noted in Steps 1 and 3.

## Bugs

### Floor line not visibly rendered and resting circles clipped at the bottom canvas edge
- Steps: Load http://127.0.0.1:8911/ (or Pause, then Reset and Play) and watch until the circles rest at the bottom of the canvas, then inspect the bottom edge.
- Expected: A thin horizontal floor line visible along the bottom of the canvas, with each circle fully visible, its bottom edge resting on that line and not cut off at a canvas edge.
- Actual: The canvas fills down to the very bottom of the viewport; no distinct horizontal floor line can be seen along the bottom, and the resting circles touch/flatten against the bottom edge of the canvas (bottom arc clipped by about a pixel). `js/render.js` draws the floor at `height - 1` with lineWidth 2 and `js/bodies.js` clamps circle bottoms to `world.height`, so the floor line and the circle bottoms sit on the last pixel row(s) at the very edge of the viewport rather than inset with a visible line beneath the circles.

## Improvements
- The opening-scene left circle (x=200, y=80, r=18) starts visually on top of the cloth patch (which spans roughly x 120..372, y 60..200) and then falls straight through the cloth without disturbing it. Avoiding the overlap at spawn or letting the circle interact with the cloth would look less like a collision hole.
- Giving the stage a small bottom margin (or placing the floor a few pixels above the canvas bottom) would make the floor line visible and keep resting circles fully inside the canvas, as the story expects.

## What works well
- Page loads cleanly with correct HUD counters and working Pause/Reset; Reset returns to tick 0 and keeps the paused state.
- All three circles fall smoothly on their own, hold their horizontal lanes, never leave the canvas, never pass through the floor and settle without lingering bounce.
- Settled circles stay still (sleeping), remain solid and distinct from the background, and do not overlap each other.
