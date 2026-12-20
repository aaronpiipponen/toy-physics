# Report A: opening-scene/read-moving-counters

## Steps and results
- Step: Open http://127.0.0.1:8911/ and look at the readout region at the top of the page
  Result: pass
  Actual: The page shows `tick 521 bodies 3 particles 134 constraints 221` at the top-left, in legible monospace text on the dark background, with the Pause and Reset buttons right beside it. The canvas below shows two cloth grids, two short rods, a small ring and three circles. The tick value was already 521 on first view (the page had been loaded for some time before the first snapshot), which is expected for a continuously running scene.
- Step: Leave the scene running and take a second look at the readout
  Result: pass
  Actual: `tick 965 bodies 3 particles 134 constraints 221` — the tick counter advanced by 444; bodies, particles and constraints stayed at 3 / 134 / 221. Another look a little later showed `tick 1556`, still 3 / 134 / 221. The readout is easy to read at 1280x720.
- Step: Click Pause, then take two screenshots
  Result: pass
  Actual: The button label changed from "Pause" to "Play" and the scene stopped moving. The readout froze at `tick 1556 bodies 3 particles 134 constraints 221` on both screenshots — the tick counter did not advance while paused.
- Step: Click Play to resume
  Result: pass
  Actual: The button label returned to "Pause" and the readout advanced to `tick 2072 bodies 3 particles 134 constraints 221` — the tick counter moved again.
- Step: Click Reset while the scene is running
  Result: pass
  Actual: The button stayed "Pause" (scene still running) and the readout showed `tick 502 bodies 3 particles 134 constraints 221`. The counter had clearly restarted from zero (it had been 2072+ before) and was already advancing again by the time of the screenshot — a person sees it running up from a low value, not the stale high value. The scene was rebuilt: two undeformed cloth rectangles and the original layout.
- Step: Click Pause, then click Reset while paused, then look at the readout and the scene
  Result: pass
  Actual: The button stayed "Play" (still paused) and the readout showed exactly `tick 0 bodies 3 particles 134 constraints 221`. The scene was the opening layout: two axis-aligned cloth grids (10x6 vertices each), three circles near the top, a vertical rod at the left and a small ring at the bottom. This confirms Reset rebuilds the opening scene and restarts the counters from zero, and that the opening scene's counts read 3 bodies, 134 particles, 221 constraints — the same values shown during the run.
- Step: Confirm the counter values are consistent with the visible scene
  Result: pass
  Actual: 3 circles = 3 bodies; two 10x6 cloth grids (120 particles) plus two 4-node rods and one ~6-node ring = 134 particles; the matching cloth edges plus rod and ring constraints = 221. The counts stayed constant across running, paused and reset states.

## Ambiguities
- The story calls the readout a "fixed readout region above the canvas". At 1280x720 the readout sits at the top-left with the buttons beside it, but the document does not scroll (720 of 720), so I could not verify that it stays fixed when the page is scrolled. I treated it as satisfied because it is consistently visible above the canvas at the top of the page.

## Improvements
- The readout is drawn on the canvas rather than in the page DOM: the browser's text view returned "(the page body has no text)" and only the two buttons were exposed as elements. The counters cannot be selected, found with browser text search, or announced by a screen reader. A real text element for the readout above the canvas would make the counters legible to those users as well.
- With Reset while running, the tick is already several hundred ticks (502 in my first screenshot after the click) by the time a person looks, because the simulation keeps running at full speed. Not wrong, but Reset while paused is the only way to see `tick 0`; that could be mentioned in the page's help or the counter could start from 0 on the first painted frame after Reset.

## What works well
- The readout is clearly legible and the four labelled counters (tick, bodies, particles, constraints) are in a fixed order at the top-left, beside Pause and Reset.
- The tick counter visibly advances while the scene runs and visibly freezes on Pause; the Pause/Play button label reflects the state.
- Bodies, particles and constraints show the opening scene's counts (3, 134, 221) and remain stable through running, pausing and resetting.
- Reset rebuilds the opening scene and zeroes/restarts the tick counter, both when paused (exactly tick 0) and when running (low and climbing).
