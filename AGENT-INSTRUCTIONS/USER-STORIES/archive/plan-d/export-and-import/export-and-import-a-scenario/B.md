# Export and import a scenario - detailed steps

1. Open the playground page, choose **Cloth drape**, let the scene run until the tick reads at least 20, and select **Pause**. Record the tick T and the readout counts.

2. Select **Export**.
   - Expected: the browser downloads a file named `scenario.json`; the error line stays empty; the scene, tick T, readout counts and paused state are unchanged (**Pause** button shows **Play**). If you open the downloaded file, it holds JSON describing the active scenario: format version 1, the seed, tick T, dimensions, settings, particles, constraints, bodies and the paused state.

3. Choose **Ball rain** in the **Preset** list, select **Play** if the scene is paused, and let it run for a moment so the active scene is clearly different. Note that **Preset** shows **Ball rain**.
   - Expected: the canvas shows running circles and **Preset** shows **Ball rain**.

4. Select **Import** and choose the context file `saved-scene-paused.json` in the file picker.
   - Expected: the error line is empty; the canvas shows the small hanging two-by-three cloth with one circle from the file; the readout shows tick 40, 1 body, 6 particles and 7 constraints; **Pause** button shows **Play** and the tick stays at 40 without advancing; **Preset** still shows **Ball rain**.

5. Select **Import** and choose the context file `saved-scene-playing.json`.
   - Expected: the error line is empty; the canvas shows the small cloth and circle scene; the readout shows tick 60, 1 body, 6 particles and 7 constraints; **Pause** button shows **Pause**; the tick keeps climbing from 60 as the scene runs; **Preset** still shows **Ball rain**.

6. Select **Pause**, then select **Reset**.
   - Expected: the scene is rebuilt as **Ball rain** at tick 0, because **Preset** still shows **Ball rain**; the readout shows 24 bodies, 0 particles and 0 constraints; the tick stays at 0 while paused.

7. Select **Play**.
   - Expected: **Ball rain** animates from tick 0 with 24 circles falling and bouncing.
