# Report A: presets/reset-reproduces-the-selected-preset

## Steps and results
- Step: Opened the playground (Preset = Opening, already running). Let it run to tick 759 / 736 so the balls had fallen to the floor away from their starting positions. Clicked Pause, then Reset and read the counters.
  Result: pass
  Actual: Counters showed tick 0, bodies 3, particles 60, constraints 104. Screenshot showed the Opening starting arrangement restored: cloth grid on the left with three balls near the top of/right of the cloth, not on the floor.

- Step: While paused at tick 0, changed the Preset menu to Rope Drop via click + ArrowDown + Enter. Recorded its tick-0 state (tick 0, bodies 1, particles 24, constraints 22; two vertical ropes with one ball at the top between them). Clicked Play, let it run to tick 438+ (ball fallen to the floor), clicked Pause, then Reset.
  Result: pass
  Actual: Counters returned to tick 0, bodies 1, particles 24, constraints 22, Preset still Rope Drop. Screenshot matched the recorded Rope Drop start: ball back at the top between the two ropes. It did NOT return to Opening (which would be bodies 3 / particles 60 with a cloth grid).

- Step: Changed the Preset menu to Ball Rain (tick 0, bodies 40, particles 0, constraints 0; many balls scattered across the upper/middle canvas). Clicked Play, let it run to tick 443 (all balls settled along the floor), clicked Pause, then Reset.
  Result: pass
  Actual: Counters returned to tick 0, bodies 40, particles 0, constraints 0, Preset still Ball Rain. Screenshot matched the recorded Ball Rain start arrangement ball-for-ball, not the floor-settled state and not Opening.

- Step: Also clicked Reset while the Opening scene was running (not paused).
  Result: pass
  Actual: Tick counter dropped from ~759 to a low value (454 by the time of the screenshot) and the scene restarted, consistent with a reset to tick 0 followed by continued running.

## What works well
- Reset reproduces the currently selected preset at tick zero with its starting arrangement for Opening, Rope Drop, and Ball Rain — verified by counters (tick/bodies/particles/constraints) and by the visually restored starting positions after the scenes had moved away.
- Reset does not fall back to Opening when another preset is selected: Rope Drop stays Rope Drop and Ball Rain stays Ball Rain after reset.
- Reset works both while running and while paused; while paused the tick-0 state is held for inspection.
