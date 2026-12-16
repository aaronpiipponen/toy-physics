# Report A: replay/replay-a-preset-run

## Steps and results
- Step: Opened the playground at the base URL. The preset scene was already running with Preset = Opening, Replay beside the Export/Import controls, and the HUD advancing (tick 471–475).
  Result: pass
  Actual: Opening preset cloth and bodies were visible and running; Replay button present at top panel.
- Step: Paused the run to freeze a known state, then noted tick and counts.
  Result: pass
  Actual: Paused at tick 695, bodies 3, particles 60, constraints 104. Screenshot showed the settled cloth patch and three balls on the floor.
- Step: Clicked Replay while paused and checked the restored tick, counts, visual scene, and status area.
  Result: pass
  Actual: Status showed “replayed scenario”. HUD returned to exactly tick 695 with bodies 3, particles 60, constraints 104 unchanged. Screenshot matched the pre-Replay scene.
- Step: Resumed play (Play), let the tick advance well past 695, clicked Replay while running, then paused at a new tick (2298) and clicked Replay again.
  Result: pass
  Actual: Running Replay rebuilt and continued playing (tick advanced beyond the click point, counts unchanged, status “replayed scenario”). After pausing at tick 2298, Replay landed again at exactly tick 2298 with bodies 3, particles 60, constraints 104 unchanged.

## What works well
- Replay rebuilds a preset run and lands back at the same tick: verified exactly at tick 695 and again at tick 2298 after pausing.
- The status area reports “replayed scenario” after Replay.
- Replay preserves the paused/playing state: paused Replay stays paused at the restored tick, running Replay resumes from the restored tick.
- HUD counts (bodies/particles/constraints) are unchanged by Replay.
