# Report A: readout/readout-tracks-the-active-scenario

## Steps and results
- Step: Open http://127.0.0.1:8911/ (default preset "Opening").
  Result: pass
  Actual: Readout showed `tick 689 bodies 3 particles 60 constraints 104`. The scene was a 10x6 cloth grid (60 particles, 9*6 + 10*5 = 104 constraints) with 3 balls, matching the counts. A second screenshot showed `tick 1221`, so the tick climbed while playing.
- Step: Click **Pause**, then take two screenshots.
  Result: pass
  Actual: Button changed to "Play"; both screenshots showed `tick 1643`, so the tick was frozen while paused.
- Step: While paused, click **Reset**.
  Result: pass
  Actual: Readout became `tick 0 bodies 3 particles 60 constraints 104`, and the cloth and balls were back at their starting positions.
- Step: Select preset "Cloth drape" from the Preset dropdown (paused).
  Result: pass
  Actual: Readout became `tick 0 bodies 0 particles 80 constraints 142`. The scene was a 10x8 cloth grid (80 particles, 9*8 + 10*7 = 142 constraints), matching the counts.
- Step: Click **Play** with "Cloth drape" selected.
  Result: pass
  Actual: Readout climbed from `tick 0` to `tick 792` while playing.
- Step: Pause, type `testA` into Slot name and click **Save**; then select preset "Rope drop".
  Result: pass
  Actual: Slot selector gained "testA"; switching to "Rope drop" showed `tick 0 bodies 0 particles 15 constraints 14` with a 15-node vertical rope (14 links), matching the counts.
- Step: Click **Load** for slot `testA`.
  Result: pass
  Actual: Readout updated to `tick 1454 bodies 0 particles 80 constraints 142` and the cloth drape scene was restored. (The Preset dropdown still displayed "Rope drop"; see Bugs.)
- Step: Select preset "Ball rain".
  Result: pass
  Actual: Readout `tick 0 bodies 24 particles 0 constraints 0`; 24 balls visible.
- Step: Select preset "Stack corner".
  Result: pass
  Actual: Readout `tick 0 bodies 25 particles 0 constraints 0`; a 5x5 stack of 25 balls visible.
- Step: Select preset "Stress".
  Result: pass
  Actual: Readout `tick 0 bodies 2000 particles 0 constraints 0`; densely scattered bodies visible.
- Step: Click **Replay** after Load (while paused at tick 1454).
  Result: pass (message)
  Actual: A message appeared: "Reset is needed before replay".
- Step: Click **Reset**, then **Replay**.
  Result: not verified
  Actual: After Reset the scene was rebuilt as "Rope drop" (`tick 0 particles 15 constraints 14`). Replay left the page paused at `tick 0` with no visible change or message; no input events were recorded in this session, so whether Replay tracks the readout could not be confirmed.
- Step: Click **Export**, inspect page.
  Result: not verified
  Actual: No visible on-page change or feedback; could not confirm a download from the browser tool. **Import** was not exercised because no importable context file was available.

## Bugs
### Preset selector stays stale after Load and Reset rebuilds the previously selected preset
- Steps: Select "Cloth drape", enter slot name `testA` and click **Save**, switch the Preset dropdown to "Rope drop", then click **Load** on `testA`; observe the readout and Preset dropdown; then click **Reset**.
- Expected: The loaded saved scenario is the active scenario, so the Preset selector should reflect it (or at least Reset should restore the loaded scenario).
- Actual: After Load, the scene and readout correctly showed the loaded cloth drape (`tick 1454 bodies 0 particles 80 constraints 142`), but the Preset dropdown still read "Rope drop". Clicking Reset then rebuilt "Rope drop" (`tick 0 bodies 0 particles 15 constraints 14`) instead of the loaded cloth drape.

## Improvements
- Replay after Reset with no recorded events silently does nothing; show a message such as "No recorded events to replay".
- Export gives no on-page status feedback to confirm the export succeeded.

## What works well
- The readout updates live every frame and its body, particle and constraint counts matched every scene built (Opening, Cloth drape, Rope drop, Ball rain, Stack corner, Stress).
- Pause froze the tick and Play resumed it.
- Reset zeroed the tick and restored the preset scene.
- Preset selection and loading a saved scenario updated the readout immediately with the correct counts.
