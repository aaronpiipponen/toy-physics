# Report B: watching-the-playground/toggle-trails

## Steps and results
- Step: 1. Open the playground fresh (or press Reset) and watch the moving objects untouched.
  Result: pass
  Actual: After Reset the scene ran cleanly with no trails behind the circles or cloth in any screenshot. A paused Reset (tick 0) showed the three circles at the top and the pinned cloth, with no traces.
- Step: 2. While the scene is still moving, select the Trails toggle.
  Result: fail
  Actual: Clicked the Trails toggle, then let objects move several times (fresh Reset falls, an added falling body, and a newly added cloth). No screenshot ever showed a fading trace behind a moving circle or cloth strand. Caveat: between a click and the following screenshot the tick counter advanced by hundreds (e.g. tick 0 → 525/586), so the circles had already settled at the floor before each capture; a very short-lived trail could have faded before capture. No trail was observed at any point, including immediately at spawn (tick 4 capture with trails on).
- Step: 3. Keep watching for a few seconds while objects are still moving; trails should follow objects and fade rather than pile up.
  Result: fail
  Actual: No trails were seen following objects. The second half passed trivially: after each fall the background was completely clean — no permanent scratches — but that is also what a non-functioning trails feature would look like.
- Step: 4. Select the Trails toggle again to turn it off.
  Result: pass
  Actual: Clicked Trails a second time; the playground showed no trails (none had been visible while on) and the objects were unaffected.
- Step: 5. Watch a little longer with trails off; no new trails should form.
  Result: pass
  Actual: After toggling Trails off and pressing Reset, following screenshots (tick 688 onwards) showed the same clean scene as step 1, with no new traces.

## Bugs
### No trails appear when the Trails toggle is on
- Steps: Press Reset so the circles fall, click Trails, then watch/screenshot the falling circles and cloth; repeat with an added body dropped from mid-screen and a newly added cloth.
- Expected: Moving circles and cloth strands leave short, fading trails behind them.
- Actual: No trails were visible in any screenshot while Trails was on; the falling paths were completely clean. Ambiguity: screenshots lag clicks by hundreds of ticks (objects settle at the floor before capture), so a trail that fades within about a second could have disappeared before capture. A human watching continuously, or a capture taken mid-fall, is needed to distinguish "trails too brief to catch this way" from "trails not rendered".

## Improvements
- The Trails button shows no clear active/inactive visual state in screenshots (it looks identical whether on or off), making it hard to confirm the toggle state without counting clicks.
- Trails appear to be unverifiable with screenshot-after-click testing because objects settle within roughly a second; longer-lived or more visible trails would make the feature easier to confirm.

## What works well
- With trails off (step 1), and after a fresh Reset with trails off (step 5), the scene is clean with no residual traces.
- Reset reliably restarts the scene (tick returns to 0 and circles respawn at the top), and Pause/Play freeze and resume the fall as expected.
