# Report A: readout/counters-move-with-the-simulation

## Steps and results
- Step: Opened http://127.0.0.1:8912/ and read the main counters and the scenario stats readout, then read them again moments later while the scene ran
  Result: pass
  Actual: First reading: main tick 477, bodies 3, particles 60, constraints 104; stats bodies 3, particles 60, ticks 477. Second reading: tick 604/ticks 604, bodies and particles unchanged. Both readouts agreed and the tick counter advanced while playing.
- Step: Clicked Pause and read the counters twice
  Result: pass
  Actual: Button changed to Play. Both readings showed tick 754/ticks 754, bodies 3, particles 60 in the main counters and bodies 3, particles 60, ticks 754 in the stats readout — the tick held still while paused and the readouts still agreed.
- Step: Clicked Play to resume and read the counters again
  Result: pass
  Actual: Button changed back to Pause and the tick/ticks counters advanced again (1258), still agreeing between the main counters and the stats readout.
- Step: Switched the Preset dropdown to the next preset (one ArrowDown + Enter from Opening) and read the counters
  Result: pass
  Actual: Main counters changed to bodies 3, particles 126, constraints 229 (from 60 particles / 104 constraints); stats readout showed bodies 3, particles 126, ticks 404, agreeing with the main counters.
- Step: Switched the Preset dropdown two more steps (Ball Rain, confirmed in the screenshot) and read the counters
  Result: pass
  Actual: Main counters changed to bodies 40, particles 0, constraints 0 (from bodies 3, particles 126); stats readout showed bodies 40, particles 0, ticks 384 — agreeing with the main counters. A screenshot shortly after showed tick 620 / ticks 620 with the same body and particle counts, still agreeing.

## What works well
- Tick/ticks counters advance while the simulation plays and their values match exactly between the main panel and the scenario stats readout at every reading.
- Pause (button flipping to Play) freezes the tick counters at a single value across repeated readings; resuming with Play restarts the advance.
- Body and particle counters (and constraints) change appropriately with each preset — Opening 3/60, next preset 3/126, Ball Rain 40/0 — and the stats readout tracks the main counters in every case.
