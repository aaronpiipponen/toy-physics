# Report B: presets/reset-reproduces-the-selected-preset

## Steps and results
- Step: 1. Choose Rope Drop in the Preset menu and press Pause straight away.
  Result: pass
  Actual: Preset showed "Rope Drop", button read "Play", and the scene showed two vertical ropes hanging in the starting arrangement (bodies 1, particles 24, constraints 22). The tick read 458 when checked: several seconds of tool-call latency elapsed between selecting the preset and the Pause click while the simulation was running (roughly 60 ticks/sec), so the counter climbed before Pause landed; the ropes were visually unchanged from the starting arrangement.
- Step: 2. Note the starting arrangement and counter values, press Play and wait a few seconds.
  Result: fail
  Actual: Tick counter climbed well above 0 (458 → 1209), but the ropes did not swing or fall away — screenshots at tick ~458 (paused) and tick ~1209 (running) showed the identical two vertical hanging ropes in the same positions.
- Step: 3. Press Reset.
  Result: pass
  Actual: Scene returned to the same starting arrangement with matching counts (bodies 1, particles 24, constraints 22). Tick was 470 at the next read because the simulation kept running during tool latency after Reset; a subsequent Reset while paused confirmed the counter returns to exactly 0 (tick 0, bodies 1, particles 24).
- Step: 4. Press Play, wait a few seconds, press Reset again.
  Result: pass
  Actual: Second Reset again reproduced the same Rope Drop starting arrangement and counts (bodies 1, particles 24). With the scene paused, Reset left tick at exactly 0, confirming reset is repeatable, not a one-off.
- Step: 5. Choose Ball Rain, let it run a few seconds, then choose Stack Corner before pressing Reset.
  Result: pass
  Actual: Ball Rain ran with 40 bodies (tick 594). Choosing Stack Corner then showed the corner stack (bodies 16) before any Reset.
- Step: 6. Press Reset.
  Result: pass
  Actual: Reset reproduced Stack Corner, the currently selected preset: tick 0, bodies 16, particles 0, with a 4×4 corner stack of circles in the starting arrangement — not Ball Rain (40 bodies) or Opening.

## Bugs
### Rope Drop ropes do not swing or fall when played
- Steps: Choose Rope Drop, press Play, wait several seconds (tick 458 → 1209 observed via screenshots/text reads).
- Expected: Ropes swing and fall away from the starting arrangement.
- Actual: Both ropes remain hanging vertically in exactly their starting positions indefinitely; only the tick counter advances.

## Improvements
- None observed beyond the bug above. Note: tool-call latency makes it hard to catch tick exactly 0 while the simulation is running; pausing immediately after Reset showed tick values in the hundreds purely from elapsed real time between clicks. Paused-state Reset reads (tick 0) confirmed the counter reset itself.

## What works well
- Reset faithfully reproduces the currently selected preset: Rope Drop restored to its starting arrangement/counts repeatedly, and Stack Corner restored at tick 0 with 16 bodies after switching away from Ball Rain.
- Pause/Play button label correctly toggles between "Pause" and "Play".
- Preset selection (including switching Ball Rain → Stack Corner before Reset) correctly determines what Reset rebuilds.
