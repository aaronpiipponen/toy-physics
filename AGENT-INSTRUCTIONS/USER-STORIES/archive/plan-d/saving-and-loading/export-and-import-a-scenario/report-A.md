# Report A: saving-and-loading/export-and-import-a-scenario

## Steps and results
- Step: Opened http://127.0.0.1:8912/ and read the initial state (Preset = Opening, tick 443, bodies 3, particles 60, constraints 104, Pause button shown, simulation running)
  Result: pass
  Actual: Matches the described opening scene; cloth grid plus floor balls visible.
- Step: Clicked Export
  Result: pass
  Actual: Message area showed "Exported scenario." Counters were unchanged (bodies 3, particles 60, constraints 104), the Pause button remained, and ticks continued advancing (443 → 1443 → 1447 across checks), so the scene was not disturbed, reset or paused by exporting.
- Step: Uploaded `imported-scenario.json` to the Import file input
  Result: pass
  Actual: Message area showed "Imported scenario." Counters became tick 42, bodies 3, particles 0, constraints 0. The canvas showed three large circles in a row with no cloth. The Preset menu still showed Opening, unchanged. The button previously labelled Pause now read Play, and a repeat read still showed tick 42, confirming the imported paused state was preserved.

## What works well
- Export reports success in the message area without disturbing the running scene.
- Import fully replaces the scene (bodies, particles/constraints, tick count, and paused state) while leaving the selected Preset alone.
