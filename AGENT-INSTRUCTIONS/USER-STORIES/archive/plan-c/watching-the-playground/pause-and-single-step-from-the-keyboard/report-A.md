# Report A: watching-the-playground/pause-and-single-step-from-the-keyboard

## Steps and results
- Step: Open the playground at http://127.0.0.1:8911/ and observe the running scene and header
  Result: pass
  Actual: Header showed a live `tick` counter (tick 400 in the first screenshot) with bodies/particles/constraints counts, and a **Pause** button. The tick advanced while running.

- Step: Explore keyboard controls; try Space to pause
  Result: fail
  Actual: Pressing Space did not pause; the button stayed **Pause** and the simulation kept running. (Exploratory only — the story does not name a specific key; the working key was found next.)

- Step: Press `p` to pause from the keyboard
  Result: pass
  Actual: The button changed from **Pause** to **Play** and the tick froze at 1018 across two successive screenshots.

- Step: While paused, try `.`, `n`, and ArrowRight as possible single-step keys
  Result: pass
  Actual: None of these changed the tick (stayed at 1018, button stayed **Play**). ArrowRight also did not visibly pan in a way that affected the tick check.

- Step: While paused, press `s` to single-step
  Result: pass
  Actual: Tick advanced by exactly one, 1018 → 1019, and stayed at 1019 on a following screenshot with the button still **Play** (still paused, no auto-advance).

- Step: Press `s` a second time while paused
  Result: pass
  Actual: Tick advanced by exactly one again, 1019 → 1020, remaining paused.

- Step: Press `p` again to resume from the keyboard
  Result: pass
  Actual: The button changed back from **Play** to **Pause** and the tick resumed advancing (1020 → 1542 by the next screenshot).

## Improvements
- The keyboard shortcuts (`p` to pause/resume, `s` to single-step while paused) are not shown anywhere visible on the page, so they are not discoverable without guessing or outside documentation. Surfacing them (e.g. in a help/shortcuts hint or button tooltips/title attributes) would make this story's workflow findable.
- Space, the most conventional pause key, does not pause. Adding Space as a pause/resume alias (with care for focused buttons) would match user expectation.

## What works well
- `p` toggles pause/resume from the keyboard and the Pause/Play button label stays in sync with the state (Pause while running, Play while paused).
- While paused the tick counter is genuinely frozen, not merely hidden.
- `s` while paused advances the simulation by exactly one tick per press, repeatedly, without resuming auto-run.
- Resuming with `p` restores normal running from the stepped state with no jump or reset.
