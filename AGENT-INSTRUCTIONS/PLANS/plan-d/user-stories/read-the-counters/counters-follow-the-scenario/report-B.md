# Report B: read-the-counters/counters-follow-the-scenario

## Steps and results
- Step 1: Open http://127.0.0.1:8912/ in the desktop browser and read the Readout and Preset selector.
  Result: pass
  Actual: Readout renders "tick 496  bodies 3  particles 60  constraints 104" on one line, each labelled with its number, fully readable. Preset shows "Opening". Canvas shows a cloth grid (8x8 nodes) and three circles at the bottom edge. Tick advanced between snapshots (496 -> 972).
- Step 2: Watched the Readout for a few seconds without clicking.
  Result: pass
  Actual: tick climbed on its own (496 -> 972) while bodies stayed 3, particles 60, constraints 104, matching the cloth grid and three circles.
- Step 3: Selected "Cloth drape" in the Preset selector.
  Result: pass
  Actual: Readout showed "tick 472  bodies 0  particles 96  constraints 172"; tick had reset from 2476 to near zero and climbed again. Canvas showed only the cloth grid (12x8 nodes).
- Step 4: Selected "Ball rain" in the Preset selector.
  Result: pass
  Actual: Readout showed "tick 555  bodies 24  particles 0  constraints 0"; tick had dropped from 2817 to near zero and climbed again. Canvas showed circles, no cloth.
- Step 5: Selected "Stack corner" in the Preset selector.
  Result: pass
  Actual: Readout showed "tick 485  bodies 8  particles 0  constraints 0"; tick had dropped from 1881 and climbed again.
- Step 6: Selected "Stress" in the Preset selector.
  Result: pass
  Actual: Readout showed "tick 577" then "tick 981", with "bodies 2000  particles 0  constraints 0"; all five counters sit on one line and remain fully readable with no clipping or blank values. Tick dropped from 2606 (previous state at selection) to near zero and climbed.
- Step 7: Selected "Opening" again and clicked Reset.
  Result: pass
  Actual: After selecting Opening the Readout showed "tick 494  bodies 3  particles 60  constraints 104" with the cloth grid and three circles back. After clicking Reset the Readout showed "tick 483  bodies 3  particles 60  constraints 104", then climbed to "tick 787" on the next observation.

## Improvements
- In the Stress scenario the canvas appears essentially empty (only a faint thin white strip along the bottom edge), so the 2000 bodies are not visibly distinguishable even though the counters are correct and readable. A body radius or colour/placement that keeps the Stress bodies visible on screen would make the scenario easier to read visually.
- The readout text is not exposed as page text (the text tool reports the page body has no text), so counters are only visible in a screenshot; if the readout is canvas-drawn, adding DOM text or an accessible equivalent would help assistive tools.

## What works well
- Every counter (tick, bodies, particles, constraints) stays on one line with a clear label and number for every scenario, including the large 2000 value.
- Switching scenarios resets the tick and the Readout immediately reflects the new scenario's bodies/particles/constraints, matching the canvas contents for Opening and Cloth drape.
- Reset returns the Opening scenario to tick near zero and restores 3 bodies, 60 particles and 104 constraints with the tick climbing again.
