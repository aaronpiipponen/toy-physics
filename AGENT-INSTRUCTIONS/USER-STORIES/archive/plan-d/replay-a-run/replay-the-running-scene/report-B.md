# Report B: replay-a-run/replay-the-running-scene

## Steps and results
- Step 1: Open http://127.0.0.1:8912/ and select Rope drop in the Preset selector; let it run until the tick is above 200.
  Result: fail
  Actual: The readout showed `tick 523 bodies 0 particles 18 constraints 17` and the tick kept climbing (checked again at ticks 556, 627, 1005, 1019, 1637 and 2083). However the chain never visibly moved away from a straight vertical line: it stayed 18 particles on one vertical line at the same screen position (about x=130, y=187 to y=430) at every sampled tick, including ticks well above 200.

- Step 2: Click Replay while running (at about tick 1005).
  Result: fail (partly as expected)
  Actual: The tick dropped near zero and climbed again (readout after Replay showed `tick 556` a moment later), the Preset selector still showed Rope drop, the readout still showed `bodies 0 particles 18 constraints 17`, and no alert message appeared. But the chain did not keep moving from the starting arrangement: it was the same straight vertical line as before the Replay and stayed identical as the tick climbed.

- Step 3: Let the chain run again until the tick is above 200, then click Pause.
  Result: fail (partly as expected)
  Actual: The button changed from Pause to Play and the tick stopped and stayed fixed (tick 1019 on the first try, tick 2083 on the second). The frozen shape was still the straight vertical chain, not a drooped shape.

- Step 4: While paused (at tick 2083), click Replay.
  Result: pass
  Actual: The readout showed `tick 0 bodies 0 particles 18 constraints 17`, the button still read Play, the Preset selector still showed Rope drop, and no alert message appeared. A later screenshot still showed tick 0, so the replay stayed paused. The scene showed the starting vertical chain of 18 particles near the top of the canvas (though the chain had never left that arrangement in the first place).

- Step 5: Click Play.
  Result: fail (partly as expected)
  Actual: The button read Pause and the tick climbed from zero (readout showed `tick 549`), with `bodies 0 particles 18 constraints 17`. The chain did not move on from its starting arrangement: it remained the identical straight vertical line.

## Bugs
### Rope drop chain never moves
- Steps: Open http://127.0.0.1:8912/, choose Rope drop in the Preset selector (a preset change resets the tick to 0), and let it run past tick 200. Also observed after Reset, after Replay (running) and after Replay then Play (paused).
- Expected: The 18-particle chain drops/swings away from the straight vertical starting line, so a run past tick 200 shows a visibly non-vertical, drooped chain.
- Actual: The chain stays a static, perfectly straight vertical line of 18 particles from tick 0 through ticks 500, 1000, 1600 and 2083. Its screen position is pixel-identical at every sampled tick; Reset and Replay also leave it unchanged.
- Note: Ball rain was checked in the same browser to rule out a stale canvas: its 24 bodies visibly fell to the bottom, so the canvas does repaint and the simulation runs; the Rope drop chain specifically does not respond.

## Improvements
- The preset dropdown is labelled "Preset" on the page while the story calls it the "Scenarios section"; aligning the label would make the story easier to follow.
- On a fresh load the page opened with the Opening preset already at `tick 788 bodies 3 particles 60 constraints 104` instead of starting at tick 0 in a default preset; starting fresh or saying which preset/state is restored would be clearer.

## What works well
- Replay while running resets the tick to near zero and keeps the scene running; it keeps the Rope drop preset and the 18-particle/17-constraint readout and shows no alert.
- Replay while paused resets the tick to 0 and keeps the scene paused (button stays Play, tick stays 0 over time).
- Pause toggles the button to Play and freezes the tick; Play resumes from zero and toggles the button back to Pause.
