# Report B: readout-and-playback/see-the-frame-rate

## Steps and results
- Step: 1. Find the fps counter in the Counters group in the header.
  Result: fail
  Actual: The Counters group at the top-left of the header shows only `tick 536 bodies 3 particles 138 constraints 225` (first screenshot) and later `tick 906 bodies 3 particles 138 constraints 225`. There is no fps label or value next to the other counters, in the same or any other readable style.
- Step: 2. Watch the fps value for a few seconds while the scene animates.
  Result: fail
  Actual: Over several seconds the scene animated (tick advanced from 536 to 906 and the cloth/rope shapes visibly changed position), but no fps value appeared at any point — not a non-zero whole number, zero, or placeholder; the counter is entirely absent.
- Step: 3. Compare the fps display with the tick counter beside it.
  Result: fail
  Actual: The tick counter is visible at the top-left, but there is no fps display beside it, so the frame rate and tick cannot be read together.

## Bugs
### No fps counter in the header Counters group
- Steps: Open http://127.0.0.1:8911/, look at the counters at the top-left of the header, and watch for a few seconds while the scene animates.
- Expected: An `fps` value (label fully visible, same readable style as the other counters) shown next to the other counters, updating to a non-zero whole number while the page runs, readable together with the adjacent tick counter.
- Actual: The counters read only `tick … bodies 3 particles 138 constraints 225`. No fps label or value is present at any observed moment, even though the tick advances (536 → 906) and the scene animates.

## What works well
- The existing counters (tick, bodies, particles, constraints) are readable in the header, and the tick counter advances steadily while the scene animates.
