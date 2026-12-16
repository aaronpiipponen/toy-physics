# Report B: saving-and-loading/save-and-load-a-slot

## Steps and results
- Step: 1. Choose Ball Rain in the Preset menu and let it run for a few seconds.
  Result: pass
  Actual: Preset showed Ball Rain; circles were visible at the bottom after falling, counter read "bodies 40 particles 0 ticks 486" and on a subsequent screenshot "ticks 658", so the tick counter was climbing.

- Step: 2. Press Pause.
  Result: pass
  Actual: Button changed to Play. Counter held at "bodies 40 particles 0 ticks 898" across two screenshots. Noted tick 898 and body count 40.

- Step: 3. Type `ball-rain-check` in the Slot name box and press Save.
  Result: pass
  Actual: Message "Saved scenario as ball-rain-check." appeared. The Saved slot menu showed `ball-rain-check` selected. Scene unchanged at ticks 898, bodies 40.

- Step: 4. Choose Rope Drop in the Preset menu and press Play if the button reads Play.
  Result: pass
  Actual: Preset menu showed Rope Drop. Button read Play (paused at ticks 0), so Play was pressed; button changed to Pause. Scene animated to "bodies 1 particles 24 ticks 620".

- Step: 5. Choose `ball-rain-check` in the Saved slot menu and press Load.
  Result: pass
  Actual: Message "Loaded scenario ball-rain-check." appeared. Ball-rain scene returned with "bodies 40 particles 0 ticks 898", matching step 2. Preset menu still showed Rope Drop.

- Step: 6. Watch the scene for a few seconds without touching anything.
  Result: pass
  Actual: Scene stayed still, counter remained at ticks 898, and the button still read Play — the paused state travelled with the saved slot.

- Step: 7. Press Play.
  Result: pass
  Actual: Button changed to Pause and the counter resumed climbing from the saved value, reaching "bodies 40 particles 0 ticks 1452", rather than starting over.

## What works well
- Save and load round-trip preserved tick value (898), body count (40), and paused state.
- Loading did not change the selected preset (Rope Drop remained selected).
- Confirmation messages were shown for both saving and loading.
