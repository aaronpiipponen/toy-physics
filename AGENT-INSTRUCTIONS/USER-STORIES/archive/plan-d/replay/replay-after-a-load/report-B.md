# Report B: replay/replay-after-a-load

## Steps and results
- Step 1: Typed `replay after load` in the Scenario name field, pressed Save, then pressed Pause.
  Result: pass
  Actual: Status area read `saved scenario "replay after load"`. Counters shown were tick 1365, bodies 3, particles 60, constraints 104 while running; after Pause the top button switched to `Play`.
- Step 2: Pressed Load with `replay after load` still in the Scenario name field.
  Result: fail
  Actual: Status area read `loaded scenario "replay after load"`, but the scene was not shown paused: the top button switched back from `Play` to `Pause` and the tick kept advancing (1456, then 1673, then 2001 in a screenshot), with counters bodies 3, particles 60, constraints 104.
- Step 3: Pressed Replay.
  Result: fail
  Actual: Status area read `reset a preset before replay` and counters stayed bodies 3, particles 60, constraints 104, with no scene rebuild, but the tick did not hold still (2651 shortly after) because the loaded scene was already running from Step 2, contrary to the expected unchanged tick from Step 2.
- Step 4: Pressed Reset, letting the selected preset (Opening) rebuild, then pressed Replay.
  Result: pass
  Actual: After Reset the preset scene rebuilt and tick restarted (543, then 675 in a screenshot, bodies 3, particles 60, constraints 104). Pressing Replay then read `replayed scenario`, with no error message, and the scene/tick continued advancing (1492 shortly after).

## Bugs
### Load does not leave the loaded scene paused
- Steps: Save `replay after load`, press Pause (button becomes `Play`), press Load with the same name.
- Expected: Status reads `loaded scenario "replay after load"`, the scene is shown paused, and the tick holds still.
- Actual: Status reads `loaded scenario "replay after load"`, but the button switches to `Pause` (running) and the tick keeps advancing (1456 → 1673 → 2001). This also makes Step 3's unchanged-tick expectation impossible, although Replay's refusal message and counters are correct.

## What works well
- Save and Load status messages match exactly, including the quoted scenario name.
- Replay after a load is correctly refused with `reset a preset before replay` and does not rebuild the scene or change counters.
- After Reset rebuilds the preset, Replay succeeds with `replayed scenario` and no error message.
