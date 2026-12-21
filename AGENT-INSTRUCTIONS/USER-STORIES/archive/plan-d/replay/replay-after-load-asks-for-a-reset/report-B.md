# Report B: replay/replay-after-load-asks-for-a-reset

## Steps and results
- Step: Choose **Ball rain**, let it run until tick >= 30 (tick 614), select **Pause**, type `rain paused` in **Slot name**, select **Save**.
  Result: pass
  Actual: Error line was empty. The **Slot** list contained `rain paused` and it was selected. (Paused tick was 994 at save time; bodies 24, particles 0, constraints 0.)
- Step: Select **Play**, choose **Rope drop** in **Preset**, let it run for a moment.
  Result: pass
  Actual: Canvas showed the rope scene animating (tick 634, bodies 0, particles 15, constraints 14); **Preset** showed **Rope drop**.
- Step: Select `rain paused` in **Slot** and select **Load**.
  Result: pass
  Actual: Scene returned to the paused **Ball rain** at saved tick 994 (bodies 24, particles 0, constraints 0); **Pause** button showed **Play**; **Preset** still showed **Rope drop**.
- Step: Select **Replay**.
  Result: pass
  Actual: Error line showed `Reset is needed before replay`; tick stayed 994 with the same readout counts and scene; **Play** button unchanged; **Preset** still showed **Rope drop**.
- Step: Select **Reset**.
  Result: pass
  Actual: Scene rebuilt **Rope drop** at tick 0 with bodies 0, particles 15, constraints 14; **Preset** still showed **Rope drop**.
- Step: Select **Play**, let **Rope drop** run past tick 10, select **Pause** (tick 702, rope vertical at x≈229, y≈152–438), then select **Replay**.
  Result: pass
  Actual: Error line cleared to empty; tick remained 702 and did not advance; **Pause** button still showed **Play**; rope stayed in the same vertical positions; readout counts unchanged (bodies 0, particles 15, constraints 14).
- Step: Select **Play**.
  Result: pass
  Actual: Rebuilt **Rope drop** resumed animating from tick 702; tick climbed to 1386 and **Pause** button was shown.

## Improvements
- The error line `Reset is needed before replay` stays visible after **Reset** rebuilds the scene, until the next **Replay** is selected. Clearing it on a successful Reset would better reflect that the blocking condition is gone.

## What works well
- Saving, loading and the preset/scenario readout behaved consistently across the mismatched Preset/Slot state.
- Replay after load was blocked with the exact expected message and no state change, while Replay after Reset rebuilt cleanly and resumed from the paused tick with good fidelity.
