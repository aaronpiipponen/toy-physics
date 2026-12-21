# Replay after a load asks for a reset - detailed steps

1. Open the playground page, choose **Ball rain**, and let it run until the tick reads at least 30. Select **Pause** so the button shows **Play**. Type `rain paused` in **Slot name** and select **Save**.
   - Expected: the error line is empty; the **Slot** list now contains `rain paused` and it is selected.

2. Select **Play**, choose **Rope drop** in the **Preset** list, and let it run for a moment.
   - Expected: the canvas shows the rope scene animating; **Preset** shows **Rope drop**.

3. Select `rain paused` in the **Slot** list and select **Load**.
   - Expected: the scene becomes the paused **Ball rain** scenario saved in step 1 at its saved tick; **Pause** button shows **Play**; **Preset** still shows **Rope drop**.

4. Select **Replay**.
   - Expected: the error line shows `Reset is needed before replay`; the loaded **Ball rain** scene stays as it was at its saved tick with the same readout counts; the tick does not advance (still paused); **Preset** still shows **Rope drop**.

5. Select **Reset**.
   - Expected: the scene rebuilds **Rope drop** at tick 0, because **Preset** shows **Rope drop**; the readout shows 0 bodies and the Rope drop particle and constraint counts.

6. Select **Play** and let **Rope drop** run until the tick reads at least 10. Select **Pause**, record the tick and the rope's shape, then select **Replay**.
   - Expected: the error line clears to empty; the tick remains at the recorded tick and does not advance; **Pause** button still shows **Play**; the rope appears in the same positions as just before Replay; the readout counts are unchanged.

7. Select **Play**.
   - Expected: the rebuilt **Rope drop** scene resumes animating from that tick and the tick climbs.
