# Reset reproduces the selected preset

1. Choose **Rope Drop** in the **Preset** menu and press **Pause** straight away.
   - Expected: the scene shows the ropes hanging in their starting arrangement, the button reads **Play**, and the tick counter is at or near 0.

2. Note the starting arrangement and the counter values, then press **Play** and wait a few seconds.
   - Expected: the ropes swing and fall away from the starting arrangement, and the tick counter climbs well above 0.

3. Press **Reset**.
   - Expected: the ropes are back in the same starting arrangement as in step 1, the tick counter is back at 0, and the body and particle counts match step 1.

4. Press **Play** and wait a few seconds, then press **Reset** again.
   - Expected: the scene again returns to the same starting arrangement at tick 0, exactly as in step 3 — the reset is repeatable, not a one-off.

5. Choose **Ball Rain** in the **Preset** menu, let it run for a few seconds, then choose **Stack Corner** before pressing **Reset**.
   - Expected: the scene shows the corner stack.

6. Press **Reset**.
   - Expected: the corner stack is back in its starting arrangement at tick 0 with 16 bodies — the reset reproduced **Stack Corner**, the preset currently selected, rather than **Ball Rain** or **Opening**.
