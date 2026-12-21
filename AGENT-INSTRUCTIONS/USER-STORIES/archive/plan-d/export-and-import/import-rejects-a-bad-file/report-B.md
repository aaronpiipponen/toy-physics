# Report B: export-and-import/import-rejects-a-bad-file

## Steps and results
- Step: Opened the playground page at http://127.0.0.1:8911/, chose **Cloth drape** in the Preset select, let the scene run past tick 20, and selected **Pause**.
  Result: pass
  Actual: Scene ran to tick 942 and paused; button showed **Play**. Recorded T = 942, readout `bodies 0 particles 80 constraints 142`, Preset showed **Cloth drape**, and the cloth was the 10-wide pinned-top rectangular grid hanging straight down.
- Step: Selected **Import** and chose `not-json.json`.
  Result: pass
  Actual: Error line showed `import file is not valid JSON`. Tick stayed at 942, readout stayed `bodies 0 particles 80 constraints 142`, cloth shape was unchanged, button still showed **Play**, Preset still showed **Cloth drape**.
- Step: Selected **Import** and chose `bad-shape.json`.
  Result: pass
  Actual: Error line showed `bad scenario shape: particles must be an array`. Tick stayed at 942, readout stayed `bodies 0 particles 80 constraints 142`, cloth shape was unchanged, button still showed **Play**, Preset still showed **Cloth drape**.
- Step: Selected **Import** and chose `wrong-version.json`.
  Result: pass
  Actual: Error line showed `unsupported scenario version: 2`. Tick stayed at 942, readout stayed `bodies 0 particles 80 constraints 142`, cloth shape was unchanged, button still showed **Play**, Preset still showed **Cloth drape**.
- Step: Selected **Play** (running tick 1588), let the tick climb, then without pausing selected **Import** and chose `wrong-version.json` again.
  Result: pass
  Actual: Error line showed `unsupported scenario version: 2`. Button still showed **Pause**, the scene was not replaced (Cloth drape, `bodies 0 particles 80 constraints 142`) and the tick kept climbing, observed at 3386 and then 3699; Preset still showed **Cloth drape**.

## What works well
- Each invalid upload produced the exact expected error message and left the paused scene, tick, readout, cloth shape, **Play** button and **Cloth drape** preset untouched.
- Importing while running showed the error without pausing the scene or replacing it; the tick continued to climb and the **Pause** button stayed visible.
