# Report B: store-scenarios/save-and-load-a-slot

## Steps and results
- Step 1: Opened http://127.0.0.1:8912/ and selected Ball rain in the Preset selector, then let it run.
  Result: pass
  Actual: The Preset changed to Ball rain and the scene resized to 24 white circles resting at the bottom. The Readout showed `bodies 24 particles 0 constraints 0` at tick 511. The Saved slots selector was empty and disabled and the Load button was disabled.
- Step 2: Clicked Pause.
  Result: pass
  Actual: The button changed to Play and the tick stopped climbing at T = 1383 (`tick 1383 bodies 24 particles 0 constraints 0`). Two screenshots taken apart showed the same tick 1383 and the same circle arrangement.
- Step 3: Typed ` my balls ` into the Slot name field and clicked Save.
  Result: pass
  Actual: No alert appeared. Saved slots became enabled and listed `my balls` (trimmed) already selected; Load became enabled. The scene stayed on the 24 circles at tick 1383 with the button still reading Play.
- Step 4: Selected Cloth drape in the Preset selector, then clicked Play and let the cloth run.
  Result: pass
  Actual: The scene switched to the cloth grid, the Readout reset to `tick 0 bodies 0 particles 96 constraints 172`, the button changed to Pause, and the tick climbed (552 at the next screenshot).
- Step 5: With `my balls` selected in Saved slots, clicked Load.
  Result: pass
  Actual: The scene returned to the saved 24-circle arrangement with Readout `tick 1383 bodies 24 particles 0 constraints 0`, matching T exactly. Two screenshots apart both showed tick 1383 (did not advance) and the button reading Play. The Preset selector still showed Cloth drape.
- Step 6: Clicked Play.
  Result: pass
  Actual: The button changed to Pause and the tick climbed from 1383 to 1900 then 2214 across screenshots, with the loaded bodies present.
- Step 7: Cleared the Slot name field and clicked Save.
  Result: pass
  Actual: The message `Enter a slot name.` appeared in the Scenarios row (next to Import). Saved slots still listed and selected `my balls` (enabled/selectable), and the running scene continued (tick 4892, still Pause).
- Step 8: Clicked Reset.
  Result: pass
  Actual: The `Enter a slot name.` message cleared. The Preset still showed Cloth drape, the scene was rebuilt as the cloth grid with Readout `bodies 0 particles 96 constraints 172` at a near-zero tick (707 at the next screenshot while running), and `my balls` remained listed in Saved slots.

## Improvements
- In the Ball rain preset the circles come to rest against the very bottom edge of the viewport and are partially clipped by the bottom of the canvas; a small floor margin would keep all 24 circles fully visible.
- The Readout and the `Enter a slot name.` message are not exposed as page text (the text tool returned "(the page body has no text)" while both were visible on screen), so screen readers and text-based checks cannot see them.

## What works well
- Saving trims the surrounding spaces from the slot name, keeps the paused scene and tick untouched, enables Load, and selects the new slot.
- Loading restores the exact paused moment (tick T, 24 bodies), the paused state (button Play), and leaves the Preset selector showing the previously chosen Cloth drape.
- An empty slot name shows the exact message `Enter a slot name.` without disturbing the running scene or the saved slot list, and Reset clears the message and rebuilds the currently selected preset.
