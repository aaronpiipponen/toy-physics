# Report B: readout/live-counters

## Steps and results
- Step: 1 — Open the playground and read the Readout section before interacting.
  Result: fail (partial)
  Actual: The scene starts running and the Readout shows tick, bodies 3, particles 60, constraints 104 (non-zero, matching the visible 10x6 cloth with 10 pinned top points, its 54+50 grid constraints, and the 3 balls). However, only `tick`, `bodies`, `particles` and `constraints` are rendered; there is no step counter and no fps counter anywhere in the readout. Note: the browser viewport available to this tester was 1280x720, not the 960x540 the story specifies (see Ambiguity below); the missing counters are absent even with the extra width, so this is not a clipping effect.
- Step: 2 — Watched the counters over several seconds without interacting.
  Result: fail (partial)
  Actual: `tick` increased steadily (e.g. 524 -> 1022 -> 1470 -> 1942 across screenshots). `step` and `fps` were never displayed, so their formatting (two decimals + ms, positive whole fps updating) could not be observed. The visible text changed in place with no jump in labels or panel layout.
- Step: 3 — Watched bodies, particles and constraints while the opening scene settled.
  Result: pass
  Actual: Counts stayed at bodies 3, particles 60, constraints 104 throughout (multiple screenshots and across pause/play/reset); they are whole numbers matching the visible canvas objects and did not flicker to zero.
- Step: 4 — Clicked Pause and watched for a couple of seconds.
  Result: fail (partial)
  Actual: Button changed from "Pause" to "Play", and `tick` stopped (stayed at 1470 across two screenshots ~seconds apart) while counts stayed 3/60/104. Could not verify a distinct "pressed" appearance from the annotated screenshots (Play's fill/border looked the same as the other buttons). No fps counter was shown during the pause, so "fps continues to report the current display rate" could not be verified; no step counter was shown either.
- Step: 5 — Clicked Play.
  Result: pass
  Actual: Button returned to "Pause" and tick resumed from where it stopped (1470 -> 1942), no jump to a much lower or higher value.
- Step: 6 — Clicked Reset.
  Result: pass
  Actual: Scene rebuilt to its opening state (cloth and balls back at starting positions), counts returned to bodies 3 / particles 60 / constraints 104, and with the simulation playing `tick` was observed at 472 shortly after the click, consistent with restarting from 0 and advancing again.

## Bugs
### Step and fps counters are missing from the Readout
- Steps: Open http://127.0.0.1:8912/ and look at the readout in the top-left of the canvas while the scene runs; also observe it while paused.
- Expected: The Readout shows `tick`, `step` (small positive number with two decimals plus `ms`), `fps` (positive whole number that updates as the scene runs, and keeps reporting the display rate while paused), plus `bodies`, `particles` and `constraints`.
- Actual: The readout renders only `tick N  bodies N  particles N  constraints N`. No `step` value/ms and no `fps` counter appear at any time (running, paused or after reset). Values observed: running `tick 524 bodies 3 particles 60 constraints 104`; paused `tick 1470 bodies 3 particles 60 constraints 104`.

## Improvements
- Make the paused state of the Pause/Play toggle visually unmistakable (e.g. clear pressed styling or background change) so the "pressed appearance" expectation is easy to verify.
- The story asks for a 960x540 browser window, but the tester browser ran at 1280x720 and has no resize tool; sizing the tester viewport to the story's dimensions (or noting it in the story) would make layout/clipping checks reproducible.
- With the long readout at narrow widths the readout text sits right up against the Drag button; ensure step/fps additions wrap or reserve space so the panel doesn't overlap the controls.

## Ambiguity
- The story's starting condition says "browser window sized to 960 by 540". The tester browser was configured at viewport 1280x720 and no tool was available to resize it. I proceeded at 1280x720 and judged the missing step/fps counters as a real absence since there was ample free space where they could render.

## What works well
- Tick increments steadily while playing and stops cleanly on Pause, then resumes from the same value on Play.
- Bodies/particles/constraints counts are correct, match the visible objects, and stay stable across settling, pause and reset.
- Reset restores the opening scene and counts and restarts tick from 0.
- The Pause/Play button label toggles correctly between Pause and Play.
