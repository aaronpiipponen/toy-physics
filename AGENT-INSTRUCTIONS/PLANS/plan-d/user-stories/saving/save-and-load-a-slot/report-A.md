# Report A: saving/save-and-load-a-slot

## Steps and results
- Step: Open http://127.0.0.1:8911/ and note the starting readout (tick 656, bodies 3, particles 60, constraints 104, Preset "Opening", playing) and the Scenarios controls: Slot name field, Save, Slot list, Load, and the panel message line.
  Result: pass
  Actual: The page showed the readout, Preset list, Slot name field, Save, Slot list, Load and the other buttons; the Slot list was empty.
- Step: Pick "Rope drop" from the Preset list, let it run, pause at tick 1113, type "rope-paused" in Slot name and click Save.
  Result: pass
  Actual: Picking the preset rebuilt the scene (tick 0, bodies 0, particles 15, constraints 14). After pausing at tick 1113 the readout stayed fixed, Save added "rope-paused" to the Slot list and selected it, tick stayed 1113, and the pause button still showed "Play".
- Step: Pick "Ball rain" from the Preset list, press Play, let it run to about tick 1258, type "ball-playing" and click Save while playing.
  Result: pass
  Actual: Scene rebuilt as Ball rain (tick 0, bodies 24, particles 0, constraints 0) and kept the paused state until Play was pressed. Save added "ball-playing" to the Slot list (it now offered "ball-playing rope-paused"), and the simulation kept playing.
- Step: With Ball rain playing at tick 4736, select "rope-paused" in the Slot list and click Load.
  Result: pass
  Actual: Load restored the rope scene (bodies 0, particles 15, constraints 14), tick 1113 (the saved tick), paused state (button showed "Play", tick stayed at 1113), and the saved rope position. Preset still showed "Ball rain", unchanged by the load.
- Step: Click Reset after that load while Preset showed "Ball rain".
  Result: pass
  Actual: Reset rebuilt the Ball rain scene (tick 0, bodies 24, particles 0, constraints 0), the preset shown in the Preset list, and kept the paused state.
- Step: Select "ball-playing" in the Slot list while paused at tick 0 (Ball rain) and click Load.
  Result: pass
  Actual: Load restored the playing state (button showed "Pause" and the tick advanced), with the saved Ball rain scene (bodies 24) and a tick consistent with resuming from the saved tick (~1258) rather than from 0. Preset still showed "Ball rain".
- Step: Reload the page, then check the Slot list and load "rope-paused".
  Result: pass
  Actual: After reload the Slot list still offered "ball-playing rope-paused". Loading "rope-paused" restored the rope scene at tick 1113, paused, with Preset still at its default "Opening".
- Step: After that load, click Reset while Preset showed "Opening".
  Result: pass
  Actual: Reset rebuilt the Opening preset scene (tick 0, bodies 3, particles 60, constraints 104).
- Step: Click Save with an empty Slot name.
  Result: pass
  Actual: No slot was added; the panel message line appeared (controls shifted down) reading "slot name is required".
- Step: Save again with an existing name "rope-paused".
  Result: pass
  Actual: Saved without error; Slot list still held the same names (overwritten in place). No confirmation message was shown.
- Step: Save under "  spaced name  " (with surrounding spaces) and a whitespace-only name.
  Result: pass
  Actual: The saved slot was named "spaced name" (whitespace trimmed) and appeared in the Slot list; the whitespace-only name was treated as empty and showed "slot name is required".

## Improvements
- Save gives no confirmation message on success, so it is hard to tell whether an overwrite of an existing slot name happened silently. A brief "saved" message would help.
- The Slot name field keeps the previous text after a Load, so it does not reflect the loaded slot name (the Slot dropdown does). Showing the loaded name in the field would be clearer.

## What works well
- Saving under custom names and listing slots alphabetically worked, and slots persisted across a page reload.
- Loading restored the scene (particles, bodies, constraints), exact tick, readout counts and both paused and playing states.
- Loading left the Preset selection untouched, and Reset rebuilt the preset shown in the Preset list.
- Empty and whitespace-only names were rejected with a clear "slot name is required" message and added no slot.
