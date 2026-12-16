# Report A: opening-scene/soft-body-keeps-its-loop

## Steps and results
- Step: Opened http://127.0.0.1:8912/ and took a screenshot of the opening scene.
  Result: pass
  Actual: Canvas scene playing with counter readout across the top (`tick`, `bodies 3`, `particles 118`, `constraints 188`) and Pause/Reset buttons. Two pinned cloth grids and white rigid balls are visible.
- Step: Paused, clicked Reset to return to tick 0, and screenshotted the initial soft body.
  Result: pass
  Actual: At tick 0 the soft body is present to the right of the second cloth as a small closed ring of purple dots joined in a loop (roughly 10 dots forming a decagon), as the story describes. Particle/constraint counts are 118/188.
- Step: Let the scene play under gravity/wind and re-screenshotted at later ticks (around tick 431, 476, 516, 854 and 1414, using Pause after Reset/Play attempts to catch it).
  Result: fail
  Actual: By tick ~431 the ring is no longer a visible closed loop. It has fallen to the floor at the bottom-right of the canvas and is flattened/stretched along (and largely below) the floor line at the very bottom edge of the viewport, with only a short segment poking up at tick 476. By tick 1414 only faint purple dots remain at/below the bottom edge and the ring as a loop is effectively gone from view. Particle and constraint counts stay at 118/188 throughout, so it does not visibly break into separate pieces, but it stretches flat and sinks out of sight instead of remaining a small closed loop. Note: the straight vertical line of dots between the two cloths at later ticks is the separate rope object (horizontal at tick 0), not the soft-body ring.
- Step: Tried to scroll down to see whether the ring at the floor was merely below the fold.
  Result: fail
  Actual: Page does not scroll (document height equals the 720px viewport); the floor is at the bottom edge, so the flattened ring cut off at the bottom cannot be recovered by scrolling.

## Bugs
### Soft-body ring stretches flat and sinks below the floor instead of keeping its loop
- Steps: Open the playground, Pause, Reset (tick 0: ring is a small closed loop right of the second cloth), then Play and observe by tick ~431–476.
- Expected: The soft body moves as one connected closed loop under gravity and wind, remaining a recognizable small ring rather than breaking apart or stretching into a line.
- Actual: After falling to the floor the ring is flattened into a near-line along the bottom edge, mostly below the floor line/viewport at the bottom-right; by tick 1414 it is essentially invisible below the floor. Counts (118 particles / 188 constraints) are unchanged, so the failure is loss of loop shape/position, not particle loss. Mid-fall frames could not be captured because the simulation advances several hundred ticks between tool calls, so the ring's shape during free fall itself was not directly observed.

## Improvements
- Add a step-frame or slow-motion control so a short fall (the ring reaches the floor within a few hundred ticks) can be inspected frame by frame.
- Keep soft-body particles above the floor line (floor collision) so a landed ring remains visible as a deformed loop instead of sinking below the canvas edge.

## What works well
- Opening scene loads and plays, with the counter readout across the top showing tick, bodies, particles and constraints.
- At tick 0 the soft body is exactly as pictured: a small closed ring of dots joined in a loop.
- Particle and constraint counts stay constant (118 / 188) while the scene runs, indicating the soft body does not break apart into lost particles.
- Pause/Play and Reset controls work: Reset while paused returns to tick 0 with the initial arrangement.
