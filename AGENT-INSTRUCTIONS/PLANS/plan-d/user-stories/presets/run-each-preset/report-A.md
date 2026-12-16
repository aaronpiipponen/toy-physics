# Report A: presets/run-each-preset

## Steps and results
- Step: Open the playground and observe the initial Opening preset and its counters
  Result: pass
  Actual: Preset menu showed "Opening" (options: Opening, Cloth Drape, Rope Drop, Ball Rain, Stack Corner, Stress). Counters read tick advancing (416 → 420 between calls), bodies 3, particles 60, constraints 104. A pinned cloth grid hung at upper left with three balls along the floor.
- Step: Choose Cloth Drape from the Preset menu
  Result: pass
  Actual: Menu showed "Cloth Drape". Counters changed to bodies 6, particles 112, constraints 202, with tick advancing (437 → 441). A larger pinned cloth grid and six balls on the floor were visible — distinct from Opening.
- Step: Choose Rope Drop from the Preset menu
  Result: pass
  Actual: Menu showed "Rope Drop". Counters changed to bodies 5, particles 32, constraints 46, tick advancing (535 → 537). A narrow vertical rope/ladder of particles hung in the centre, distinct from the cloth scenes.
- Step: Choose Ball Rain from the Preset menu
  Result: pass
  Actual: Menu showed "Ball Rain". Counters changed to bodies 60, particles 0, constraints 0, tick advancing (421 → 425). Many balls were spread along the floor (they had already fallen by the time of capture, seconds after selection).
- Step: Choose Stack Corner from the Preset menu
  Result: pass
  Actual: Menu showed "Stack Corner". Counters changed to bodies 30, particles 0, constraints 0, tick advancing (510 → 513, and still 628 after a Reset click). Only about five balls were visible in a row at the bottom-left corner — see Bugs.
- Step: Choose Stress from the Preset menu
  Result: pass
  Actual: Menu showed "Stress". Counters changed to bodies 2000, particles 0, constraints 0, tick advancing (552 → 566). A dense white mass of bodies covered the floor across the full width.
- Step: Return to Opening via the Preset menu (Home key in the open dropdown)
  Result: pass
  Actual: Menu showed "Opening" again and counters returned to bodies 3, particles 60, constraints 104, tick advancing (595 → 599), with the original pinned cloth and three balls restored.

## Bugs
### Stack Corner shows far fewer visible bodies than its counter
- Steps: Select "Stack Corner", wait several seconds, screenshot; then click Reset and screenshot again
- Expected: A stack/corner pile visibly containing roughly the 30 bodies reported by the counter
- Actual: Counters read bodies 30, but only about five balls in a single row at the bottom-left corner were visible in both captures; the rest of the counted bodies were not discernible on screen (overlapping, off-screen, or below the floor line)

## Improvements
- Ball Rain and Stress had already settled into a mass along the very bottom edge by the time of capture, and balls in several presets sit half-clipped by the floor/viewport bottom edge. Raising the floor line or shrinking the canvas to keep settled piles fully in view would make these scenes easier to read.

## What works well
- Each of the six presets builds its own distinct, running scene: every selection changed the Preset label, the four counters (all six combinations of bodies/particles/constraints differed), and the on-screen scene, and the tick counter kept advancing in every preset.
- Returning to Opening restored exactly its original counters (3/60/104) and scene.
