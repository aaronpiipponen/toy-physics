# Report B: counters/watch-the-counters-move

## Steps and results
- Step: Open the playground at http://127.0.0.1:8911/ and let the opening scene run for a few seconds.
  Result: pass
  Actual: Scene visible and animating on its own. Along the top, counters were readable next to their labels: tick 613 (639 in the screenshot moments later), bodies 3, particles 138, constraints 237. The screenshot shows two cloth patches, a rope, a soft body, and three falling/settled balls at the bottom.
- Step: Note the tick value, then watch it for a few more seconds without pressing anything.
  Result: pass
  Actual: Tick increased on its own: 613 → 639 → 821 → 1012 across successive page-text and screenshot reads, with no interaction.
- Step: Note bodies, particles and constraints values and compare them with the live scene.
  Result: pass
  Actual: bodies 3 (three white balls at the bottom), particles 138 and constraints 237 (non-zero, matching the many purple dots and joining lines of the two cloth patches, the rope on the right, and the soft-body polygon).
- Step: Watch all four counters for several more seconds while the scene runs undisturbed.
  Result: pass
  Actual: Tick kept climbing (to 1012) while bodies (3), particles (138) and constraints (237) held steady at every read. None flickered to zero, blanked out, or counted down.

## What works well
- All four top counters are readable and correctly labelled, adjacent to their values.
- Tick advances on its own in step with the running scene, without any input.
- Bodies, particles and constraints are non-zero, plausible for the visible scene, and stable while undisturbed.
