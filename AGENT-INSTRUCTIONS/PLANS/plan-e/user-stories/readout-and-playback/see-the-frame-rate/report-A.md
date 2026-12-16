# Report A: readout-and-playback/see-the-frame-rate

## Steps and results
- Step: Open http://127.0.0.1:8911/ and screenshot/text the page looking for an fps counter alongside the header counters
  Result: fail
  Actual: Header counters read "tick 580 bodies 3 particles 138 constraints 225" (screenshot). No "fps" text or value appears in the screenshot or in the page text. The scene is animated and the tick counter advances (later screenshot: tick 2092), but there is no frame-rate readout to read or to reflect that running.
- Step: Toggle the "Stats" button off and on again to check whether the fps counter is behind the stats display
  Result: fail
  Actual: With Stats off the whole counters line disappears; with Stats back on it returns as "tick 2092 bodies 3 particles 138 constraints 225" — still with no fps counter.

## Bugs
### No fps counter in the header
- Steps: Open http://127.0.0.1:8911/, let the Opening scene run, and read the counters line at the top left; click "Stats" off and on and read it again.
- Expected: Alongside tick/bodies/particles/constraints there is a readable fps counter whose value reflects the running page (e.g. changing when the page is paused or under load).
- Actual: The counters line contains only tick, bodies, particles and constraints. No fps label or value is shown in either Stats state, in a screenshot or in the page text.

## What works well
- The existing header counters (tick, bodies, particles, constraints) are readable and update as the animation runs (tick 580 → 2092 between screenshots).
- The Stats toggle visibly shows/hides the counters line, and the scene itself animates.
