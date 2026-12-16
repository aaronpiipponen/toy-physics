# Report A: presets/run-each-preset

## Steps and results
- Step: Opened the playground (Preset = Opening) and observed it running.
  Result: pass
  Actual: Top panel showed "tick 388 bodies 3 particles 60 constraints 104", a pinned cloth grid was visible in the upper scene, balls were at the floor, and tick advanced to 614 on a later read. Preset, Pause and Reset controls were readable.

- Step: Switched Preset to Cloth Drape.
  Result: pass
  Actual: Scene changed straight away to a larger cloth grid (170-ish px wide) with balls at the floor; counters read bodies 3, particles 126, constraints 229 and tick advanced 728 -> 1040. Panel stayed readable.

- Step: Switched Preset to Rope Drop.
  Result: pass
  Actual: Scene changed to two vertical hanging ropes and one ball at the floor; counters read bodies 1, particles 24, constraints 22 and tick advanced (854 -> 1562). Panel stayed readable.

- Step: Switched Preset to Ball Rain.
  Result: pass
  Actual: Scene changed to many balls along the floor; counters read bodies 40, particles 0, constraints 0 and tick advanced 554 -> 852. Panel stayed readable. By the time of the screenshot the balls had already settled on the floor (no balls still falling in mid-air were visible).

- Step: Switched Preset to Stack Corner.
  Result: fail
  Actual: Counters read bodies 16, particles 0, constraints 0 and tick advanced 404 -> 736 (and 534 on a repeat selection), so something was built and running, but the visible scene was almost empty except four white circles in a row at the extreme bottom-right corner. No recognisable stack of 16 bodies was visible; the remaining bodies were not discernible (overlapping/off the visible corner area).

- Step: Switched Preset to Stress.
  Result: pass
  Actual: Counters read bodies 2000, particles 0, constraints 0 and tick advanced 591 -> 828. The scene showed a thick white band of bodies piled along the whole floor. Panel (Preset=Stress, counters, Pause, Reset) stayed readable and was not obscured by the scene.

- Step: Checked the top panel remains readable in every preset.
  Result: pass
  Actual: In all screenshots the tick/bodies/particles/constraints line, Preset menu, Pause and Reset buttons were visible and legible against the dark background; the animated canvas did not overlap the panel.

## Bugs
### Stack Corner does not build a recognisable stack
- Steps: Select "Stack Corner" in the Preset menu and let it run (observed at ticks 404, 534 and 736 across two selections).
- Expected: Every preset builds its own recognisable scene straight away — a stack of bodies recognisable in the corner.
- Actual: Only four white circles in a row at the extreme bottom-right edge are visible, despite the counter reporting 16 bodies. The stack is not recognisable as a stack of 16 bodies in the viewport.

## Improvements
- Move/inset the Stack Corner stack further from the corner edge (or make its bodies distinguishable) so the full stack is visible in the canvas.
- Ball Rain and Stress settle to the floor very quickly (within a few hundred ticks), after which little motion is visible apart from the advancing tick counter; starting them higher or spreading them out would keep the "rain"/stress motion recognisable for longer.
- The counters are shown twice (a top line "tick … bodies … particles … constraints …" and a second line "bodies … particles … ticks …" below the Import/Replay row). Removing the duplicate would make the top panel cleaner to read, though both copies are legible.

## What works well
- The Preset menu offers exactly Opening, Cloth Drape, Rope Drop, Ball Rain, Stack Corner and Stress, and switching via the menu rebuilds the scene immediately with distinct, matching counter values (particles/constraints for cloth and rope presets, body counts for Ball Rain/Stack Corner/Stress).
- Tick advanced in every preset, confirming each scene keeps animating/running rather than freezing on selection.
- The top panel (counters, Preset, Pause, Reset) stayed readable in all six presets, including Stress with 2000 bodies.
