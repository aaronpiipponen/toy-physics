# Report A: readout/read-frame-rate-and-step-time

## Steps and results
- Step: Open http://127.0.0.1:8912/ and inspect the Readout section.
  Result: pass
  Actual: Readout lists tick 630, step 0.01, fps 60, bodies 3, particles 60, constraints 104. A live `fps` counter and a `step` time counter appear beside the other counters as readable numbers, and the canvas is rendering the cloth and bodies.
- Step: Let the simulation run and sample the counters repeatedly.
  Result: pass
  Actual: tick advanced (630 → 1356 → 2076 → 2554 → 2988), `step` updated live and varied (0.01, 0.02, 0.03, 0.04), `fps` stayed at 60. The varying `step` value shows it is a measured average step time, not the fixed timestep.
- Step: Click Pause and observe.
  Result: pass
  Actual: Button became Play; tick and step froze (tick 2076, step 0.01 across two reads) while `fps` remained 60. Resumed with Play and counters moved again.
- Step: Click Reset and observe.
  Result: pass
  Actual: tick dropped back (506 and counting), step 0.02, fps 60, bodies/particles/constraints unchanged (3/60/104). All counters remain readable and live.

## Improvements
- The `step` readout has no unit (likely milliseconds); a suffix such as `0.02 ms` would make the number self-explanatory.
- `fps` stays at 60 while paused; if the counter is meant to reflect simulation frames rather than display frames, showing 0 or a dash when paused could be clearer (the current 60 is defensible as the render loop rate).

## What works well
- Both requested numbers are present, beside the existing counters, in the same plain "label value" style and readable at a glance.
- `step` visibly fluctuates at 0.01–0.04, confirming it is an average measured step time rather than a static configured value.
- Counters freeze on Pause and restart cleanly on Play and Reset.
