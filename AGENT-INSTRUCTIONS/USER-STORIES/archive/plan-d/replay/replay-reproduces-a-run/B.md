# Replay a run - detailed steps

1. Open the playground page, choose **Ball rain**, and let the scene run until the tick reads at least 20. Select **Pause** so the button shows **Play**. Record the tick T, the readout counts and the positions of the circles.

2. Select **Replay** while the scene is paused.
   - Expected: the error line stays empty; the tick remains T and does not advance; the **Pause** button still shows **Play**; the readout counts are unchanged; the canvas shows the circles in the same positions as before Replay, and the scene stays still.

3. Select **Play**, let the scene run until the tick has advanced noticeably, then select **Pause**. Record the new tick and circle positions, and select **Replay**.
   - Expected: the tick remains at the recorded tick and does not advance; the button still shows **Play**; the readout counts are unchanged; the canvas shows the circles in the same positions as just before Replay.

4. Select **Play** and let the scene run for a moment. While the scene is running (**Pause** button shows **Pause**), select **Replay**.
   - Expected: the error line stays empty; the tick stays at the tick it was at when you pressed Replay and keeps climbing from there, without jumping back to 0; the circles are shown in the same positions for that tick; the scene keeps running and the **Pause** button still shows **Pause**.
