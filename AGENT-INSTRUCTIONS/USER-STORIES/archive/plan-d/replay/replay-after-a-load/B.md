# Replay after a load

1. Type `replay after load` in the Scenario name field and press Save, then press Pause.
   - Expected: the status area reads `saved scenario "replay after load"`.

2. Press Load with the same name still in the Scenario name field.
   - Expected: the status area reads `loaded scenario "replay after load"`, the scene is shown paused, and the tick holds still; note the tick value.

3. Press Replay.
   - Expected: the status area reads `reset a preset before replay`; the scene, the tick and the counters are unchanged from step 2.

4. Press Reset, letting the selected preset rebuild, then press Replay.
   - Expected: the status area now reads `replayed scenario`, and the rebuilt scene continues from its starting tick without any error message.
