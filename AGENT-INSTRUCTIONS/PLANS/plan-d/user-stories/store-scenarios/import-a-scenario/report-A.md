# Report A: store-scenarios/import-a-scenario

## Steps and results
- Step: Opened the physics playground at http://127.0.0.1:8912/ and recorded the starting state.
  Result: pass
  Actual: The page loaded with the default "Opening" preset scene: `tick 482 bodies 3 particles 60 constraints 104`, a cloth grid on the left and three circles near the bottom edge. An `Import` file picker (Choose File) was visible in the top control row.
- Step: Imported `valid-scenario.json` through the Import file picker.
  Result: pass
  Actual: The file uploaded without error and the active scene was replaced by four equal-sized circles in a horizontal row along the bottom edge. The HUD read `bodies 4 particles 0 constraints 0`, and `tick` kept advancing between screenshots (605 then 931), confirming the imported playing state is running. The file picker returned to "No file chosen".
- Step: Imported `bad-scenario.json` through the Import file picker while the valid scene was active.
  Result: pass
  Actual: A visible rejection message appeared beside the file picker: `invalid scenario: version must be 1`. The active scene was not replaced — the HUD stayed at `bodies 4 particles 0 constraints 0` with the same four circles in a horizontal row, and `tick` continued advancing (1916). The file picker returned to "No file chosen".

## Improvements
- The imported valid scene is placed low on the canvas: the four circles sit at the very bottom edge and are partially clipped by the viewport. Centering the imported bodies vertically (or adding a small margin) would make the import result easier to inspect.
- After importing `valid-scenario.json`, the Preset dropdown still shows "Opening" even though the scene is no longer the Opening preset. Showing a neutral "Imported" label (or clearing the preset selection) would avoid the misleading hint.

## What works well
- Valid import replaced the scene cleanly and immediately showed four equal circles in a horizontal row with the playing state running.
- Invalid import was rejected with a clear, specific on-screen reason (`invalid scenario: version must be 1`) without disturbing the active scene.
- The Import file picker reset to "No file chosen" after each upload, so the same or another file could be imported again.
