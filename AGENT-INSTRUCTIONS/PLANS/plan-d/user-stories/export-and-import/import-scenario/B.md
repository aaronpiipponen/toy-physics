# Import a scenario file - steps

1. Open the physics playground page, choose **Ball rain** and let it run for a couple of seconds. Upload `scenario-playing.json` through the **Import** file input (the file input beside the Import label).
   - Expected: the canvas rebuilds to a distinct scene of four circles in a row near the upper left. The readout shows bodies 4, particles 0, constraints 0, and the tick starts near the saved value 5 and advances from there. The pause control reads **Pause** (playing), **Preset** still shows Ball rain, and the scenario notice is empty.

2. Upload `scenario-paused.json` through the **Import** file input.
   - Expected: the canvas shows a vertical chain of three particles near the upper middle-left and two circles to its left. The readout shows bodies 2, particles 3, constraints 2 and tick 12, which stays frozen. The pause control reads **Play** (paused), **Preset** still shows Ball rain, and the scenario notice is empty. The counters refresh even though the scene is paused.

3. Upload `scenario-bad-shape.json`.
   - Expected: the scenario notice shows an error saying the scenario settings must carry numeric gravityY, damping and constraintIterations. The paused chain scene, tick 12, readout and **Play** button stay as they were, and **Preset** still shows Ball rain.

4. Upload `scenario-unknown-version.json`.
   - Expected: the scenario notice shows an error saying the scenario version is unknown (version 99), and the scene stays unchanged.

5. Upload `scenario-malformed.json`.
   - Expected: the scenario notice shows an error that the import file is not valid JSON, and the scene stays unchanged.

6. Upload `scenario-playing.json` again.
   - Expected: the scenario notice clears, the four circles appear, and the tick advances from near 5. **Preset** still shows Ball rain.

7. Press **Reset**.
   - Expected: the selected Ball rain preset is rebuilt at tick zero and runs, replacing the imported scene. The readout shows bodies 24, particles 0, constraints 0, and **Preset** still shows Ball rain.
