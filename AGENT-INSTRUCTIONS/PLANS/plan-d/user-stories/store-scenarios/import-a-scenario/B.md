# B: Import a scenario

The files `valid-scenario.json` and `bad-scenario.json` are supplied beside this story.

1. Open the playground at the address given for this run in a desktop browser window. In the Scenarios section, select Ball rain in the Preset selector and let it run until the tick is well above zero. Click Pause.
   Expected: the scene shows 24 circles. The Readout shows 24 bodies, 0 particles and 0 constraints. The tick is stopped and the Pause button reads Play. Note the tick value T.

2. Click the Import file picker and choose `valid-scenario.json`.
   Expected: no alert message appears. The scene is replaced by exactly four equal circles in a horizontal row near the top-left of the canvas. The Readout shows 4 bodies, 0 particles and 0 constraints. The tick reads 120 and starts climbing. The button reads Pause, showing the file's playing state was restored. The Preset selector still shows Ball rain.

3. Click Replay.
   Expected: an alert message reading `Reset the scenario before replaying.` appears in the Scenarios section. The four-circle scene is not rebuilt and keeps running. The Preset selector still shows Ball rain.

4. Click the Import file picker and choose `bad-scenario.json`.
   Expected: an alert message appears in the Scenarios section reporting that the scenario is invalid and naming the version, beginning with `invalid scenario:`. The four-circle scene stays as it was: the Readout still shows 4 bodies, 0 particles and 0 constraints, the tick keeps moving, and the playing state does not change. The bad file does not replace the active scene.