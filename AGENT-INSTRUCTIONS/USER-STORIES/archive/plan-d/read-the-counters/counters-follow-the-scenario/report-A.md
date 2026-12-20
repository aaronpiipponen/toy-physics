# Report A: read-the-counters/counters-follow-the-scenario

## Steps and results

- Step: Open http://127.0.0.1:8912/ in the desktop browser and observe the Readout at tick 3.
  Result: pass
  Actual: Readout showed `tick 3 bodies 3 particles 60 constraints 104`, and the scene showed the "Opening" cloth patch with three balls above it.

- Step: Let the simulation run and take a second screenshot.
  Result: pass
  Actual: Readout advanced from `tick 3` to `tick 547`/`tick 1495` while `bodies 3 particles 60 constraints 104` stayed constant. Tick clearly moves with the simulation.

- Step: Pause, then press Reset.
  Result: pass
  Actual: Pause changed the button to Play and froze the tick. Reset set `tick 0` and kept the Opening counts at `bodies 3 particles 60 constraints 104`. Pressing Play again resumed the tick from 0 while the counts stayed the same.

- Step: Select each preset from the Preset dropdown while paused.
  Result: pass
  Actual:
  - Cloth drape: `tick 0 bodies 0 particles 96 constraints 172`, cloth grid rendered with no balls.
  - Rope drop: `tick 0 bodies 0 particles 18 constraints 17`, single chain rendered.
  - Ball rain: `tick 0 bodies 24 particles 0 constraints 0`, 24 balls rendered.
  - Stack corner: `tick 0 bodies 8 particles 0 constraints 0`, 8 stacked balls rendered.
  - Stress: `tick 0 bodies 2000 particles 0 constraints 0`, field of balls rendered.
  - Opening: `tick 0 bodies 3 particles 60 constraints 104`, matches the initial scene.
  All counts matched the visible scene, tick reset to 0 on each switch, and the counts stayed stable while the simulation ran (or while paused).

- Step: Reload the page from the base URL and capture the earliest visible frame.
  Result: pass
  Actual: At `tick 3`, Readout showed `bodies 3 particles 60 constraints 104` again, matching the Reset state.

## Improvements
- The Readout is drawn on the canvas rather than as page text, so `tester_browser_text` returned no text at all; screen readers and "select/copy" cannot read the counters. Exposing the same numbers as visually-hidden DOM text (or an aria-live region) would make the Readout accessible without changing the look.
- The default preset label "Opening" is not self-describing next to "Cloth drape", "Rope drop", etc.; a name that says what scene it is (e.g. "Opening demo" or "Cloth + balls") would read more clearly in the selector.

## What works well
- Tick advances smoothly with the simulation and freezes on Pause.
- Reset returns tick to 0 and preserves the current preset's counts; it also keeps the paused state.
- Every preset reported counts consistent with what was drawn (Cloth drape 96/172, Rope drop 18/17, Ball rain 24 balls, Stack corner 8 balls, Stress 2000 balls, Opening 60/104/3).
- Switching presets immediately reset tick to 0 and updated all counters together; no stale numbers from the previous scenario were observed.
