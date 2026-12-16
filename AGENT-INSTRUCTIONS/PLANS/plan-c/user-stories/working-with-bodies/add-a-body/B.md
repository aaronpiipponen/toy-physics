# Add a body

1. Open the playground and read the `bodies` counter in the header before
   doing anything.
   Expected: the counter is visible, and the opening circles are visible in
   the playground area.

2. Select the **Add body** tool, then press once on an empty spot in the
   upper part of the playground area, away from the circles and cloth
   already there.
   Expected: a new circle appears at that spot. Nothing already in the
   scene disappears, and no extra stray objects appear elsewhere.

3. Read the `bodies` counter again.
   Expected: it has gone up by one compared with step 1.

4. Watch the new circle for a few seconds.
   Expected: the new circle falls under gravity, meets the floor or another
   object, and comes to rest like the other circles. It does not hang in
   the air, sink through the floor, or keep bouncing forever.

5. Read the counters once more.
   Expected: `bodies` still shows the new total, including your circle, and
   `tick` is still advancing while the scene runs.
