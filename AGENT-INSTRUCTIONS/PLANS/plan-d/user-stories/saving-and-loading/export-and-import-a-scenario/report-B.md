# Report B: saving-and-loading/export-and-import-a-scenario

## Steps and results
- Step: 1. Choose Ball Rain in the Preset menu and let it run briefly.
  Result: pass
  Actual: Preset showed Ball Rain, falling circles were visible, counters showed 40 bodies / 0 particles, and the tick counter climbed (e.g. 478 → 646).

- Step: 2. Press Export.
  Result: pass
  Actual: Message "Exported scenario." appeared and the running Ball Rain scene continued undisturbed (tick kept climbing, e.g. 646 → 1374 → 1650, still 40 bodies). No download surface was visible in the tester browser, so the download itself was not directly observable there.

- Step: 3. Upload imported-scenario.json with the Import control.
  Result: pass
  Actual: Message "Imported scenario." appeared after uploading the file to the Import file input.

- Step: 4. Look at the scene and the counters.
  Result: pass
  Actual: Only three large circles in a row remained, with no cloth and no rain of circles. Counters showed 3 bodies, 0 particles and tick 42; the scenario stats readout showed the same values ("bodies 3 particles 0 ticks 42").

- Step: 5. Check the Preset menu and watch for a few seconds.
  Result: pass
  Actual: Preset still showed Ball Rain, the button read Play, and repeated checks kept the tick at 42 — the imported paused state was restored and the selection was left alone.

- Step: 6. Press Play.
  Result: pass
  Actual: The three circles resumed moving from the imported state (fallen to the floor in a later screenshot) and the tick counter advanced past 42 (486, then 641); the button returned to Pause.

## What works well
- Export and import both show clear confirmation messages without disturbing the expected state transitions.
- Import faithfully restored the paused state (tick 42, Play button) while leaving the current Preset selection (Ball Rain) untouched, and Play resumed cleanly from that state.
