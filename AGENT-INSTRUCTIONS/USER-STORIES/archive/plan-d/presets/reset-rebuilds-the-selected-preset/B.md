# Reset rebuilds the selected preset - detailed steps

1. Open the playground page.
   - Expected: **Preset** shows **Opening**; the readout tick starts near 0 and climbs; the opening scene is animating.

2. Let the scene run until the tick reads at least 20, then select **Pause**.
   - Expected: the button changes to **Play**; the tick stops changing; the scene stops moving.

3. Select **Reset** while paused.
   - Expected: the scene is rebuilt as **Opening** at tick 0; the readout shows 3 bodies, 60 particles and a positive constraints count; the tick stays at 0 because the scene is paused; the button still shows **Play**.

4. Choose **Cloth drape** in the **Preset** list while still paused, and note the cloth's starting shape.
   - Expected: the canvas shows the cloth at its starting hanging shape; the readout shows tick 0, 0 bodies, at least 60 particles and a positive constraints count; the tick stays at 0; the button still shows **Play**.

5. Select **Play** and let the scene run until the tick reads at least 30, then select **Pause** and record the tick and the cloth's later shape. Select **Reset**.
   - Expected: the tick returns to 0 and stays there; the cloth is back at its starting hanging shape from step 4, not its later shape; **Preset** still shows **Cloth drape**; the button still shows **Play**.

6. Select **Play**, let the scene run for a moment, then choose **Ball rain** in the **Preset** list without pausing.
   - Expected: **Ball rain** builds at tick 0 and starts animating immediately; **Preset** shows **Ball rain**; the readout shows 24 bodies, 0 particles and 0 constraints.

7. Let **Ball rain** run until the tick reads at least 20, select **Pause**, then select **Reset**.
   - Expected: the tick returns to 0 and stays there; the 24 circles reappear at their starting scattered positions near the top of the scene; the readout shows 24 bodies; the button still shows **Play**.

8. Select **Play**.
   - Expected: the rebuilt scene starts animating again from tick 0 and the tick climbs.
