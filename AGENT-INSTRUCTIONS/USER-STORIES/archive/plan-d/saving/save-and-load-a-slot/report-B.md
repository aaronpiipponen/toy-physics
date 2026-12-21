# Report B: saving/save-and-load-a-slot

## Steps and results
- Step 1: Opened the page at http://127.0.0.1:8911/, chose **Cloth drape** in **Preset**, let it run past tick 30, selected **Pause**.
  Result: pass
  Actual: Paused at tick T = 1090 with button showing **Play**; readout `bodies 0 particles 80 constraints 142`; cloth shape was the 8x8 grid hanging around x 241-475, y 183-383.
- Step 2: Typed `my cloth` in **Slot name** and selected **Save**.
  Result: pass
  Actual: Error line was empty; **Slot name** still showed `my cloth`; **Slot** list contained `my cloth` and had it selected; scene stayed paused at tick 1090 with the same shape and counts.
- Step 3: Selected **Play**, let it run, chose **Ball rain** in **Preset**, let it run past tick 20 (tick was 742 before typing), typed `  ball rain  ` in **Slot name** and selected **Save** while running.
  Result: pass
  Actual: Error line empty; **Slot name** showed the trimmed `ball rain`; **Slot** list contained `ball rain` and `my cloth` with `ball rain` selected; scene stayed Ball rain with 24 bodies and was still running (tick kept climbing).
- Step 4: Chose **Rope drop** in **Preset**, let it run (tick reached 3318, 15 particles, 14 constraints), selected `my cloth` in **Slot** and selected **Load**.
  Result: pass
  Actual: Restored the paused **Cloth drape** at tick 1090 with the same shape and `bodies 0 particles 80 constraints 142`; button showed **Play** and tick stayed at 1090; error line empty; **Preset** still showed **Rope drop**.
- Step 5: Selected **Play**, then selected **Reset**.
  Result: pass
  Actual: Scene rebuilt as **Rope drop** from tick 0 (tick was already 602 on the next screenshot) with `bodies 0 particles 15 constraints 14`, running (button showed **Pause**); **Preset** still showed **Rope drop**.
- Step 6: Chose **Ball rain** in **Preset**, let it run past tick 10 (tick 606), then chose **Cloth drape** in **Preset**, selected `ball rain` in **Slot** and selected **Load**.
  Result: pass
  Actual: Scene became the running **Ball rain** saved in step 3; button showed **Pause**; readout `bodies 24 particles 0 constraints 0`; tick resumed from the saved value and climbed (3671 shortly after load); **Preset** still showed **Cloth drape**.
- Step 7: Selected **Reset** after that load.
  Result: pass
  Actual: Scene rebuilt as **Cloth drape** from tick 0 (tick was already 888 on the next screenshot) with `bodies 0 particles 80 constraints 142`, running; **Preset** still showed **Cloth drape**.
- Step 8: Cleared **Slot name** and selected **Save**.
  Result: pass
  Actual: Error line showed `slot name is required`; **Slot** list was unchanged (`ball rain` selected among it); active scene stayed the same running **Cloth drape** at tick 2790.
- Step 9: Typed `third slot` in **Slot name** and selected **Save**.
  Result: pass
  Actual: Error line cleared to empty; **Slot** list contained `ball rain`, `my cloth` and `third slot`, and selected `third slot`.
- Step 10: Reloaded the page at http://127.0.0.1:8911/.
  Result: pass
  Actual: Page opened with **Opening** selected and animating (button showed **Pause**, tick climbing); **Slot** list still contained `ball rain`, `my cloth` and `third slot`; after selecting `my cloth` and selecting **Load**, the paused **Cloth drape** at tick T = 1090 was restored with **Pause** showing **Play**.

## Improvements
- After a page reload the **Slot** list selects its first saved slot (`ball rain`) by default even though the active scene is **Opening**. Clearing the selection or remembering the last selection would avoid implying a slot is loaded.

## What works well
- Saving captures the paused or running tick, scenario, and shape exactly, and Load restores both the paused and the running states faithfully.
- Loading keeps the **Preset** selection unchanged, and Reset correctly rebuilds the preset still shown in the list rather than the loaded scenario.
- Trimmed slot names, duplicate-free slot entries, persistence across reload, empty-name validation and the error line clearing all behaved as the story promised.
