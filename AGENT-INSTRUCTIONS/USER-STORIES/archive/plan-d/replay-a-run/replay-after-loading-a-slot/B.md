# B: Replay after loading a slot

1. Open the playground at the address given for this run in a desktop browser window. In the Scenarios section, select Ball rain in the Preset selector and let it run until the tick is above 100. Type `ball run` in the Slot name field and click Save.
   Expected: `ball run` appears in the Saved slots selector and the Load button becomes enabled.

2. Select Cloth drape in the Preset selector and let it run until the tick is above 100. Then select `ball run` in the Saved slots selector and click Load.
   Expected: the scene becomes the saved Ball rain scene with 24 circles at the saved tick, and it keeps running. The Preset selector still shows Cloth drape. No alert message appears.

3. Click Replay.
   Expected: an alert message reading `Reset the scenario before replaying.` appears in the Scenarios section. The loaded Ball rain scene stays as it is and keeps running; it is not rebuilt.

4. Click Reset.
   Expected: the alert message clears. The scene is rebuilt as Cloth drape, the preset still shown in the Preset selector, at near-zero tick with 0 bodies, 96 particles and 172 constraints. The tick climbs.

5. Let the cloth run until the tick is above 100, then click Replay.
   Expected: no alert message appears. The scene returns to the starting flat cloth grid of Cloth drape with the tick near zero and continues running. The Preset selector still shows Cloth drape and the counts are still 0 bodies, 96 particles and 172 constraints.