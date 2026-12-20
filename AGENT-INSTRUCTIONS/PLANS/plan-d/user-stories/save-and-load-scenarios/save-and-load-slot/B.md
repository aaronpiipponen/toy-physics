# Save and load a named slot - steps

1. Open the physics playground page. Choose **Cloth drape** and let the animation run until the tick is clearly above zero (for example above 60). Press **Pause** (the button now reads **Play**). Note the tick value and the draped shape. Type `drape-mid` in **Slot** and press **Save**.
   - Expected: no error appears in the scenario notice, and the scene stays paused at the same tick.

2. Press **Play** (the button now reads **Pause**). Choose **Ball rain** and let it run until the tick is well above the tick noted in step 1. Leave the scene playing (the button reads **Pause**). Press **Load** with `drape-mid` in **Slot**.
   - Expected: the canvas rebuilds the cloth drape from step 1 at its saved tick and draped shape. The readout shows bodies 0, particles 96, constraints 172 and the saved tick, which no longer advances. The pause control now reads **Play**, showing the scenario is paused. **Preset** still shows Ball rain.

3. Press **Reset**.
   - Expected: the selected Ball rain preset is rebuilt at tick zero, not the loaded cloth; **Preset** still shows Ball rain; the scene is still paused (the button reads **Play**) with tick 0. Press **Play** and confirm the circles fall and the tick advances.

4. Choose **Rope drop** and let the animation run until the tick is above zero. Leave the scene playing (the button reads **Pause**). Type `rope-live` in **Slot** and press **Save**.
   - Expected: no error notice appears and the scene keeps playing.

5. Choose **Opening**, then press **Load** with `rope-live` in **Slot**.
   - Expected: the rope scene from step 4 is restored at its saved tick and keeps playing: the tick advances, the button reads **Pause**, the readout shows bodies 0, particles 14, constraints 13, and **Preset** still shows Opening.

6. Press **Pause** (the button reads **Play**), then choose **Stack corner** so it builds paused at tick zero. Type `rope-live` in **Slot** and press **Save**. Then choose **Opening** and press **Load** with `rope-live` in **Slot**.
   - Expected: the canvas shows the paused Stack corner block of 12 circles at tick zero, the button reads **Play**, and the readout shows bodies 12, particles 0, constraints 0. The earlier rope is no longer in that slot.

7. Clear the **Slot** field and press **Save**.
   - Expected: the scenario notice shows an error saying to enter a slot name, and the scene is unchanged.

8. Type `never-saved` in **Slot** and press **Load**.
   - Expected: the scenario notice shows an error that there is no saved slot named never-saved, and the scene is unchanged.

9. Type `  drape-mid  ` (with spaces around the name) in **Slot** and press **Load**.
   - Expected: the scenario notice clears and the paused cloth drape from step 1 is restored; the button reads **Play**; **Preset** still shows Opening.

10. Reload the page, then type `drape-mid` in **Slot** and press **Load**.
    - Expected: after the reload the Opening scene appears; after **Load**, the paused cloth drape from step 1 is restored at its saved tick with the button reading **Play** and **Preset** still showing Opening. Saved slots remain available after reloading the page.
