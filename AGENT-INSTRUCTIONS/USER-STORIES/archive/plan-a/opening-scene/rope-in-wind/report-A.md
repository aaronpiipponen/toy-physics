# Report A: opening-scene/rope-in-wind

## Steps and results
- Step: Open http://127.0.0.1:8911/ in the visual browser.
  Result: pass
  Actual: Page "Physics playground" loaded showing a dark canvas with the counter readout ("tick 0 bodies 3 particles 95 constraints 146") and Pause/Reset buttons above it. The opening scene is already built: two cloth grids, three white circles, a ring of particles, and a straight vertical rope-like chain near the lower left.
- Step: Watch the scene without interacting to confirm it animates straight away.
  Result: pass
  Actual: The tick counter advanced from tick 0 to tick 661 between snapshots with no user action; the scene is live immediately on load.
- Step: Check the rope is a chain of particles joined by line segments, held at its top end with a free lower end.
  Result: pass
  Actual: At tick 0 the rope is a vertical chain of ~9 particles linked by line segments from a small pinned top particle at about (257, 331) down to a free bottom particle at about (257, 445). Across later ticks (594, 661, 1322, 2551) the top particle stays fixed at the same point while the lower particles move, so the top is held and the lower end is free.
- Step: Observe the rope after the scene has been running to judge the wind.
  Result: pass
  Actual: By tick 460/594/661 the rope hangs from the same held top point but is deflected down-and-to-the-right (bottom near (293-295, 440-460)), consistent with wind blowing from left to right. The cloth grids are likewise sheared to the right. The rope was observed at slightly different lower-end positions while still settling (bottom y ~460 at tick 661 vs ~440 at tick 594/1322), and then holds its deflected lean.
- Step: Click Pause.
  Result: pass
  Actual: The button label changed to "Play"; the tick counter froze at 1322 across two screenshots and the scene stopped moving.
- Step: Click Reset while paused.
  Result: pass
  Actual: The tick counter returned to 0 and the scene returned to its opening configuration with the rope straight and vertical again.
- Step: Click Play.
  Result: pass
  Actual: The button label returned to "Pause" and the simulation resumed running, with the rope again deflected to the right by the wind.

## Bugs
(none observed for the rope in this story)

## Improvements
- Once settled, the rope holds a fixed leaning pose in the wind rather than visibly swaying; a lighter damping or a gust-like wind variation would make the "swing in the wind" more apparent after the initial deflection. (Observation only: the tool round-trip latency made the first few ticks hard to sample closely, so this is not recorded as a bug.)
- The chain of particles on the left (the ring) collapses into a steep line in wind; it is not named in this story, mentioned only as an observed scene behaviour.

## What works well
- The opening scene is built and animating immediately on load, with no interaction required.
- The rope is clearly a particle chain with line segments, visibly pinned at its top particle and free at the bottom.
- The wind blows left to right: the rope deflects right and stays attached at the held top point while its lower end moves.
- Pause/Play toggles correctly and freezes/resumes the tick counter and scene, and Reset restores the opening configuration at tick 0.
