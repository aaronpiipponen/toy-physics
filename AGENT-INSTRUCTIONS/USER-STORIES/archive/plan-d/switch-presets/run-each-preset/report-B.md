# Report B: switch-presets/run-each-preset

## Steps and results
- Step: Open the playground at http://127.0.0.1:8912/ and inspect the Preset selector.
  Result: pass
  Actual: The selector displayed Opening and its opened list held exactly six entries in order: Opening, Cloth drape, Rope drop, Ball rain, Stack corner, Stress, with Opening highlighted. The canvas showed the cloth patch and three circles, the readout was `bodies 3 particles 60 constraints 104`, and the tick climbed from 448 to 1480. Re-selecting Opening while paused confirmed that the opening circles start over the cloth at tick 0 and fall to the bottom when played.

- Step: Select Cloth drape.
  Result: fail
  Actual: The selector showed Cloth drape, the readout changed to `bodies 0 particles 96 constraints 172`, and the tick reset and climbed (500 at first observation). The canvas showed a flat 12-column by 8-row cloth grid near the top. The grid never started moving: at tick 0 while paused, at tick 597 after resuming, and at tick 1690 it was still the identical flat rectangular grid.

- Step: Select Rope drop.
  Result: fail
  Actual: The selector showed Rope drop, the readout changed to `bodies 0 particles 18 constraints 17`, and the tick reset and climbed (442 at first observation). The canvas showed a vertical chain of 18 particles near the top. The chain never moved: it remained a perfectly straight, pixel-identical vertical line at tick 0 while paused and at ticks 612 and 711 while running.

- Step: Select Ball rain.
  Result: pass
  Actual: At tick 0 while paused, 24 circles of varied sizes were scattered across the upper half of the canvas, with readout `bodies 24 particles 0 constraints 0`. After resuming they fell; by ticks 510 and 1107 all had reached the bottom edge. The tick reset and climbed, and the selector displayed Ball rain.

- Step: Select Stack corner.
  Result: fail
  Actual: At tick 0 while paused, the readout was `bodies 8 particles 0 constraints 0` and a column of circles stood against the lower-left corner. With the simulation running, the stack did not stay visible: by tick 538 only one circle remained visible at the lower-left corner, and at tick 961 it was still the only one; the other seven circles were no longer visible on the canvas.

- Step: Select Stress.
  Result: pass
  Actual: At tick 0 while paused, the canvas was filled with a dense field of small circles and the readout was `bodies 2000 particles 0 constraints 0`. When run normally, the readout stayed at 2000 bodies and the tick reached 573 and kept climbing; the page stayed responsive and later selector changes worked. By tick 573 the circles had settled into a thin strip at the very bottom of the canvas.

- Step: Select Opening again.
  Result: pass
  Actual: The selector displayed Opening, the readout returned to `bodies 3 particles 60 constraints 104`, and the tick reset and climbed (551 at first observation). The cloth patch and three circles returned. While paused at tick 0 the three circles were back in their starting positions over and beside the cloth, and after resuming they fell to the bottom by tick 608.

## Bugs
### Cloth drape never starts moving
- Steps: Pause, select Cloth drape (tick 0), then Play and observe the cloth at tick 597 or later.
- Expected: The cloth starts moving from its flat shape.
- Actual: The 12-column by 8-row cloth remains the same flat rectangular grid, with no node movement, at tick 0, 597 and 1690.

### Rope drop chain never starts moving
- Steps: Pause, select Rope drop (tick 0), then Play and observe the chain at tick 612 or later.
- Expected: The 18-particle chain starts moving.
- Actual: The chain stays a perfectly straight vertical line at the same position from tick 0 through at least tick 711.

### Stack corner loses seven of its eight circles
- Steps: Select Stack corner while the simulation is running (or pause, select Stack corner at tick 0, then Play) and wait until the tick reaches about 538.
- Expected: Eight circles remain stacked in a column against the lower-left corner.
- Actual: The tick-0 starting layout shows the column and reports 8 bodies, but once running only one circle remains visible at the lower-left corner; the other seven are no longer visible even at tick 961.

## What works well
- The Preset selector holds the six presets in the required order and always displayed the newly selected preset.
- Selecting a preset resets the tick and replaces the scene and readout with the expected body, particle and constraint counts.
- Ball rain starts as 24 assorted circles across the upper canvas and falls under gravity.
- Stress handles the 2000-body preset without freezing the page, and the tick keeps advancing.
- Reselecting Opening restores the starting arrangement, counts and selector value.
