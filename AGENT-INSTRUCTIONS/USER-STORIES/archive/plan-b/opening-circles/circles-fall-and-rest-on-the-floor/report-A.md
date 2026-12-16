# Report A: opening-circles/circles-fall-and-rest-on-the-floor

## Steps and results
- Step: Opened http://127.0.0.1:8911/ in a fresh tab and looked at the opening scene (no clicks needed to start)
  Result: pass
  Actual: HUD showed `bodies 3`; three white circles were present and tick advanced on its own. By the first screenshot (tick 408) the circles were already at the bottom, resting on the visible floor line.
- Step: Paused, clicked Reset, and inspected the initial scene at tick 0
  Result: pass
  Actual: Tick returned to 0 and the three circles (small, medium, large) were positioned near the top of the playground, above the floor line at the bottom.
- Step: Clicked Play and watched the circles fall
  Result: pass
  Actual: The circles fell under gravity from their starting positions near the top to the floor. The fall completed within a few seconds (by tick 443 in the next screenshot, the same x-positions as at tick 0 but at the floor). Screenshot latency meant no mid-fall frame was captured, but the before/after positions confirm the fall.
- Step: Observed the settled scene over time for bouncing, sinking, or jitter
  Result: pass
  Actual: Screenshots at ticks 408, 443, 530, 600, 719 and 888 all showed the three circles tangent to the floor line in identical positions — still touching the floor, not sunk through it, not bouncing, and not visibly jittering.

## Improvements
- The floor is a thin line at the very bottom edge of the viewport, so the resting contact of the circles is easy to miss at a glance; a little more visual weight or margin below the floor line would make "resting on the floor" clearer.

## What works well
- The scene starts automatically with three circles near the top and a visible floor, exactly as the story describes.
- The circles fall, land on the floor, and stay still indefinitely (verified from tick ~408 through tick 888) instead of bouncing forever, sinking through, or jittering.
