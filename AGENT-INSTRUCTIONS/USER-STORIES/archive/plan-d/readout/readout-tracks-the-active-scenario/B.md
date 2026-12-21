# Readout tracks the active scenario - detailed steps

1. Open the playground page and let the scene run for a moment.
   - Expected: the readout shows 3 bodies, 60 particles, a positive constraints count and a tick that climbs as the scene runs.

2. Select **Pause** and wait a couple of seconds.
   - Expected: the tick value stops changing; the body, particle and constraint counts stay the same; the scene stops moving.

3. Choose **Cloth drape** in the **Preset** list while paused.
   - Expected: the readout shows tick 0, 0 bodies, a positive particle count (at least 60) and a positive constraints count. Select **Play** and let it run: the tick climbs while the counts stay the same.

4. Choose **Stack corner** in the **Preset** list.
   - Expected: the readout shows tick near 0, 25 bodies, 0 particles and 0 constraints; the tick climbs as the stack animates.

5. Choose **Rope drop** in the **Preset** list.
   - Expected: the readout shows tick near 0, 0 bodies, between 12 and 16 particles and a positive constraints count; the tick climbs while the counts stay the same.

6. Choose **Stress** in the **Preset** list.
   - Expected: the readout shows tick near 0, 2000 bodies, 0 particles and 0 constraints; the tick keeps climbing in a running scene.

7. Choose **Ball rain** in the **Preset** list and let it run until the tick reads at least 20. Select **Pause**, record tick T, type `ball rain readout` in **Slot name** and select **Save**.
   - Expected: the readout shows 24 bodies, 0 particles, 0 constraints and tick T; the **Slot** list contains `ball rain readout`.

8. Choose **Cloth drape** in the **Preset** list while paused; then select `ball rain readout` in the **Slot** list and select **Load**.
   - Expected: after choosing the preset the readout shows 0 bodies, Cloth drape particle and constraint counts and tick 0; after **Load** the readout shows tick T, 24 bodies, 0 particles and 0 constraints, and the tick stays at T while paused.

9. Choose **Ball rain** in the **Preset** list, select **Play**, and let it run until the tick reads at least 20. Select **Pause**, record the tick and the readout counts, then select **Replay**.
   - Expected: after choosing **Ball rain** the readout shows 24 bodies, 0 particles, 0 constraints and a tick near 0; once **Play** is selected the tick climbs; while paused the tick stops; after **Replay** the tick and all three counts remain the same values shown just before **Replay**, with the scene showing the same arrangement of circles.
