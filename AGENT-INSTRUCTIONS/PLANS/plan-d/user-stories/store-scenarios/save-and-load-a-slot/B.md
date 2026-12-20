# B: Save and load a slot

1. Open the playground at the address given for this run in a desktop browser window. In the Scenarios section, select Ball rain in the Preset selector and let it run until the tick is above 100 and the circles have fallen into the scene.
   Expected: the scene shows 24 circles. The Readout shows 24 bodies, 0 particles and 0 constraints. The Saved slots selector has no entries and the Load button is disabled because nothing has been saved yet.

2. Click Pause in the Toggles section.
   Expected: the button changes to Play and the tick stops climbing at a value T. Note the arrangement of the circles and the tick value T.

3. Type `my balls` in the Slot name field with a space before and after the name, then click Save.
   Expected: no alert message appears. Saved slots now lists `my balls` without the surrounding spaces, and `my balls` is selected. Load becomes enabled. The scene and tick T are unchanged and still paused.

4. Select Cloth drape in the Preset selector, then click Play and let the cloth run for a moment.
   Expected: the scene changes to the cloth grid and the tick drops back near zero and starts climbing again. The Pause button reads Pause.

5. With `my balls` selected in the Saved slots selector, click Load.
   Expected: the scene changes back to the saved cluster of 24 circles at the saved moment. The Readout shows 24 bodies, 0 particles and 0 constraints, and the tick reads exactly T and does not advance. The button reads Play, showing the saved paused state was restored. The Preset selector still shows Cloth drape rather than Ball rain.

6. Click Play.
   Expected: the button reads Pause, the loaded scene resumes moving, and the tick climbs from T.

7. Clear the Slot name field and click Save.
   Expected: an alert message reading `Enter a slot name.` appears in the Scenarios section. The slot `my balls` is still listed and selectable, and the running scene is unchanged.

8. Click Reset.
   Expected: the alert message clears. Because the Preset selector still shows Cloth drape, the scene is rebuilt as Cloth drape at near-zero tick with 0 bodies, 96 particles and 172 constraints. The slot `my balls` is still listed in Saved slots.