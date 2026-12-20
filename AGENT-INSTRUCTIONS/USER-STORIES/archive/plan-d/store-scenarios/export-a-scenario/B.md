# B: Export a scenario

1. Open the playground at the address given for this run in a desktop browser window. In the Scenarios section, select Stack corner in the Preset selector and let it run for a few seconds until the tick is well above zero.
   Expected: eight circles rest in a column against the lower-left corner of the canvas. The Readout shows 8 bodies, 0 particles and 0 constraints, and the tick is climbing.

2. Click Export.
   Expected: the browser starts a download of a JSON file named `scenario.json` (it may appear in the browser's downloads list or download shelf). The page does not navigate or reload. The scene stays the same and keeps running, the counters still show 8 bodies, 0 particles and 0 constraints, and no alert message appears in the Scenarios section.

3. If the browser exposes the downloaded file, read its first characters.
   Expected: the file is a JSON object. It begins with a format version, and it holds the scenario data (seed, tick, settings and the scene's bodies) along with the paused or playing state. The page still shows the running scene unchanged.