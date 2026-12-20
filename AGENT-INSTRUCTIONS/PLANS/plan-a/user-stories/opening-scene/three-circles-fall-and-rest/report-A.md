# Report A: opening-scene/three-circles-fall-and-rest

## Steps and results
- Step: Open http://127.0.0.1:8912/ and look at the opening scene
  Result: pass
  Actual: At tick 0 the HUD reads "tick 0 bodies 3 particles 60 constraints 104" and all three solid circles are visible on the canvas (a large circle on the left at roughly x=200 y=174, a smaller one near the top at x=322 y=132, and another large one on the right at x=418 y=213), alongside the cloth patch at upper left.
- Step: Pause, Reset, then Play and watch the circles fall
  Result: pass
  Actual: All three circles descend under gravity frame by frame while staying visible: sampled ticks 12, 24, 46, 52, 62, 78, 86, 96, 108, 118, 126 show steady downward motion (e.g. the right circle moves from y≈213 down to y≈690).
- Step: Watch the circles reach the bottom and bounce
  Result: pass
  Actual: Around tick ~126-130 the circles reach the bottom of the canvas and rebound: by ticks 148-154 they are higher again (e.g. left circle y≈670 at 126 then y≈635 at 148), rising to an apex around ticks 198-216 (circles back up to roughly y≈575-605), then falling and making smaller damped bounces around ticks 236-326 (e.g. tick 262 near the bottom again, then rising slightly and settling).
- Step: Let the scene run and confirm the circles come to rest on the floor without disappearing
  Result: pass
  Actual: After the bounce sequence the circles settle at the bottom of the canvas. At ticks 320-390 they are near the bottom with only small residual movement; at ticks 484, 624-738 all three rest stationary at the bottom edge (centres around y≈700-707), still fully drawn. The HUD reported "bodies 3" in every sampled frame from tick 0 to 738, so no circle disappeared or vanished off-canvas.

## Improvements
- The three opening circles start overlapping the pinned cloth patch and fall straight through it; the cloth never moves or deforms. If bodies are intended to interact with cloth, this looks wrong.
- No floor line is drawn at the bottom of the canvas; the circles come to rest against the bottom edge of the viewport (bottom of the circles around y≈719-720). A visible floor line would make the resting surface clear.
- There is no speed or step control, so watching a single fall/bounce frame by frame requires repeatedly pausing and resuming (minor).

## What works well
- The opening scene immediately shows three solid circles and reports bodies 3 in the HUD, and the same count stays correct for the whole run.
- Reset returns the scene to the clean tick 0 layout while paused, and Pause/Play work reliably.
- The circles fall smoothly, visibly bounce off the floor, and damp down to rest at the bottom without disappearing, overlapping each other, or drifting out of view over more than 700 ticks.
