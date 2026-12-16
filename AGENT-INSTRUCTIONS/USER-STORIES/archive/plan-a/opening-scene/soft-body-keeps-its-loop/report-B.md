# Report B: opening-scene/soft-body-keeps-its-loop

## Steps and results
- Step: Open the Physics playground and let the opening scene start playing.
  Result: pass
  Actual: The canvas shows the opening scene playing, with the counter readout across the top, e.g. "tick 630 bodies 3 particles 118 constraints 188" next to Pause and Reset buttons. The tick counter advances between screenshots.
- Step: Find the soft body: a small ring of dots joined in a closed loop toward the right side of the canvas.
  Result: pass
  Actual: At tick 0 (paused after Reset) the soft body is clearly visible toward the right side as a small ring of about ten purple dots joined in a closed loop. It is separate from the two cloth patches on the left/centre and from the rope across the top centre.
- Step: Watch the soft body for several seconds as gravity pulls it and the wind pushes it across the scene.
  Result: fail
  Actual: The loop moves down and to the right as gravity and wind act on it, but within a few seconds (by tick 476, also seen at ticks 498, 544, 884 and 1210) it is no longer visible as a connected ring. It ends up at the bottom-right edge of the canvas, mostly clipped below the floor line at the very bottom of the canvas, with only a row of small purple bumps along the floor line and one short diagonal segment visible at the right. It does not stay visible as a joined ring while moving across the scene, so the expected "dots stay joined in a ring" behaviour cannot be seen after it lands.

## Bugs
### Soft body disappears below the floor/canvas edge instead of staying a visible loop
- Steps: Open the playground, pause and Reset to see the ring at tick 0 on the right side, press Play, then take screenshots over the next several seconds (ticks 476-1210).
- Expected: The loop moves and changes shape as gravity and wind act on it, but its dots stay joined in a visible ring and it does not stretch into a straight line or fall apart.
- Actual: By tick 476 the ring has travelled to the bottom-right corner and is mostly below the floor line at the bottom edge of the canvas; only the tops of a few dots along the floor line and one short segment are visible. The same clipped state is seen at ticks 544, 884 and 1210. A viewer cannot confirm the loop stays joined, and the body effectively vanishes from the scene. The large white rigid balls show the same half-clipped-at-the-floor rendering at the bottom.

## Improvements
- Raise the floor above the bottom edge of the canvas (or shrink the scene camera to fit) so bodies resting on the floor are fully visible.

## What works well
- The opening scene starts playing immediately with the counter readout across the top.
- At tick 0 the soft body is exactly as described: a small closed ring of joined dots on the right side, separate from the cloth patches and the rope.
- The counter readout (tick, bodies, particles, constraints) updates as the simulation runs.
