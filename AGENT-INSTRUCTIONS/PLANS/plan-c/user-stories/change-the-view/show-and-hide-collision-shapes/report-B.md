# Report B: change-the-view/show-and-hide-collision-shapes

## Steps and results
- Step 1: Open the playground at the configured base URL (http://127.0.0.1:8911/). Note: the tester browser offers no viewport-resize control, so the page loaded at the default 1280x720 viewport instead of the requested ~390x844 phone viewport (recorded as a configuration gap, not a product failure).
  Result: pass (with viewport caveat)
  Actual: The page loaded with the readout and the two rows of controls above the canvas, the ticking counter running, the cloth patch at the upper left, and three solid circles visible (settled at the bottom edge, where they are partially clipped by the bottom of the viewport at 1280x720). The toolbar wraps differently between states (e.g. after Reset it puts "Collision shapes" on the first row), but all controls stay reachable.
- Step 2: Clicked "Collision shapes"; because the three circles had already settled at the bottom, clicked Pause then Reset to return to tick 0 with the circles at their opening positions, and later let the simulation run (Play) to watch them fall. Zoomed in/out to make the circles fully visible.
  Result: pass
  Actual: A thin bright reddish-pink outline traces the edge of each solid circle, including the three opening circles (seen clearly at tick 0 with the simulation paused and camera zoomed in; the circles sat in their opening positions above/over the cloth). The cloth dots (cyan/orange) and grid lines (purple) have no such red outline. After Play the tick counter advanced (0 -> 1060 -> 2024 ...), so the scene kept animating. Mid-fall frames themselves could not be captured because screenshot/tool latency let the circles settle before the image returned; the outline is present at the opening positions and at the settled positions.
- Step 3: Waited until the circles settled on the floor and inspected the outlines (zoomed out once so the resting circles and floor line were fully visible).
  Result: pass
  Actual: Tick advanced while waiting (e.g. 2024 -> 3263). All three settled circles carried their reddish-pink outline aligned with their own circular edge. No stray outline remained anywhere the circles had travelled, and the cloth grid was unchanged.
- Step 4: Clicked "Collision shapes" again to switch it off.
  Result: pass
  Actual: All three circles immediately lost their red outlines and rendered as plain white circles, still visible in the same resting positions. The cloth stayed in place and the tick counter kept advancing (3263 -> 4217), so the scene kept moving.
- Step 5: Clicked "Collision shapes" a third time to switch it back on.
  Result: pass
  Actual: The reddish-pink outline returned around all three circles at their current resting positions. Tick counter kept advancing (4217 -> 5122).

## Bugs
### Settled circles are clipped by the bottom of the viewport at default camera (observed at 1280x720, phone viewport not testable)
- Steps: Open http://127.0.0.1:8911/ at the default 1280x720 viewport and let the three solid circles settle at the bottom (or click Reset and wait).
- Expected: The three settled circles are fully visible on the canvas, as needed to see their full outlines.
- Actual: At the default camera zoom the floor sits at the bottom edge of the page and the resting circles are cut roughly in half by the viewport bottom; their outlines are only visible on the top arcs. Zooming out once reveals them fully. This may or may not reproduce at the intended 390x844 phone viewport, which the available tools could not set.

## Improvements
- Provide a tester-side viewport override so the requested 390x844 phone layout can actually be exercised.
- Keep the resting floor slightly above the canvas bottom at the default camera so settled bodies and their collision-shape outlines are fully visible without zooming out.
- Keep toolbar wrapping stable between button states (Play/Pause label width change coincides with "Collision shapes" jumping between rows after Reset vs Play).

## What works well
- The Collision shapes toggle is immediate and consistent in both directions: outlines appear and disappear around the solid circles in the same frame, without touching the circles themselves, the cloth patch, or the running simulation.
- The outline hugs each circle's own edge at both the opening positions and the settled positions, and leaves no trails or ghost outlines behind.
- The cloth particles and distance lines are correctly excluded from the collision-shape outlines.
- Reset restores the three opening circles and the cloth patch cleanly, and the existing collision-shapes setting persists across Reset.
