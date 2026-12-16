# Save and load a slot

1. Choose **Ball Rain** in the **Preset** menu and let it run for a few seconds.
   - Expected: circles are falling and the tick counter is climbing.

2. Press **Pause**.
   - Expected: the button reads **Play**, the scene stops, and the tick counter holds its value. Note the tick value and the body count.

3. Type `ball-rain-check` in the **Slot name** box and press **Save**.
   - Expected: a message confirms the scenario was saved under that name, the name appears in the **Saved slot** menu and is selected there, and the scene is unchanged.

4. Choose **Rope Drop** in the **Preset** menu and press **Play** if the button reads **Play**.
   - Expected: the scene is replaced by the rope scene and animates, with different counts (1 body, 24 particles) and a **Preset** menu showing **Rope Drop**.

5. Choose `ball-rain-check` in the **Saved slot** menu and press **Load**.
   - Expected: a message confirms the scenario was loaded; the ball-rain scene returns with the same tick value and body count noted in step 2, and the **Preset** menu still shows **Rope Drop** — loading does not change the selected preset.

6. Watch the scene for a few seconds without touching anything.
   - Expected: the scene stays still, the tick counter does not advance, and the button still reads **Play** — the paused state travelled with the saved slot.

7. Press **Play**.
   - Expected: the restored scene resumes animating from the saved tick value rather than starting over.
