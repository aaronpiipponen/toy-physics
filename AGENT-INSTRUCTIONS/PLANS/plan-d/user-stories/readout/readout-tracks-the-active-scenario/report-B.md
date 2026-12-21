# Report B: readout/readout-tracks-the-active-scenario

## Steps and results
- Step 1: Opened `http://127.0.0.1:8911/` and let the Opening scene run; took two screenshots.
  Result: pass
  Actual: Readout showed `bodies 3 particles 60 constraints 104` with tick climbing from 745 to 1609 while the scene ran.
- Step 2: Selected **Pause** and took screenshots a couple of seconds apart.
  Result: pass
  Actual: Button changed to "Play"; tick stayed at 2289 across screenshots, counts stayed `bodies 3 particles 60 constraints 104`, and the circles did not move.
- Step 3: Chose **Cloth drape** in the Preset list while paused, then selected **Play** and let it run.
  Result: pass
  Actual: While paused the readout showed tick 0, `bodies 0 particles 80 constraints 142`. After Play the tick climbed to 698 while counts stayed `0 / 80 / 142`.
- Step 4: Chose **Stack corner** in the Preset list.
  Result: pass
  Actual: Readout showed `bodies 25 particles 0 constraints 0`; tick had reset from the previous scene and read 646 by the first screenshot (capture latency), then climbed to 2264 on the next screenshot while the counts stayed the same and the stack of circles was visible.
- Step 5: Chose **Rope drop** in the Preset list.
  Result: pass
  Actual: Readout showed tick 778, `bodies 0 particles 15 constraints 14`; the next screenshot showed tick 1526 with the same counts (15 particles is between 12 and 16). The rope of particles was visible.
- Step 6: Chose **Stress** in the Preset list.
  Result: pass
  Actual: Readout showed tick 616, `bodies 2000 particles 0 constraints 0`; the next screenshot showed tick 1286 with the same counts, so the tick kept climbing.
- Step 7: Chose **Ball rain** and let it run past tick 20; selected **Pause**, recorded tick T, typed `ball rain readout` in **Slot name** and selected **Save**.
  Result: pass
  Actual: At tick 660 the readout showed `bodies 24 particles 0 constraints 0`; after Pause the tick was T = 1064 with the same counts. After Save the readout still showed tick 1064, `bodies 24 particles 0 constraints 0`, and the Slot list had `ball rain readout` selected.
- Step 8: Chose **Cloth drape** in the Preset list while paused; selected `ball rain readout` in the Slot list (it was already the selected entry) and selected **Load**.
  Result: pass
  Actual: After choosing Cloth drape the readout showed tick 0, `bodies 0 particles 80 constraints 142`. After Load the readout showed tick 1064 (= T), `bodies 24 particles 0 constraints 0`; a second screenshot while paused still showed tick 1064 and the same ball arrangement.
- Step 9: Chose **Ball rain** in the Preset list, selected **Play**, let it run past tick 20, selected **Pause**, recorded readout, then selected **Replay**.
  Result: pass
  Actual: After choosing Ball rain (while paused) the readout showed tick 0, `bodies 24 particles 0 constraints 0`. After Play the tick climbed to 700; after Pause the tick was 1182 with `bodies 24 particles 0 constraints 0`. After Replay the readout stayed at tick 1182 with `bodies 24 particles 0 constraints 0`, and the screenshots before and after Replay show the same arrangement of circles.

## Improvements
- After **Load** of the saved slot `ball rain readout`, the **Preset** dropdown still displayed `Cloth drape` even though the loaded world is the 24-body ball rain scene. Keeping the Preset selector in sync with the loaded slot's scenario (or showing a neutral/"custom" state) would avoid confusion about which scenario is active.

## What works well
- Switching presets resets the tick to 0 and updates all three counts atomically, whether paused (stays at tick 0) or running (tick climbs) while the counts remain constant.
- Pausing freezes the tick and the scene completely, and counts remain accurate.
- Saving records the current tick and counts, the Slot list updates immediately with the new name, and loading restores the exact tick and counts while staying paused.
- Replay leaves the tick and all counts untouched and reproduces the same arrangement of circles.
