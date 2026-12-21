# Report A: replay/replay-after-load-asks-for-a-reset

## Steps and results
- Step: Opened http://127.0.0.1:8911/ (Opening preset running), clicked Pause at tick 1885 (bodies 3, particles 60, constraints 104), typed "paused-test" into Slot name and clicked Save.
  Result: pass
  Actual: Slot "paused-test" was created and selected in the Slot dropdown; the scene stayed paused at tick 1885.
- Step: Changed Preset to "Cloth drape" (it rebuilt at tick 0, paused), clicked Play, let it run, then clicked Pause, so the active scene was clearly different from the saved one.
  Result: pass
  Actual: Cloth drape built at tick 0 with bodies 0, particles 80, constraints 142, then ran and paused at a higher tick.
- Step: With "paused-test" selected, clicked Load.
  Result: pass
  Actual: The saved scene came back paused at tick 1885, bodies 3, particles 60, constraints 104, same pinned cloth and same 3 bodies; the Preset list still showed "Cloth drape".
- Step: Clicked Replay on the loaded scenario (repeated twice, after loading the slot again).
  Result: pass
  Actual: The panel showed the message "Reset is needed before replay" to the right of the Replay button. The scene stayed unchanged: tick stayed 1885, paused state, bodies 3, particles 60, constraints 104, and the same drawing as before Replay.
- Step: Clicked Reset.
  Result: pass
  Actual: The preset shown in the Preset list ("Cloth drape") was rebuilt: tick 0, bodies 0, particles 80, constraints 142, paused. The stale "Reset is needed before replay" message was still displayed.
- Step: Clicked Replay after Reset.
  Result: pass
  Actual: No error message appeared (the stale message cleared); preset stayed "Cloth drape" at tick 0 with 0 bodies, 80 particles, 142 constraints. After playing to tick 3058 paused, Replay also produced no error and left tick 3058, paused, same counts, consistent with rebuilding the deterministic run from the seed (no input events were recorded).
- Note: the Import path was not exercised because the run supplied no import file; the Load path covered the saved-slot goal.

## Improvements
- Clear the "Reset is needed before replay" message when Reset is clicked; it stayed on screen after Reset until Replay was pressed.
- After Load, the Preset list keeps showing the previously selected preset ("Cloth drape") although the active scenario is the loaded save. The story relies on that ("Reset rebuilds the preset shown in the Preset list"), but the select could indicate that the loaded scenario has no preset base, so the user understands why Reset will rebuild a different scenario.
- Replay on a paused rerun with no recorded input gives no visible confirmation (tick stays the same); a brief status message or a visible restart would make "Replay works again" directly observable.

## What works well
- Save and Load round-tripped the paused scene exactly: tick 1885, pause state, 3 bodies, 60 particles, 104 constraints.
- Replay on a loaded scenario showed "Reset is needed before replay" and left the active scenario unchanged.
- Reset rebuilt the preset that the Preset list showed (Cloth drape: 0 bodies, 80 particles, 142 constraints), and Replay then ran without the error message.
