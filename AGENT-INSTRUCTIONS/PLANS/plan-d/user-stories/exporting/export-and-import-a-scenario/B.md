# Export and import a scenario

1. Open the playground on the Opening scene and note its counters (3 bodies, 60 particles, 104 constraints) and that the tick is rising.
   - Expected: the Opening cloth scene is running.

2. Upload the provided `imported-scenario.json` file through the Import control.
   - Expected: the status area reads `imported scenario`; the Opening scene is replaced by a short hanging rope on the left with two circles nearby, and the counters show tick 120, 2 bodies, 4 particles and 3 constraints.

3. Watch the imported scene without pressing anything.
   - Expected: the scene stays still, the tick stays at 120 and the button reads Play, because the file was saved while paused.

4. Press Export.
   - Expected: a download of the current scene as a JSON file named `scenario.json` begins, and the status area reads `exported scenario`; the scene and counters are unchanged.

5. Choose Ball Rain from the Preset menu, then upload `imported-scenario.json` through the Import control again.
   - Expected: the same imported rope scene returns with tick 120, 2 bodies, 4 particles and 3 constraints, still paused.
