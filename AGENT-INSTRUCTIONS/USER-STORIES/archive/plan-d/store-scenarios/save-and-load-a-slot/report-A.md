# Report A: store-scenarios/save-and-load-a-slot

## Steps and results
- Step: Opened http://127.0.0.1:8912/ in the desktop browser. The Scenarios section shows a Slot name field, a Save button, a disabled Saved slots selector and a disabled Load button; the page shows Pause and the Preset selector.
  Result: pass
  Actual: All controls named by the story are present; before any save the Saved slots selector and Load button are disabled.
- Step: Let the default Opening scenario run, paused it, typed "slot1" into Slot name and clicked Save.
  Result: pass
  Actual: At save time the counters were tick 1750, bodies 3, particles 60, constraints 104 and the button read Play (paused). After Save the Saved slots selector became enabled and showed "slot1", and the Load button became enabled.
- Step: Switched Preset to Cloth drape (counters became tick 0, bodies 0, particles 96, constraints 172) and unpaused, so the live state differed from the saved one.
  Result: pass
  Actual: The live scene and counters changed as expected and the page was running (button read Pause).
- Step: Clicked Load with "slot1" selected.
  Result: pass
  Actual: The scene snapped back to the saved Opening arrangement, counters read tick 1750, bodies 3, particles 60, constraints 104, and the page became paused (button read Play).
- Step: Reloaded the page, then selected "slot1" in Saved slots and clicked Load.
  Result: pass
  Actual: The saved slot survived the reload, and loading restored the same scene, counters (tick 1750, bodies 3, particles 60, constraints 104) and paused state.
- Step: Clicked Save with an empty Slot name.
  Result: pass
  Actual: Nothing new was added; the Saved slots selector still held only "slot1".

## Bugs
### Preset selector stale after loading a slot
- Steps: Pause Opening, save it as "slot1", switch the Preset selector to Cloth drape, then select "slot1" and click Load.
- Expected: The restored scenario should be reflected consistently; the Preset selector should match the loaded Opening scenario (or otherwise not claim a different one).
- Actual: The world, counters and paused state are restored to Opening, but the Preset selector still reads "Cloth drape".

## What works well
- Slots persist across a page reload.
- Loading restores the scene, all counters (tick, bodies, particles, constraints) and the paused state, including pausing a running page.
- Empty-slot-name save is safely ignored and the selector/Load button enable only once a slot exists.
