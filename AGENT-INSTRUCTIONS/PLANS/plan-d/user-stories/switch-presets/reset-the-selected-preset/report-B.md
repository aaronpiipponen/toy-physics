# Report B: switch-presets/reset-the-selected-preset

## Steps and results
- Step: Opened http://127.0.0.1:8912/ and selected Cloth drape in the Preset selector.
  Result: pass
  Actual: Cloth drape became the selected option and a flat rectangular cloth grid appeared in the upper area of the canvas (x≈110–375, y≈240–407 in the 1280×720 viewport). The Readout showed `bodies 0 particles 96 constraints 172`; the tick was climbing (493 on first capture, then 1077, then 1613 on later views — capture latency meant it was already above zero when first read).
- Step: Let the Cloth drape run until it visibly dropped or draped (waited to tick 1613), then clicked Reset.
  Result: pass (reset behavior); the "visibly dropped/draped" precondition could not be met (see Bugs).
  Actual: The cloth stayed the same flat rectangular grid with identical particle positions at ticks 493, 1077 and 1613 — no visible drop or drape occurred. After Reset the identical flat grid was still in the same place; the tick fell (from 1613 to 508, then climbing); the Preset selector still showed Cloth drape; Readout still `bodies 0 particles 96 constraints 172`; the Opening scene (3 bodies / 60 particles / 104 constraints) was not rebuilt.
- Extra check: Paused with the Pause button, then clicked Reset while paused.
  Result: pass
  Actual: Readout showed `tick 0 bodies 0 particles 96 constraints 172`, Preset still Cloth drape, same flat grid; clicking the same button (now labelled Play) resumed the tick. This confirms Reset does return the tick to zero.
- Step: Let the cloth run again (tick 1017) and clicked Reset once more.
  Result: pass
  Actual: Same flat grid in the same spot, tick dropped (1017 → 458) and climbed again; Preset still Cloth drape; counts still `0 bodies / 96 particles / 172 constraints`. Repeated Reset produced the same starting arrangement.
- Step: Selected Rope drop in the Preset selector, let it run until the chain moved well away from a straight line (ticks 499, 721, 781, 2347), then clicked Reset.
  Result: pass (reset behavior); the "moved well away from a straight line" precondition could not be met (see Bugs).
  Actual: A vertical chain of 18 particles appeared near the top-left of the canvas (x≈130, y≈187–430) with Readout `bodies 0 particles 18 constraints 17`. It remained a straight vertical line at every observation through tick 2347. After Reset the same vertical chain was in the same spot; tick fell from 721 to 457 and climbed again; Preset still showed Rope drop; Readout still `0 bodies / 18 particles / 17 constraints`; neither Cloth drape nor Opening was rebuilt.

## Bugs
### Cloth drape preset never visibly drops or drapes
- Steps: Open http://127.0.0.1:8912/, select Cloth drape in the Preset selector, let it run for ~27 seconds (tick passed 1600), and watch the canvas.
- Expected: The flat cloth drops and drapes while the tick climbs (story step 2 says to run until it has visibly dropped or draped).
- Actual: The cloth stays a pixel-identical flat rectangular grid (x≈110–375, y≈240–407) at ticks 493, 1077 and 1613 while the tick keeps climbing. Only Reset changes anything (it redraws the same flat grid and resets the tick).
- Diagnostic note: Selecting Ball rain afterwards did animate normally (the 24 bodies were at the bottom of the canvas by tick 531), so the tick loop, physics stepping and canvas redraw are active; the cloth particles simply did not move.

### Rope drop chain never moves away from a straight vertical line
- Steps: Select Rope drop in the Preset selector and let it run for ~39 seconds (tick 499 → 2347).
- Expected: The chain swings/moves well away from a straight line before Reset is tested (story step 4).
- Actual: The 18-particle chain stays a straight vertical line at x≈130, y≈187–430 at every observation up to tick 2347; it never moves even slightly. Reset merely redraws the same vertical line.

## Improvements
- The preset names "Cloth drape" and "Rope drop" promise motion that does not happen in the current build; either the presets should actually simulate gravity/drape/swing, or the names (and the story's expectations) should match their static starting arrangement.
- The tick counter advances several hundred ticks between tool calls, so "tick near zero and climbing" can only be verified precisely by pausing, resetting and reading tick 0; that paused Reset behavior works well and is worth keeping.

## What works well
- Reset keeps the currently selected preset instead of rebuilding Opening: Cloth drape stayed Cloth drape, Rope drop stayed Rope drop, and Opening's counts (3 bodies / 60 particles / 104 constraints) never came back.
- Counts in the Readout are unchanged and correct after every Reset: 0/96/172 for Cloth drape and 0/18/17 for Rope drop.
- Reset while paused sets the tick to exactly 0 and preserves the scene; Play resumes the tick.
- Repeated Reset reproduces the exact same starting arrangement each time.
