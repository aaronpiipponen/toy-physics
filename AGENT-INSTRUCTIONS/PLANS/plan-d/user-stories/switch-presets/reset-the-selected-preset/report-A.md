# Report A: switch-presets/reset-the-selected-preset

## Steps and results
- Step: Opened http://127.0.0.1:8912/ and watched the default "Opening" scene run; took two screenshots and saw the Readout tick climb (475 -> 909).
  Result: pass
  Actual: Scene runs continuously and the tick readout climbs.

- Step: On "Opening", clicked Pause, then Reset; took a screenshot.
  Result: pass
  Actual: Readout shows tick 0, bodies 3, particles 60, constraints 104; the scene is rebuilt with the three balls back at their starting positions near the top/right and the cloth in its starting rectangle. The button stays on Play (paused).

- Step: While paused at tick 0, selected "Cloth drape" in the Preset selector (click select, ArrowDown, Enter).
  Result: pass
  Actual: The scene becomes the Cloth drape preset: tick 0, bodies 0, particles 96, constraints 172, a 12x8 cloth grid at its starting position.

- Step: Clicked Play on "Cloth drape", let it run to tick 1019, clicked Pause then Reset; took a screenshot.
  Result: pass
  Actual: Readout shows tick 0, bodies 0, particles 96, constraints 172; the 12x8 cloth grid is back at its starting arrangement.

- Step: Selected "Ball rain" in the Preset selector (click select, ArrowDown x2, Enter); observed tick 0, bodies 24, particles 0, constraints 0 with balls scattered across the top.
  Result: pass
  Actual: The preset loads at tick 0 in its starting arrangement.

- Step: Clicked Play on "Ball rain", let it run until the balls had fallen to the floor (tick 576), clicked Pause, then clicked Reset; took a screenshot.
  Result: pass
  Actual: Readout shows tick 0, bodies 24, particles 0, constraints 0; all 24 balls are back at the exact starting scattered positions across the top, matching the initial screenshot in the same layout.

## Improvements
- The tick rate is high (roughly 400-500 ticks between quick tool calls), so a Reset performed while running cannot be read at tick 0 in a screenshot; pausing first lets you confirm tick 0 cleanly. A very brief flash or slightly slower tick display would make this easier to verify, but Reset itself still works while running (the scene was rebuilt at tick 0 and the tick had already climbed to ~456-521 by the time the screenshot was taken).
- Observed while testing "Cloth drape" and "Opening": the cloth grid stayed visually identical to its starting rectangle at tick 501 and even tick 1019, while the balls in "Opening" and "Ball rain" fall normally. This is outside this story's scope (Reset restores the starting arrangement correctly), but it may be worth checking whether the cloth presets are expected to visibly drape under gravity.

## What works well
- Reset rebuilt each of the three presets I tried (Opening, Cloth drape, Ball rain) at the currently selected preset's starting arrangement, with the matching bodies/particles/constraints readout.
- Reset sets the tick back to zero; confirmed with the simulation paused (tick 0 in the Readout) after the scene had progressed to tick 1005, 1019 and 576 respectively.
- Switching the Preset selector while paused also reloads the newly selected preset cleanly at tick 0.
- Reset behaves as expected both while paused and while running.
