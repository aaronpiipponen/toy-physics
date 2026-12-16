# Replay a preset run

1. Choose Ball Rain from the Preset menu and let it run for a few seconds, then press Pause.
   - Expected: the scene holds still with the tick stopped at some value comfortably above zero; note that tick value and the arrangement of the circles.

2. Press Replay while paused.
   - Expected: the status area reads `replayed scenario`; the tick is back at the noted value, the counters still show 60 bodies and 0 particles, and the circles are in the same arrangement as before the replay.

3. Press Replay once more.
   - Expected: the status area again reads `replayed scenario`, and the tick and arrangement are unchanged — replaying twice lands in the same place.

4. Press Play and let the scene run briefly, then press Pause and press Replay.
   - Expected: the scene returns to the new paused tick value reached before this replay, with the circles arranged as they were at that moment.
