# Report B: opening-circles/circles-stay-visible-in-the-playground

## Steps and results
- Step: 1. Opened http://127.0.0.1:8911/ (1280x720 viewport), paused, clicked Reset, and viewed tick 0.
  Result: pass
  Actual: The header counters (tick, bodies, particles, constraints) and Pause/Play and Reset buttons are fully visible across the top. Below them is a large unobstructed playground with the floor line at the bottom of the page. All three white opening circles are near the top, fully inside the playground and easy to pick out against the dark background.
- Step: 2. Played the paused/reset scene and watched the circles fall toward the floor.
  Result: fail
  Actual: The circles start fully visible near the top, but by the next screenshot (tick 534, the latency between actions skips past the mid-fall) they have landed and their bottoms are cut off at the floor/bottom edge of the page, so they do not stay fully inside the visible playground for the whole fall. No clipping by the header or a side edge was observed.
- Step: 3. Looked at the settled scene (confirmed twice, ticks 534 and 976).
  Result: fail
  Actual: All three circles are sitting on the floor line at the very bottom edge of the 720px-high viewport, and the bottom arc of each circle is truncated/cut off by that bottom edge. Their outlines are not complete.
- Step: 4. Scanned the header counters and buttons at this window size.
  Result: pass
  Actual: "tick", "bodies", "particles", "constraints", their numbers, and the Pause/Reset labels are legible without zooming, and the header sits above the playground without overlapping it or itself.

## Bugs
### Settled circles are cut off at the bottom of the page
- Steps: Open the playground, let the three opening circles fall and settle on the floor (or Pause, Reset, then Play and wait), then look at the bottom of the viewport.
- Expected: All three circles are fully visible sitting on the floor, with outlines clear and complete, and none cut off by the bottom of the page.
- Actual: The floor line is at the extreme bottom edge of the viewport, and the lower portion of each settled circle extends past that edge, so each circle's bottom arc is clipped flat. This reproduces at tick 534 and tick 976.

## Improvements
- Raise the floor above the bottom edge of the page (and/or size the canvas so the floor is comfortably inside the viewport) so settled circles rest fully in view with a visible margin below them.

## What works well
- The header is fully visible and legible at a normal desktop window size, with no overlap into the playground.
- At tick 0 all three opening circles are clearly visible near the top of an otherwise large, unobstructed playground.
