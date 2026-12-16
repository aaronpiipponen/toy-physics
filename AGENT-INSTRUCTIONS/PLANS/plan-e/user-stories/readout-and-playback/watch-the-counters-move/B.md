# Watch the counters move

1. Look at the Counters group in the header.
   - Expected: the tick, step, bodies, particles and constraints counters are all visible and readable, with nothing clipped, wrapped mid-label or overlapping.

2. Note the tick value, then watch the scene for a few seconds.
   - Expected: the tick value keeps increasing while the scene animates.

3. Read the bodies, particles and constraints values.
   - Expected: each shows a non-zero whole number describing the scene on screen, and each stays steady unless the scene itself changes.

4. Read the step value, shown in milliseconds.
   - Expected: it shows a readable number (with a decimal fraction) rather than a blank, a placeholder or a clipped label, and it stays a plausible small step time while the scene runs.
