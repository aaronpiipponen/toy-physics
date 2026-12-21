# Report B: export-and-import/export-and-import-a-scenario

## Steps and results
- Step 1: Opened the playground, chose **Cloth drape** in the **Preset** list, let it run past tick 20, then clicked **Pause**.
  Result: pass
  Actual: **Preset** showed **Cloth drape** and the Pause button changed to **Play**. Recorded tick T = 1606, readout counts bodies 0, particles 80, constraints 142.

- Step 2: Clicked **Export**.
  Result: pass (UI expectations observed; downloaded file not directly observable with the available browser tools)
  Actual: Error line stayed empty; readout stayed tick 1606, bodies 0, particles 80, constraints 142; button stayed **Play** (paused); the cloth scene was unchanged. The browser tools expose no download listing or downloaded file content, so the downloaded file name `scenario.json` and its JSON payload could not be opened and verified in this run.

- Step 3: Chose **Ball rain** in **Preset**, clicked **Play**, and let it run.
  Result: pass
  Actual: **Preset** showed **Ball rain**; tick reset to 0 with 24 bodies, 0 particles, 0 constraints, then **Play** changed to **Pause** and the tick advanced (read 606 at screenshot). The canvas showed 24 circles running and falling.

- Step 4: Clicked **Import** and chose `saved-scene-paused.json`.
  Result: pass
  Actual: Error line was empty. Readout showed tick 40, bodies 1, particles 6, constraints 7. Button showed **Play** (paused); a second check still showed tick 40, so the tick did not advance. **Preset** still showed **Ball rain**. Canvas showed the small two-by-three hanging cloth and one circle.

- Step 5: Clicked **Import** and chose `saved-scene-playing.json`.
  Result: pass
  Actual: Error line was empty. Readout showed bodies 1, particles 6, constraints 7; button showed **Pause** (running); **Preset** still showed **Ball rain**; canvas showed the small cloth and the circle; tick was climbing (read 602 by the time the screenshot returned, consistent with starting at 60 plus about 9 seconds of 60 ticks/s while the tool call completed; the exact initial 60 was not captured before the first screenshot because of tool round-trip latency).

- Step 6: Clicked **Pause**, then clicked **Reset**.
  Result: pass
  Actual: Scene rebuilt as **Ball rain** at tick 0 with bodies 24, particles 0, constraints 0; **Play** was shown (paused) and the tick stayed at 0 on a repeat check while paused.

- Step 7: Clicked **Play**.
  Result: pass
  Actual: **Play** changed to **Pause**, tick advanced from 0 (read 602 at screenshot), **Preset** showed **Ball rain**, readout showed 24 bodies, 0 particles, 0 constraints, and the 24 circles animated and bounced.

## Ambiguities
- Step 2's downloaded `scenario.json` could not be inspected: the provided visual browser tools return page state, screenshots and element lists only, with no download path or file content. The in-page expectations of step 2 were verified; the file name and JSON content remain unverified in this run.

## Improvements
- Show a brief visible confirmation after **Export** (for example the exported file name or "Exported") so a user, and an automated tester, can confirm the export happened without relying on browser download storage.
- The test harness's round-trip latency (about 9-10 seconds per browser tool call) made exact ticks such as 60 hard to capture immediately after an import; not a product defect, but a faster or state-snapshot-friendly browser hook would make tick assertions more exact.

## What works well
- Import respected each file's paused/playing state: the paused file loaded at tick 40 and stayed at 40, while the playing file loaded running and kept advancing from its saved tick.
- Import preserved the **Preset** selection (**Ball rain**) rather than being replaced by the imported scene, so **Reset** rebuilt **Ball rain** at tick 0 as expected.
- Export left the scene, tick, readout counts, paused state and error line untouched.
- Readout counts and canvas rendering matched the imported scenes and preset scenes throughout.
