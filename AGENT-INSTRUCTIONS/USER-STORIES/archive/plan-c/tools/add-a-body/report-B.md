# Report B: tools/add-a-body

## Steps and results
- Step 1: Open the playground and let the opening scene start moving.
  Result: pass
  Actual: Page at http://127.0.0.1:8912/ loaded animated; tick counter advanced (419 → 425 → 1077 → 1689 across checks) and bodies counter showed the opening count of 3. Screenshot showed the pinned cloth patch and three round bodies resting at the bottom/floor line.
- Step 2: Note the number shown by the bodies counter.
  Result: pass
  Actual: Starting bodies count was 3 (particles 60, constraints 104).
- Step 3: Click the Add body button in the Tools group.
  Result: pass
  Actual: Clicked "Add body" (e2). The subsequent canvas click added a body rather than dragging, confirming Add body became the active tool. The annotated screenshot overlay obscures the button's own selected styling, so selection was confirmed functionally by step 4.
- Step 4: Click once on an empty area near the top of the canvas, away from the bodies already there.
  Result: pass
  Actual: Clicked at approximately (950, 320), empty canvas right of the cloth and above the existing bodies. A new round body appeared at that x position and the bodies counter increased.
- Step 5: Watch the new body for a few seconds.
  Result: pass
  Actual: In the screenshot taken seconds after the click, the new round body was no longer at y≈320; it had fallen under gravity to the floor/bottom line at about x≈950, beside the three original bodies. It did not hang in place.
- Step 6: Read the bodies counter again.
  Result: pass
  Actual: Bodies counter read 4 (up from the starting 3), with tick 1689, particles 60, constraints 104.

## What works well
- Opening scene animates immediately and the HUD counters (tick, bodies, particles, constraints) update live.
- Add body tool acts on a single canvas click, creates a round body near the clicked point, and the new body falls under gravity like the existing bodies.
- Bodies counter increments by exactly one (3 → 4) after adding a body.
