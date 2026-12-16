# Report A: saving-and-loading/save-and-load-a-slot

## Steps and results
- Step: Opened the playground (Opening preset, running; counters rising, e.g. tick 568 then 820, bodies 3, particles 60, constraints 104) and clicked Pause to freeze a recognisable scene.
  Result: pass
  Actual: Button changed Pause → Play; counters stopped at tick 1066, bodies 3, particles 60, constraints 104.
- Step: Typed `MySlot1` in the Slot name box and clicked Save.
  Result: pass
  Actual: Message area showed "Saved scenario as MySlot1.", the Saved slot menu gained/selected `MySlot1`, and the Slot name box cleared. Counters and Play (paused) state were unchanged.
- Step: Changed the scene: clicked Reset (tick 0), clicked Play, and changed the Preset selection (screenshot later showed Stack Corner selected).
  Result: pass
  Actual: Scene was running again (Pause button shown) with different counters: tick 1932, bodies 3, particles 126, constraints 229.
- Step: With `MySlot1` selected in the Saved slot menu, clicked Load.
  Result: pass
  Actual: Message area showed "Loaded scenario MySlot1."; counters returned exactly to tick 1066, bodies 3, particles 60, constraints 104; button showed Play, i.e. the saved paused state was restored rather than the running state at load time.
- Step: Clicked Reset, then clicked Load for `MySlot1` again.
  Result: pass
  Actual: Second load also restored tick 1066, bodies 3, particles 60 and the paused (Play) state, with the same "Loaded scenario MySlot1." message.

## Bugs
### Preset menu does not follow the loaded slot
- Steps: Save the paused Opening scene as `MySlot1`; change preset to Stack Corner and let it run; Load `MySlot1`; then click Reset.
- Expected: After loading, the Preset menu reflects the loaded scene (Opening), so Reset rebuilds that scene — or at least does not silently switch to a different preset.
- Actual: After Load, the canvas/counters were the saved Opening scene (tick 1066, particles 60) but the Preset menu still showed "Stack Corner". Clicking Reset then rebuilt Stack Corner (tick 0, bodies 16, particles 0, constraints 0), discarding the loaded scene's preset identity.

## What works well
- Save confirms in the panel message area ("Saved scenario as MySlot1.") and the new slot appears selected in the Saved slot menu.
- Load restores the scene exactly, including tick/counters and the paused state (Play button, tick frozen at 1066), even when loading from a different, running scene.
- Loading the same slot twice works; it is not consumed by the first load.
