# Report A: presets/reset-reproduces-selected-preset

## Steps and results
- Step: Opened the playground; it started on the Opening preset.
  Result: pass
  Actual: Preset menu showed "Opening" with tick advancing, bodies 3, particles 60, constraints 104.

- Step: Selected the non-Opening "Cloth Drape" preset from the Preset menu and let it run.
  Result: pass
  Actual: Preset menu showed "Cloth Drape"; counters were bodies 6, particles 112, constraints 202, and the tick advanced well past its start (observed at tick 1872 and 2659).

- Step: Clicked Reset while Cloth Drape was running.
  Result: pass
  Actual: The Preset menu still showed "Cloth Drape" (not Opening), and the counters remained bodies 6, particles 112, constraints 202 — Cloth Drape's counts, not Opening's 3/60/104 — with the tick restarted from the low hundreds.

- Step: Selected the "Rope Drop" preset, let it run until its balls had fallen to the floor (tick 440, bodies 5, particles 32, constraints 46), then clicked Reset.
  Result: pass
  Actual: The Preset menu still showed "Rope Drop" with the same 5/32/46 counters, not Opening.

- Step: Paused the rebuilt Rope Drop scene and clicked Reset again to freeze the rebuilt starting state.
  Result: pass
  Actual: Tick returned to 0, counters stayed bodies 5, particles 32, constraints 46, and the balls and vertical rope were back in their starting positions (balls mid-air at left/right, rope hanging in the centre), identical to the scene first shown when Rope Drop was selected.

## What works well
- Reset rebuilds the preset currently shown in the Preset menu: for both Cloth Drape and Rope Drop the menu selection was preserved, the entity counts matched the selected preset rather than Opening, and the scene returned to that preset's starting positions at tick 0.
