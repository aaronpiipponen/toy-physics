# Report A: counters/watch-the-counters-move

## Steps and results
- Step: Fresh load of http://127.0.0.1:8911/ and read the top counter row
  Result: pass
  Actual: Page titled "Physics playground" loaded with the opening scene already running (cloth patches, falling bodies and a soft ball visible). The counter row along the top read `tick 537 bodies 3 particles 138 constraints 237`, with Pause and Reset buttons beside it.
- Step: Watch the counters over time without touching anything
  Result: pass
  Actual: Tick advanced between successive reads (533 → 537 → 785 in the page text/screenshots). Bodies, particles and constraints stayed steady at 3 / 138 / 237 for the unchanging opening scene, which matches the bodies visible on screen.
- Step: Click Pause and re-read the counters
  Result: pass
  Actual: Button changed to Play and tick froze at 951 across two consecutive reads; bodies 3, particles 138, constraints 237 unchanged.
- Step: Click Reset while paused, then click Play to resume
  Result: pass
  Actual: Reset returned tick to 0 (scene rewound) while staying paused; clicking Play resumed the run and tick advanced again (486 in the next screenshot, counts unchanged).
- Step: Click Reset while running
  Result: pass
  Actual: Scene restarted and tick was advancing again on the next read (760), with bodies 3, particles 138, constraints 237.

## Improvements
- The A story text says to "explore freely … then follow the B story", but no B steps were included in this test prompt, so the checks above were derived from the A goal (counters on screen, tick moving). Including the B steps in future A prompts would remove that ambiguity.

## What works well
- Fresh load runs the opening scene immediately with no interaction needed.
- All four counters (tick, bodies, particles, constraints) are clearly labelled in a row along the top of the page.
- Tick visibly increases while running, freezes exactly while paused, and returns to 0 on Reset.
- Body/particle/constraint counts stay consistent with the scene shown.
