# Report B: replay/replay-reproduces-a-run

## Steps and results
- Step 1: Open http://127.0.0.1:8911/, choose **Ball rain**, let it run until tick >= 20 (observed tick 876), select **Pause** so button shows **Play**, and record tick T, readout counts and circle positions.
  Result: pass
  Actual: After choosing Ball rain the scene ran automatically and the readout showed `tick 876 bodies 24 particles 0 constraints 0`. Clicking Pause turned the button to **Play**; the tick stopped advancing. Recorded T = 1614, counts `bodies 24 particles 0 constraints 0`, circles resting along the bottom of the canvas at approximately x = 72, 127, 225, 256, 401, 554, 585, 635, 690, 872, 905, 1005, 1040, 1087, 1116, 1151, 1230 (all near y = 700). No error text visible.
- Step 2: Select **Replay** while paused.
  Result: pass
  Actual: No error text appeared. Tick remained 1614 across repeated screenshots (did not advance). Button stayed **Play**. Counts stayed `bodies 24 particles 0 constraints 0`. The canvas still showed the circles in the same positions and the scene stayed still.
- Step 3: Select **Play**, let it run until the tick advanced noticeably (1614 -> 2402 -> paused at 4004), select **Pause** (button shows **Play**), record new tick and circle positions, and select **Replay**.
  Result: pass
  Actual: After pausing, tick was 4004, counts `bodies 24 particles 0 constraints 0`, button **Play**, circles resting at the same bottom-of-canvas positions (piles settled identically). After Replay: no error text, tick remained 4004 and did not advance, button still showed **Play**, counts unchanged, circles rendered in the same positions as just before Replay.
- Step 4: Select **Play**, let the scene run for a moment, then select **Replay** while the button showed **Pause**.
  Result: pass
  Actual: With the scene running (screenshot at tick 4594, button **Pause**), clicking Replay left the button on **Pause** and the tick kept climbing without resetting: next screenshots read 5756, then 6284. No error text appeared. The circles stayed rendered in the same resting positions for that tick and the scene kept running.

## Improvements
- The HUD readout (tick, bodies, particles, constraints) is drawn only into the canvas, so its values cannot be read as page text; exposing them in a DOM element would make the readout easier to read and verify.
- The empty error line is not visibly identifiable until something is written to it; a subtle always-present placeholder region would make it clear the line stayed empty.

## What works well
- Replay while paused leaves the tick, button state, readout counts and circle positions exactly unchanged, as promised.
- Replay while running keeps the scene running, preserves the **Pause** state, and the tick continues climbing monotonically from the current value instead of jumping back to 0.
- No error text appeared in any of the three Replay cases.
