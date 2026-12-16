# Report A: saving/save-and-load-a-scenario-slot

## Steps and results
- Step: Opened the playground (Preset "Opening", tick advancing, Pause button shown). Paused it (button became "Play"), clicked Reset to/tick 0, bodies 3, particles 60, constraints 104.
  Result: pass
  Actual: HUD read tick 0 with Play shown, so the scene was paused at a known state.
- Step: Typed `tester-slot-A1` into the Scenario name field and clicked Save.
  Result: pass
  Actual: Status area read `saved scenario "tester-slot-A1"`.
- Step: Clicked Play and let the scene run (HUD tick reached 546, Pause button shown), then clicked Load with `tester-slot-A1` still in the field.
  Result: pass
  Actual: Status read `loaded scenario "tester-slot-A1"`; HUD returned to tick 0, bodies 3, particles 60, constraints 104, and the button was "Play" again — the paused state and scene were restored exactly as saved, not the running scene.
- Step: Pressed Play to run again, replaced the name with `tester-slot-A2` (scene playing, tick 2170 at last read before Save), and clicked Save while playing. Status read `saved scenario "tester-slot-A2"`. Then paused, clicked Reset (tick 0, Play shown), and clicked Load for `tester-slot-A2`.
  Result: pass
  Actual: Status read `loaded scenario "tester-slot-A2"`; the button was "Pause" and the tick resumed from the saved playing state (tick 3127 on first read after load, advancing) rather than tick 0 — the playing state was restored.
- Step: Paused, entered `no-such-slot-A`, and clicked Load.
  Result: pass
  Actual: Status read `no saved scenario named "no-such-slot-A"` and the scene was unchanged (tick 3437, still paused).

## What works well
- Save and Load both report what they did in the small status area next to the controls (`saved scenario "..."`, `loaded scenario "..."`, and a clear message for a missing name).
- Loading restores the saved paused/playing state: a scene saved paused comes back paused at the saved tick, and a scene saved while playing comes back playing.
- Loading a nonexistent name fails gracefully without disturbing the current scene.
