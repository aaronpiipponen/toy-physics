# Report B: opening-scene/view-rope-swing

## Steps and results
- Step: Open the physics playground page at http://127.0.0.1:8912/ and look at the layout.
  Result: pass
  Actual: The page loaded with a control bar at the top (readout "tick 451 bodies 3 particles 138 constraints 225", plus "Pause" and "Reset" buttons) and a large dark canvas below. The readout advanced on each later screenshot, so the scene was already running.
- Step: Look at the lower-left part of the canvas, near the soft-body loop and below the two cloth patches for a rope.
  Result: pass
  Actual: Below the two cloth grids, in the lower-left, there is a short chain of dots joined by line segments hanging downward with a held top dot and a free bottom dot. Note: there are in fact two such chains side by side (one roughly from (36,470) to (21,545), the other from (107,490) to (92,558)), and no clearly loop-shaped object was visible in that area; the only other lower objects are three solid white discs at the bottom edge.
- Step: Watch the rope for about ten seconds without touching the controls.
  Result: fail
  Actual: Across samples at tick 451, 1191, 3851, 5047 and 7415 (well over ten seconds of simulation) the rope never curved, swung or moved: both chains stayed at the same lean and the same pixel positions in every screenshot. The rest of the scene (both cloth patches and the three white discs at the bottom) was also pixel-identical while the tick counter kept climbing.
- Step: Watch its held top endpoint and the links between its dots while it moves.
  Result: pass
  Actual: The rope never moved, so the "while it moves" part could not be exercised; in the static state the top dot stayed fixed, the chain remained connected from top to bottom, no dots broke off, and neither chain left the canvas or disappeared in any sample (ticks 451 through 7415, and 578 through 7314 after Reset). Pause froze the tick at 1886 (button became "Play"), Reset took the tick back to 578, and Play resumed ticking, so the loop itself is live.

## Bugs
### Rope does not swing; the whole rendered scene stays static while the tick counter advances
- Steps: Open http://127.0.0.1:8912/ and watch the lower-left chains for at least ten seconds without touching any control (sample screenshots at ticks 451, 1191, 3851, 5047, 7415). To confirm the loop is live: click Reset (tick drops to 578) and sample again (ticks 1886, 2374, 7314); toggle Pause/Play (Pause froze the tick at 1886).
- Expected: The rope chain curves and swings sideways in the wind, and its free lower end moves back and forth (pass condition: free lower end visibly swings in the wind).
- Actual: Every screenshot at every sampled tick shows both chains at the same fixed positions and lean (first chain top ~(36,470) to bottom ~(21,545); second chain top ~(107,490) to bottom ~(92,558)). The cloth patches and bottom white discs also never change position. The tick counter advances steadily (451 → 7415, and 578 → 7314 after Reset), so the simulation is running, but nothing in the scene visibly moves or swings.

## Improvements
- The story describes "a rope" but the opening scene shows two separate chain-like structures at lower-left; confirm whether the second chain is intended.
- Step 2 refers to "the soft-body loop" as a landmark near the rope, but no loop shape is visible in the lower-left; only three solid white discs sit at the bottom edge. Clarify where the soft-body loop is meant to be, or make it visible next to the rope.
- Since cloths, ropes and discs are all motionless while ticks advance, the rendered frame looks like a live counter over a frozen world; verify that the world step actually updates particle positions and that wind produces visible motion.

## What works well
- Page loads cleanly with the control bar at the top and the dark canvas below; the tick readout starts around 451 and advances steadily.
- Pause/Play and Reset controls work: Pause changed the button to "Play" and froze the tick at 1886; Reset restarted the tick at 578; Play resumed ticking.
- The rope objects are drawn as connected chains of dots joined by line segments, hanging downward from a top endpoint with a free bottom endpoint, staying connected and on-canvas throughout the observation.
