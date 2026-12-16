# Report A: replay/replay-after-a-load

## Steps and results
- Step: Opened the playground (Opening preset running), paused, typed `ReplayAfterLoadTest` in the Scenario name field and clicked Save.
  Result: pass
  Actual: Notice read `saved scenario "ReplayAfterLoadTest"`; counters showed tick 608, bodies 3, particles 60, constraints 104.
- Step: With the same name still in the field, clicked Load.
  Result: pass
  Actual: Notice read `loaded scenario "ReplayAfterLoadTest"`; counters unchanged (tick 608, bodies 3, particles 60, constraints 104).
- Step: Immediately after the Load, clicked Replay (goal check, part 1).
  Result: pass
  Actual: Replay did not rebuild the scene. Notice read `reset a preset before replay` and the counters stayed at tick 608, bodies 3, particles 60, constraints 104.
- Step: Clicked Reset, pressed Play briefly, then Pause again (advancing to tick 606 with bodies 3, particles 60, constraints 104), then clicked Replay (goal check, part 2).
  Result: pass
  Actual: After Reset the tick returned to 0. After Play/Pause tick was 606. Clicking Replay then changed the notice to `replayed scenario` (no longer refusing), with counters tick 606, bodies 3, particles 60, constraints 104 — consistent with rebuilding the reset preset and fast-forwarding the recorded run from its start.
- Step: Clicked Export (`exported scenario` notice), then tried to bring the scene back through the Import file input to check the same Replay refusal after Import.
  Result: fail — not exercisable in this run
  Actual: No context/uploadable file is named in the story prompt, and the upload tool refused `ReplayAfterLoadTest.json` with `"ReplayAfterLoadTest.json" is not one of the story's context files, and the story has none`. The exported download is not available to the tester as an uploadable story file, so the Import half of the goal could not be verified here. Recorded as a run-configuration gap, not observed product behavior.

## Improvements
- The notice `reset a preset before replay` remained displayed after Reset set the tick back to 0, until Replay replaced it with `replayed scenario`. Clearing or updating the stale refusal notice on Reset would avoid implying Replay is still blocked.
- Provide an exportable/importable scenario fixture as a story context file for the Import variant, since a browser download cannot be fed back into the Import file input by the tester.

## What works well
- Save and Load round-trip under a typed Scenario name, with clear `saved scenario` / `loaded scenario` notices.
- Replay immediately after a Load refuses to rebuild, says `reset a preset before replay`, and leaves the loaded scene's counters untouched.
- After a Reset, Replay works again (`replayed scenario`) instead of continuing to refuse.
