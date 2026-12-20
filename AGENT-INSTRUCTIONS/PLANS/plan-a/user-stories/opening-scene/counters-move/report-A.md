# Report A: opening-scene/counters-move

## Steps and results
- Step: Open http://127.0.0.1:8912/ and read the readout across the top of the page.
  Result: pass
  Actual: The readout is visible at the top-left and shows `tick 533  bodies 3  particles 60  constraints 104`. The canvas below draws a cloth grid and three white circles.
- Step: Observe the readout over time while the scene plays (repeated screenshots).
  Result: pass
  Actual: The tick counter advanced steadily: 533 -> 1505 -> 4761 -> 5281 -> 6391. Bodies, particles and constraints stayed fixed at 3, 60 and 104 throughout.
- Step: Pause the scene and check the readout.
  Result: pass
  Actual: Clicking Pause changed the button to "Play"; the tick counter froze at 4761 across two screenshots while the other counts stayed 3 / 60 / 104. Clicking Play resumed the count (4761 -> 5281 -> 6391), so the tick advances only while the scene plays.
- Step: Compare the counts with what is drawn on the canvas.
  Result: pass
  Actual: Three bodies are drawn as three white circles at the bottom edge (matches `bodies 3`). The cloth grid is drawn as 10 columns x 6 rows of nodes with square cells (~28 px spacing, ~252 x ~140 px extent), i.e. 60 node dots, matching `particles 60`; the top row has 10 orange pin dots. A 10x6 grid of adjacent links has 10*5 horizontal + 9*6 vertical = 104 links, matching `constraints 104`.

## Improvements
- The button row shifts horizontally when the tick counter gains a digit (Drag/Pause moved from x=466 to x=475 when tick went from 3 digits (533) to 4 digits (1505), and again by 9 px when it reached 5 digits). Giving the readout a fixed width or right-aligning the counters would stop the controls from drifting during a run.
- The readout is drawn only on the canvas, so the page has no DOM text for the counters; exposing the counters as text (or an aria-live/aria-label) would make them readable to screen readers and copyable.

## What works well
- All four counters (tick, bodies, particles, constraints) are clearly visible at the top of the page in a single line.
- The tick counter advances smoothly while playing and freezes exactly when paused, and resumes on Play.
- The three structural counts are stable over the whole run and match the drawn scene (3 circles, 10x6 = 60 particles, 104 links).
