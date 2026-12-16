# Report B: opening-scene/counters-advance-while-playing

## Steps and results
- Step: 1. Opened the Physics playground at http://127.0.0.1:8912/ and read the counter readout across the top.
  Result: pass
  Actual: Readout was readable across the top-left of the page: "tick 502 bodies 3 particles 118 constraints 188" (screenshot), with Pause and Reset buttons beside it. Page text confirmed the four counters: tick, bodies, particles, constraints.

- Step: 2. Noted the tick count, then watched the readout for several seconds while the scene kept playing.
  Result: pass
  Actual: Tick increased on every successive reading with no repeats or resets: 498 (page text) → 502 (screenshot) → 740 → 874 (screenshot) → 1612 → 1890 (screenshot). The scene was playing throughout (Pause button shown, not Resume).

- Step: 3. Read the particle and constraint counts, and the bodies count, against the visible scene.
  Result: fail
  Actual: particles = 118 and constraints = 188 on every reading, both above zero and consistent with the two cloth patches, the central rope, and the soft-body particles visible on the canvas. However bodies read 3, not the expected 0. Three white rigid circles are visible sitting on the floor line at the bottom of the canvas, which matches the count of 3, but contradicts the story's expectation that the opening scene holds no rigid bodies.

- Step: 4. Kept watching the counters while the cloth hangs and the rope swings.
  Result: pass
  Actual: Across readings from tick 498 to tick 1890, particles stayed at 118, constraints stayed at 188, and bodies stayed at 3; nothing flickered back to zero and the readout stayed legible. The two pinned cloth patches and the near-vertical rope remained visible in the same positions in successive screenshots.

## Bugs
### Bodies count is 3 in the opening scene, story expects 0
- Steps: Open http://127.0.0.1:8912/, let the opening scene play, read the top counter readout.
- Expected: bodies reads 0, as the opening scene holds no rigid bodies (step 3).
- Actual: bodies reads 3 on every reading (tick 498 through 1890). Three white rigid circles are visible on the floor at the bottom of the canvas, consistent with the count of 3 but not with the expected 0. Either the opening scene now includes rigid bodies and the story expectation is stale, or the scene should not contain them.

## Improvements
- The three rigid circles at the bottom of the canvas sit mostly below the visible floor line / viewport edge in the 1280x720 browser view, so only their tops show; the lower part of the scene (including part of the soft body at bottom-right) is clipped. Framing the opening scene fully inside the viewport would make the counted bodies easier to relate to what is on screen.

## What works well
- The counter readout is clear and readable at all times, with tick, bodies, particles and constraints labelled across the top.
- The tick count advances continuously while the scene plays (observed 498 → 1890 across successive readings).
- Particle (118) and constraint (188) counts stay stable and non-zero, matching the cloth patches and rope visible on the canvas, with no flickering back to zero.
