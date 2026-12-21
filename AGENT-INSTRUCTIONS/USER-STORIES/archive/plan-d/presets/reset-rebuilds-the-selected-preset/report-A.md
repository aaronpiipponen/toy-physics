# Report A: presets/reset-rebuilds-the-selected-preset

## Steps and results
- Step: Open http://127.0.0.1:8911/ and read the HUD, Preset list and Pause/Play state.
  Result: pass
  Actual: Preset list showed "Opening"; readout "tick 0 bodies 3 particles 60 constraints 104". Simulation was running (button showed "Pause").
- Step: Click "Pause".
  Result: pass
  Actual: Button changed to "Play"; tick stopped advancing (tick 1629 on the next screenshot).
- Step: Click "Reset" while paused.
  Result: pass
  Actual: Readout "tick 0 bodies 3 particles 60 constraints 104"; scene returned to the Opening starting arrangement (cloth grid over the three balls at their top positions); Preset list still showed "Opening"; button stayed "Play" and tick stayed 0 on a later screenshot, so Reset did not start the simulation.
- Step: Choose "Cloth drape" in the Preset list.
  Result: pass
  Actual: Built immediately at readout "tick 0 bodies 0 particles 80 constraints 142"; Preset list showed "Cloth drape"; scene showed the 8x10 cloth grid; button stayed "Play" (paused).
- Step: Click "Play", let Cloth drape run (tick 530), then click "Reset" while running.
  Result: pass
  Actual: Tick restarted near zero and advanced again (tick 640 on the following screenshot); button stayed "Pause", so Reset kept the simulation running; Preset list still showed "Cloth drape"; readout "bodies 0 particles 80 constraints 142".
- Step: Click "Pause", choose "Rope drop" in the Preset list.
  Result: pass
  Actual: Readout "tick 0 bodies 0 particles 15 constraints 14"; Preset list showed "Rope drop"; scene showed the vertical 15-particle rope; button stayed "Play".
- Step: Click "Reset" while paused on Rope drop.
  Result: pass
  Actual: Readout stayed "tick 0 bodies 0 particles 15 constraints 14", Preset list "Rope drop", identical rope arrangement, button stayed "Play".
- Step: Play Rope drop to tick 684, Pause, choose "Ball rain".
  Result: pass
  Actual: Readout "tick 0 bodies 24 particles 0 constraints 0"; Preset list showed "Ball rain"; scene showed the 24 balls scattered along the top; button stayed "Play".
- Step: Play Ball rain to tick 636 (balls fell to the floor), click "Reset" while paused.
  Result: pass
  Actual: Readout "tick 0 bodies 24 particles 0 constraints 0"; balls returned to the exact starting layout along the top; Preset list still "Ball rain"; button stayed "Play" and tick remained 0 on a later screenshot.
- Step: Play Ball rain, let it run to tick 1276 (balls on the floor), then click "Reset" while still playing.
  Result: pass
  Actual: Tick dropped to 630 on the next screenshot (i.e. restarted at 0 and kept advancing for the same ~10 s latency), button stayed "Pause", Preset list still "Ball rain"; the simulation was still running after Reset.
- Step: While playing Ball rain, choose "Stack corner" in the Preset list.
  Result: pass
  Actual: Preset list showed "Stack corner", readout "bodies 25 particles 0 constraints 0"; tick read a low value consistent with a fresh start at zero (794 after the select/Enter round-trips); button stayed "Pause" (kept running).
- Step: Pause, choose "Stress".
  Result: pass
  Actual: Readout "tick 0 bodies 2000 particles 0 constraints 0"; Preset list showed "Stress"; scene showed the dense 2000-body scatter; button stayed "Play".
- Step: Click "Reset" while paused on Stress.
  Result: pass
  Actual: Readout stayed "tick 0 bodies 2000 particles 0 constraints 0"; Preset list "Stress"; scene identical to the just-built scatter; button stayed "Play".
- Step: Pause, choose "Ball rain", then choose "Stack corner".
  Result: pass
  Actual: Ball rain built at "tick 0 bodies 24 particles 0 constraints 0"; Stack corner built at "tick 0 bodies 25 particles 0 constraints 0" with the 5x5 ball array in the bottom-left corner, paused.
- Step: Click "Reset" while paused on Stack corner.
  Result: pass
  Actual: Readout "tick 0 bodies 25 particles 0 constraints 0"; same 5x5 corner array; Preset list "Stack corner"; button stayed "Play".

Note: the canvas filled the 1280x720 viewport for the whole run and the available tools offer no viewport resize, so the "current canvas size" part was only exercised at this one size.

## What works well
- Selecting any of the six presets (Opening, Cloth drape, Rope drop, Ball rain, Stack corner, Stress) rebuilt the scene at tick 0, kept the Preset list showing the chosen preset and preserved the paused/running state.
- Reset rebuilt the preset currently shown in the Preset list at tick 0 with the matching readout (bodies/particles/constraints) and restored the exact starting arrangement (e.g. Ball rain balls back along the top, Stack corner 5x5 grid back in the corner).
- Reset did not toggle play/pause: while paused the button stayed "Play" and the tick stayed 0; while running the button stayed "Pause", the tick restarted at 0 and kept advancing.
