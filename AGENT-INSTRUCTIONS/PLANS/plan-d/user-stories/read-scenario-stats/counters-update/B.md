# Watch the scenario counters - steps

1. Open the physics playground page.
   - Expected: the readout shows the labels tick, bodies, particles and constraints. The values are bodies 3, particles 60 and constraints 104, and the tick increases steadily while the scene animates.

2. Press **Pause**.
   - Expected: the button reads **Play**; the tick stops changing and stays at its last value; the counts stay 3, 60 and 104.

3. With the scene paused, choose **Cloth drape** from the **Preset** list.
   - Expected: the readout immediately shows bodies 0, particles 96, constraints 172 and tick 0 while paused; the button still reads **Play**.

4. Press **Play** and let the scene run for a few seconds.
   - Expected: the tick advances from zero; the counts stay 0, 96 and 172.

5. Choose **Ball rain** from the **Preset** list while the scene is playing.
   - Expected: the counts become bodies 24, particles 0, constraints 0; the tick restarts from a low value and advances.

6. Press **Reset**.
   - Expected: the counts stay 24, 0 and 0; the tick returns to zero and advances.

7. Press **Pause** and note the tick value. Type `readout-slot` in **Slot** and press **Save**. With the scene still paused, choose **Rope drop** from the **Preset** list.
   - Expected: the readout shows bodies 0, particles 14, constraints 13 and tick 0 while the scene stays paused; the button still reads **Play**.

8. Press **Load** with `readout-slot` in **Slot**.
   - Expected: the paused Ball rain scene from step 7 returns; the readout updates even while paused to bodies 24, particles 0, constraints 0 and the saved tick; the tick stays frozen and the button reads **Play**.
