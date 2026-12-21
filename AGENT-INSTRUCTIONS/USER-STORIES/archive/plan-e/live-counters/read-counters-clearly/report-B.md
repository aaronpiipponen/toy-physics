# Report B: live-counters/read-counters-clearly

## Ambiguities and configuration limits
- The tester browser opens at a fixed 1280x720 viewport and no provided tool can resize it. Steps 1 and 3 ask for about 960x540 (desktop) and 390x844 (phone). I verified Steps 1, 2 and 4 at 1280x720, and could not observe the page at either requested size, so the phone-width reflow and horizontal scrollbar check remain unverified. The layout gap at phone width is a real risk because the panel/readout would need to shrink from the 1280-wide layout.

## Steps and results
- Step: Open http://127.0.0.1:8911/ and read the readout (observed at 1280x720, not the requested 960x540).
  Result: pass (at 1280x720; requested desktop size not testable)
  Actual: One fixed Readout region at the top of the left panel shows tick, step ms, fps, bodies, particles, constraints together, each label left and its value right-aligned on the same row. Labels are muted/secondary, values brighter white. Text is small but legible (visually about 12 px); nothing clipped or wrapped. Exact computed font size could not be measured with the given tools.
- Step: Let the scene run for a few seconds and watch the readout.
  Result: pass
  Actual: tick advanced 544 -> 566 -> 1351 -> 1745, step ms varied 0.03 / 0.04 / 0.02 / 0.01, fps read 60 and briefly 61. Changing digits stayed within their right-aligned rows; Tools/Toggles/Scenarios/Camera titles showed no shift; labels stayed secondary and values primary.
- Step: Set the viewport to a phone size (about 390x844), keeping the page open, and inspect the readout.
  Result: not tested (configuration gap)
  Actual: The browser viewport could not be resized from 1280x720, so the phone-width behaviour (single fixed region at top of panel, all six rows fully visible on single lines at >= 12 px, no clipping/wrapping, no horizontal scrollbar) could not be observed.
- Step: At phone width, select Pause, Play and Reset.
  Result: pass at 1280x720; phone-width part not tested (configuration gap)
  Actual: At 1280x720, Pause changed the button label to Play and froze tick at 2274 (step ms 0.01); it remained 2274 on a second read. Play relabelled the button Pause and tick resumed (2274 -> 2927). Reset returned the counters to bodies 3, particles 60, constraints 104 at tick 506 (near 0, scene running). All values stayed readable and inside their rows while updating. Font size and non-overlap at 390 px wide were not observed.

## Bugs
- None observed at 1280x720. (Phone-width clipping or overflow is untested.)

## Improvements
- Expose a way for the tester session to set the browser viewport to the story's named sizes, so desktop/phone steps can actually be exercised.

## What works well
- All six counters live in one fixed, neatly aligned readout region; labels are secondary and values brighter.
- Changing digits do not shift the panel or wrap; the Tools/Toggles/Scenarios/Camera sections stay put.
- Pause/Play toggling and Reset behave exactly as described: tick freezes and resumes, and Reset restores 3 bodies, 60 particles, 104 constraints near tick 0.
