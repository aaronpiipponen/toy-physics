# User test: plan-d

## Coverage
| Story | A | B |
|---|---|---|
| export-and-import/export-and-import-a-scenario | pass | pass |
| export-and-import/import-rejects-a-bad-file | pass | pass |
| presets/choose-a-preset | fail | fail |
| presets/reset-rebuilds-the-selected-preset | pass | fail |
| readout/readout-tracks-the-active-scenario | fail | pass |
| replay/replay-after-load-asks-for-a-reset | pass | pass |
| replay/replay-reproduces-a-run | pass | pass |
| saving/save-and-load-a-slot | pass | pass |

## Problems
### P1 Cloth drape preset never moves
- Story: presets/choose-a-preset (A and B)
- Steps: Open the page, choose **Cloth drape**, and compare screenshots over several thousand ticks (e.g. tick 0, 636, 774, 1104, 1698, 2232); alternatively Pause, Reset, Play and compare tick 0 with tick 1104. Also observed in `presets/reset-rebuilds-the-selected-preset` (B) when playing Cloth drape and pausing at ticks 695, 1424, 2174 and 4652, and the cloth in Opening is likewise static while its 3 circles fall.
- Expected: A "Cloth drape" scene should visibly drape/deform as the simulation runs, so its shape later differs from the tick-0 starting grid.
- Actual: The 10x8 cloth is a perfectly regular, pixel-identical rectangle at every snapshot, with no motion or deformation over thousands of ticks; only the tick and readout change.
- Kind: ui-interactive
- Status: candidate

### P2 Stack corner collapses to 5 visible circles
- Story: presets/choose-a-preset (A and B)
- Steps: Choose **Stack corner** in the Preset list and let the scene run (or pause, reselect Stack corner to see the tick-0 5-by-5 stack, then Play) and observe after ~600 ticks (ticks 526, 616, 866, 2710 and 5654 observed).
- Expected: A 5x5 stack of 25 circles in the bottom-left corner settles together and remains visible, matching readout bodies 25.
- Actual: At tick 0 the full 5x5 stack draws, but after running only a single row of 5 circles is visible at the very bottom-left edge (mostly cut off); the other 20 circles overlap the same columns and disappear from view while the readout still reports bodies 25.
- Kind: ui-interactive
- Status: candidate

### P3 Resting bodies are clipped by the bottom edge
- Story: presets/choose-a-preset (A)
- Steps: Choose **Ball rain**, **Stack corner** or **Stress** (or let Opening's 3 balls land) and let the bodies settle.
- Expected: Resting bodies are fully visible above the world floor.
- Actual: Body centres sit at the bottom of the 720px viewport so their lower halves are cut off; in Stress only a thin strip of the 2000 bodies is visible along the bottom edge.
- Kind: ui-interactive
- Status: candidate

### P4 Toolbar shifts horizontally when the readout width changes
- Story: presets/reset-rebuilds-the-selected-preset (B)
- Steps: Compare the Pause button position while paused at `tick 0 bodies 3 particles 60 constraints 104` (x=448) with `tick 1865 bodies 3 particles 60 constraints 104` (x=475); compare `tick 0 bodies 24 ...` (x=430) with `tick 706 bodies 24 ...` (x=448).
- Expected: The Preset, Reset and Pause/Play controls stay at fixed positions while the counters change.
- Actual: The whole toolbar slides left and right by up to ~45 px as tick/body/particle digits are added or removed; Pause, Preset, Reset and Slot name all move together, so repeated clicks (Pause then Reset) can land on a shifted target.
- Kind: ui-interactive
- Status: candidate

### P5 Preset selector stays stale after Load and Reset rebuilds the previously selected preset
- Story: readout/readout-tracks-the-active-scenario (A)
- Steps: Select "Cloth drape", enter slot name `testA` and click **Save**, switch the Preset dropdown to "Rope drop", then click **Load** on `testA`; observe the readout and Preset dropdown; then click **Reset**.
- Expected: The loaded saved scenario is the active scenario, so the Preset selector should reflect it (or at least Reset should restore the loaded scenario).
- Actual: After Load the scene and readout show the loaded cloth drape (`tick 1454 bodies 0 particles 80 constraints 142`), but the Preset dropdown still reads "Rope drop"; clicking Reset then rebuilds "Rope drop" (`tick 0 bodies 0 particles 15 constraints 14`) instead of the loaded cloth drape. (Also noted as an improvement in the B report of this story.)
- Kind: ui-interactive
- Status: candidate
