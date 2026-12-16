# Report A: readout-and-playback/watch-the-counters-move

## Steps and results
- Step: Open http://127.0.0.1:8911/ and read the header counters
  Result: pass (partial — see Bug below)
  Actual: The top-left header read `tick 420 bodies 3 particles 138 constraints 225`. Tick, body count, particle count and constraint count were all readable in plain text. No step-time value was shown anywhere in the header.

- Step: Observe the counters and scene over time without interacting
  Result: pass
  Actual: On a second screenshot shortly after, the header read `tick 632 bodies 3 particles 138 constraints 225`, and the animated scene visibly advanced: the cloth patches draped further down, the ropes swung, and the white balls on the floor had moved. Later screenshots showed `tick 2170` and `tick 2490` with bodies/particles/constraints unchanged at 3 / 138 / 225, confirming the tick counter is live rather than frozen and the scene is still running.

- Step: Toggle the Stats button off and on to check whether the missing step time appears in another state
  Result: fail
  Actual: Clicking Stats off hid the entire counters line (`tick … bodies … particles … constraints …`) and shifted the tool buttons to the top-left. Clicking Stats back on restored the same four counters (`tick 2170 bodies 3 particles 138 constraints 225`, then `tick 2490 …`). In neither state did a step-time readout appear.

## Bugs
### No step-time counter in the header
- Steps: Open the playground with Stats on (default), read the Counters group; click Stats off and on again and re-read.
- Expected: The header Counters group reports the tick, the step time, the body count, the particle count and the constraint count, per the story.
- Actual: The header shows only `tick`, `bodies`, `particles` and `constraints`. No step-time value is displayed in either Stats state.

## Improvements
- Add the step-time readout back to the Counters group (or update the story/requirements if it was intentionally removed), so the header matches its documented set of counters.

## What works well
- The counters are clearly readable in the header, and the tick advances continuously (420 → 632 → 2170 → 2490 across screenshots) while bodies (3), particles (138) and constraints (225) stay stable for the unchanged Opening scene.
- The visible scene moves in step with the tick: cloth drapes, ropes swing and balls roll/settle between screenshots, so the page is a live running scene rather than frozen numbers.
- The Stats toggle cleanly shows/hides the counters line.
