# Report A: export-and-import/export-and-import-a-scenario

## Steps and results
- Step: Open http://127.0.0.1:8911/ and locate the Scenarios group controls.
  Result: pass
  Actual: The Scenarios group shows Save, Slot select, Load, **Export**, Import and Replay. Export and Import are present beside the slot controls.

- Step: Click **Export** on the active Opening preset.
  Result: pass (partially verifiable)
  Actual: The click landed on the Export button and caused no error or page change. The test tools expose no download listing or file reader, so the downloaded file name (`scenario.json`) and its JSON contents could not be inspected. The button itself works; the file artifact needs manual/tool-side verification.

- Step: Pause the running scene, then choose `saved-scene-paused.json` through the **Import** control.
  Result: pass
  Actual: The Import control accepted the file. The scene changed to 1 body, 6 particles, 7 constraints at **tick 40**, and the Pause/Play button read "Play" (paused). A later screenshot still showed tick 40 with the same scene, confirming the paused state and tick were restored. The Preset select remained "Opening".

- Step: Import `saved-scene-playing.json` through **Import**.
  Result: pass
  Actual: The Pause/Play button read "Pause" (playing), the scene was the imported cloth plus circle (1 body, 6 particles, 7 constraints), and the tick counter advanced from the imported tick 60 onward (observed at tick 674 after the upload/screenshot latency). The ball moved and fell, confirming the playing state was restored.

- Step: Select Preset "Rope drop" (so the selection differs from "Opening"), then import `saved-scene-paused.json`, then click **Reset**.
  Result: pass
  Actual: After import the Preset select still showed "Rope drop" while the scene was the imported paused tick-40 cloth/circle. Clicking Reset rebuilt the "Rope drop" preset (0 bodies, 15 particles, 14 constraints, tick 0) rather than the imported scene, matching the promise that importing does not change the Preset selection.

## Improvements
- **Export** produces no on-page confirmation (no toast or status message), so a person cannot tell whether the download started or what file name was used.
- Because the download artifact cannot be read back through the browser tool, consider a visible export/open confirmation or an in-page preview so a tester can verify the exported JSON content without external download access.

## What works well
- Import cleanly restores the imported scene's counters, particles, cloth/circle layout, tick and paused/playing state.
- Importing while a different preset is selected leaves the Preset selection unchanged, and Reset then rebuilds that selected preset as described.
- Both context files imported correctly on the first attempt through the Import control.
- Export and Import sit clearly in the Scenarios group alongside the slot controls, as the story describes.
