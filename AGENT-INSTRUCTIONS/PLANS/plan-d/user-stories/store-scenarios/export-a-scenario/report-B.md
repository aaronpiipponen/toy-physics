# Report B: store-scenarios/export-a-scenario

## Steps and results
- Step: Open http://127.0.0.1:8912/, select Stack corner in the Preset selector, let it run until the tick is well above zero.
  Result: fail
  Actual: At tick 0 (paused, just after Reset) eight circles of varying sizes were visible in a column against the lower-left corner, and the Readout showed 8 bodies, 0 particles, 0 constraints. Once running, by tick 493 (and again at ticks 1277 and 2501) only one circle was visible at the lower-left; the other seven circles were no longer visible anywhere on the canvas, while the Readout still showed 8 bodies, 0 particles, 0 constraints and the tick kept climbing. So "eight circles rest in a column against the lower-left corner" does not hold after a few seconds of running.
- Step: Click Export while the scene is running; check that the page does not navigate or reload and that the scene, counters and Scenarios section stay unchanged.
  Result: pass
  Actual: The page stayed at the same address/title and did not reload; the tick kept climbing (493 to 2501 across the click) and the scene kept running. Counters stayed 8 bodies, 0 particles, 0 constraints. No alert message appeared.
- Step: Observe whether the browser starts a download of a JSON file named `scenario.json`.
  Result: not verified (cannot judge pass/fail)
  Actual: The visual browser exposes no downloads list/shelf, download event, or file output, and the click tool reported only the unchanged page state. Could not tell whether a download started.
- Step: Read the first characters of the downloaded file (only if the browser exposes it).
  Result: not verified (not applicable with the available tools)
  Actual: The browser does not expose the downloaded file, so the JSON format version, scenario data (seed, tick, settings, bodies) and paused/playing state could not be inspected.

## Bugs
### Stack corner preset leaves only one of its eight circles visible after running
- Steps: Open the playground, select Stack corner in the Preset selector, click Reset while paused (tick 0 shows eight circles stacked along the lower-left edge), click Play, and let it run to tick ~493 or more.
- Expected: eight circles rest in a column against the lower-left corner of the canvas, with the tick climbing.
- Actual: at tick 0 all eight circles are visible in the column, but after running to ticks 493, 1277 and 2501 only one circle is visible at the lower-left corner; the Readout still reports 8 bodies, so seven bodies are no longer visible in the scene.

## Improvements
- The visual browser has no way to list downloads or read a downloaded file, which blocks the story's verification of the `scenario.json` download and its contents; add download observation/inspection to the browser tooling.
- Export gives no on-page confirmation (and no visible error), so a user cannot tell from the page whether the export succeeded.

## What works well
- Clicking Export left the page in place: no navigation or reload, the scene kept running, the counters held at 8 bodies/0 particles/0 constraints, and no alert appeared in the Scenarios section.
- Selecting a preset and Reset both reset the world cleanly (tick returned to 0 and the initial stack was visible while paused).
