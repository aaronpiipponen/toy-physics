# Report B: replay/replay-a-preset-run

## Steps and results
- Step: 1. Choose Ball Rain from the Preset menu, let it run for a few seconds, then press Pause.
  Result: pass
  Actual: Ball Rain ran (tick advanced past 400); after pressing Pause the button switched to Play, the tick held still at 663 (confirmed on a second read/screenshot), with a settled row of circles along the bottom. Noted tick 663 and arrangement.

- Step: 2. Press Replay while paused.
  Result: pass
  Actual: Status area next to Replay read `replayed scenario`; tick was back at the noted 663, counters still showed 60 bodies and 0 particles, and the screenshot showed the circles in the same arrangement as before the replay.

- Step: 3. Press Replay once more.
  Result: pass
  Actual: Status again read `replayed scenario`; tick remained 663 and the circle arrangement was unchanged.

- Step: 4. Press Play, let the scene run briefly, then press Pause and press Replay.
  Result: pass
  Actual: Play advanced the tick (1290 and rising); Pause held it at 1547 with the settled circles at the bottom. Replay returned to tick 1547, status read `replayed scenario`, and the arrangement matched the pre-replay screenshot at that tick.

## What works well
- Replay while paused restored the exact noted tick (663, then 663 again on a second replay) with the expected `replayed scenario` status and unchanged 60 bodies / 0 particles counters.
- After advancing to a new paused tick (1547), Replay restored that new tick rather than the earlier one, with the same visual arrangement.
