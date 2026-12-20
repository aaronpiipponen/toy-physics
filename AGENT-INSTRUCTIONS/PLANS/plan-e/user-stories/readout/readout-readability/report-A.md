# Report A: readout/readout-readability

## Steps and results
- Step: Open http://127.0.0.1:8912/ in the visual browser and read the Readout section.
  Result: fail
  Actual: The browser reported a viewport of 1280x720 (it did not offer 960x540 or 390x844). The Readout shows only `tick 549  bodies 3  particles 60  constraints 104`. There is no step time and no frame rate in the readout.
- Step: Watch the readout while the simulation runs (tick 0, 516, 1056, 1799, 2198, 3380, 3606) and between running, paused and after Reset.
  Result: pass (for the fields shown)
  Actual: The readout stays at the same top-left position (x=10, y=19) in every snapshot and stays on one line; no clipping or wrapping was observed at the 1280x720 viewport as tick grew from 0 to 3606. The counts bodies 3 / particles 60 / constraints 104 stayed stable.
- Step: Click Pause, then Reset, then Play.
  Result: fail (layout stability)
  Actual: Pause/Play/Reset work and tick resets to 0, but the control buttons shift horizontally as the tick digit count changes: Drag is at x=448 when tick is 0, x=466 at tick 516, and x=475 at tick 1056/1799/3606. The readout and the buttons appear to share one inline row, so the controls move whenever the readout text width changes.
- Step: Verify the readout at desktop width (960x540) and phone width (390x844).
  Result: blocked / not verified
  Actual: The visual browser stayed at 1280x720 and no tool was available to set a different viewport, so neither requested width could be exercised. Measured from the screenshots, the single readout line extends to about x=445 at a 4-digit tick, which is wider than 390 px; if the page does not reflow at phone width it would overflow. Not confirmed in-browser.

## Bugs
### Readout is missing step time and frame rate
- Steps: Open http://127.0.0.1:8912/ and look at the Readout while running, paused and after Reset.
- Expected: The Readout reports tick, step time, frame rate and object counts.
- Actual: Only `tick`, `bodies`, `particles` and `constraints` are shown; no step time or frame rate value appears in any observed state.

### Controls shift horizontally as the tick number changes width
- Steps: Watch the Drag button's position after Reset (tick 0) and as the tick grows (e.g. tick 516, tick 1056).
- Expected: The readout area holds a fixed layout, so neighbouring controls do not move as readout numbers grow and change.
- Actual: Drag moves from x=448 (tick 0) to x=466 (tick 516) to x=475 (tick 1056+), about 9 px per added digit, because the readout and buttons share the same inline row.

## Improvements
- Give the Readout a fixed-width area independent of the controls (for example a fixed-width/columnar readout or stable spacing) so neither the readout nor the neighbouring buttons shift when numbers gain or lose digits.
- Add a responsive treatment for phone width (e.g. wrap or shorten labels / stack the controls) so the single-line readout does not exceed a 390 px viewport; the line measured ~435 px wide at a 4-digit tick.
- Provide a way to set the browser viewport to the story's specified sizes (960x540, 390x844) so the requested widths can actually be tested.

## What works well
- The readout stays pinned at the top-left in one fixed place across running, paused and reset states.
- At 1280x720 the readout stays on one line with no clipping or wrapping as tick grew from 0 to 3606.
- Pause/Play/Reset controls behave correctly and the object counts remain stable.
