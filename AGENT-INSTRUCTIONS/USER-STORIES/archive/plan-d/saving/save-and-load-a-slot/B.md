# Save and load a slot - detailed steps

1. Open the playground page, choose **Cloth drape**, and let the scene run until the tick reads at least 30. Select **Pause** so the button shows **Play**. Record the tick T, the readout counts and the cloth's shape.

2. Type `my cloth` in **Slot name** and select **Save**.
   - Expected: the error line is empty; **Slot name** still shows `my cloth`; the **Slot** list now contains `my cloth` and it is selected; the scene is unchanged (still at tick T and paused).

3. Select **Play**, let the scene run for a moment, then choose **Ball rain** in the **Preset** list. Let it run until the tick reads at least 20, then type `  ball rain  ` (with surrounding spaces) in **Slot name** and select **Save** while the scene is still running.
   - Expected: the error line is empty; **Slot name** now shows the trimmed name `ball rain`; the **Slot** list contains `ball rain` and `my cloth` and selects `ball rain`; the scene is unchanged and still running.

4. Choose **Rope drop** in the **Preset** list, let it run for a moment, then select `my cloth` in the **Slot** list and select **Load**.
   - Expected: the scene returns to the paused **Cloth drape** saved in step 1 at tick T, with the same shape and the same body, particle and constraint counts; **Pause** shows **Play** and the tick stays at T without advancing; the error line is empty; **Preset** still shows **Rope drop**.

5. Select **Play** so the loaded scene runs, then select **Reset**.
   - Expected: the scene is rebuilt as **Rope drop** at tick 0, with 0 bodies and the Rope drop particle count, because the **Preset** list still shows **Rope drop**; the reset scene runs from tick 0.

6. Choose **Ball rain** in the **Preset** list and let it run until the tick reads at least 10. Then choose **Cloth drape** in the **Preset** list (the scene still runs) and immediately select `ball rain` in the **Slot** list and select **Load**.
   - Expected: the scene becomes the playing **Ball rain** scenario saved in step 3; the **Pause** button shows **Pause**; the tick picks up at the tick saved in step 3 and keeps climbing; the readout shows 24 bodies, 0 particles and 0 constraints; **Preset** still shows **Cloth drape**.

7. Select **Reset** after that load.
   - Expected: the scene is rebuilt as **Cloth drape** at tick 0, with 0 bodies and the Cloth drape particle count, because **Preset** still shows **Cloth drape**.

8. Clear **Slot name** and select **Save**.
   - Expected: the error line shows `slot name is required`; the **Slot** list is unchanged; the active scene is unchanged.

9. Type `third slot` in **Slot name** and select **Save**.
   - Expected: the error line clears to empty; the **Slot** list contains `my cloth`, `ball rain` and `third slot`, and selects `third slot`.

10. Reload the page.
    - Expected: the page opens with **Opening** selected and animating; the **Slot** list still contains `my cloth`, `ball rain` and `third slot`; select `my cloth` and select **Load**, and the paused **Cloth drape** at tick T is restored with **Pause** showing **Play**.
