# Report A: replay-a-run/replay-after-loading-a-slot

## Steps and results
- Step: Open the playground and inspect the Scenarios section at the start.
  Result: pass
  Actual: The page showed the Opening preset (tick 631), Preset selector, Reset, Replay, Slot name, Save, Saved slots, Load, Export and Import. Saved slots was empty, so Load was disabled.
- Step: Save an Opening scenario at tick 0 as `slotA`; later select Cloth drape and run to tick 2632, pause, and save it as `slotB`. Select Cloth drape, load `slotA`, then select Rope drop, load `slotB`, and load `slotB` once more with Opening selected.
  Result: pass
  Actual: Save added each named slot and enabled Load. Loading `slotA` restored tick 0 with 3 bodies, 60 particles and 104 constraints while the Preset selector stayed on Cloth drape. Loading `slotB` restored tick 2632 with 0 bodies, 96 particles and 172 constraints while the Preset selector stayed on Rope drop (and later Opening). Load always restored the saved world and tick rather than the selector's preset.
- Step: With `slotA` loaded and Cloth drape still selected in the Preset selector, click Replay.
  Result: pass
  Actual: The saved Opening world remained unchanged at tick 0 and paused, and the message "Reset the scenario before replaying." appeared to the right of Import. Replay did not start.
- Step: With `slotB` loaded at tick 2632 and Rope drop still selected, click Replay, then click Reset.
  Result: pass
  Actual: Replay again did nothing except show "Reset the scenario before replaying."; tick and world stayed unchanged. Reset then rebuilt Rope drop (the preset still selected in the Preset selector), not the loaded Cloth scenario: tick 0, 0 bodies, 18 particles, 17 constraints. The message cleared.
- Step: Click Replay immediately after that Reset.
  Result: pass
  Actual: No refusal message appeared. The Rope drop world stayed at tick 0 and paused when Replay was pressed from a paused state. After Reset while running, pressing Replay reset the Opening world's tick back to 0 and it continued running, showing Replay was accepted and executed again.
- Step: While running a loaded `slotB` (Opening selector selected), click Replay, then click Reset while it is still running.
  Result: pass
  Actual: Replay showed the same guard message and left the simulation running at its current tick. Reset rebuilt the Opening preset at tick 0, cleared the message, and kept the simulation running.
- Step: Check whether live recorded input playback could be exercised.
  Result: pass (not exercised)
  Actual: The available browser actions only produced instantaneous clicks, not a held drag, so actual motion replay of recorded grab events could not be produced. Replay was verified by the guard clearing after Reset and by Replay resetting the tick and world to 0.

## Improvements
- The "Reset the scenario before replaying." guard is easy to miss: it is plain inline text in the top row while the Replay button stays enabled. Disabling Replay after Load until Reset, or styling the message as a visible notice, would make the required next step clearer.
- The guard message can remain visible while the loaded scenario is running (observed after clicking Play, then Replay). Clear the stale message as soon as the simulation is started or another action makes it obsolete.

## What works well
- Load restored the exact saved tick, body/particle/constraint counts and world visual, while leaving the Preset selector on the user's current choice.
- Replay after Load reliably refused to act, reported the required Reset, and did not disturb the loaded scenario.
- Reset rebuilt the preset still shown in the Preset selector rather than the loaded slot, clearing the guard and making Replay usable again.
- Replay after Reset restarted the world at tick 0 without any guard message, both from paused and running states.
