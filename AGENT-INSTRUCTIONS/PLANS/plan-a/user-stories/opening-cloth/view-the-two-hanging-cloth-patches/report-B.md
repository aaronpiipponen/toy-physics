# Report B: opening-cloth/view-the-two-hanging-cloth-patches

## Steps and results
- Step: Opened http://127.0.0.1:8911/ and let the opening scene run without pressing any button (wide 1280x720 view).
  Result: pass
  Actual: The page loaded directly into the animated scene. The HUD tick counter advanced on its own across captures (tick 524 after reload, and tick 815 → 1165 → 1449 → 1823 → 1831 on the first load) with no reload or button press needed.

- Step: Looked across the upper part of the scene for two separate, identical-looking cloth patches near the top.
  Result: pass
  Actual: Two identical dot-and-line grid patches hang near the top, one toward the left and one toward the middle, with a clear gap of empty space between them. They are visibly two patches, not one wide patch.

- Step: Watched each patch for several more seconds for hanging from a fixed top edge, draping as a connected grid, with lower parts swaying gently sideways in a breeze.
  Result: fail
  Actual: Each patch stays hanging from its fixed top row and drapes downward as a connected grid of dots joined by lines, and the drape is slanted (a parallelogram, not vertically straight). However, no sideways sway was perceptible: patch positions were pixel-identical across screenshots spanning tick 524 to tick 1831 (well over a thousand ticks). The lower parts did not move gently in a breeze during observation.

- Step: Kept watching until both patches settled into their hanging drape.
  Result: pass
  Actual: Both patches remained fully visible and whole, their top rows still held in one horizontal line, and neither detached, scattered, nor merged with the other. Counters stayed constant at bodies 3, particles 138, constraints 237.

## Bugs
### Hanging cloth patches do not sway in a breeze
- Steps: Open http://127.0.0.1:8911/, take screenshots of the two hanging patches over several seconds (tick advanced from 524 to 1831 across captures, including after a reload).
- Expected: The lower parts of each patch sway gently sideways in the breeze rather than hanging perfectly still.
- Actual: The patches hang in a fixed slanted drape and do not move perceptibly at all between captures over a thousand ticks; their node positions are unchanged.

## What works well
- The opening scene starts animating on its own immediately on load, with the tick counter advancing and no interaction required.
- The two patches are clearly separate, identical, and pinned along their top edges with a clear gap between them.
- Both patches remain whole, connected grids and never detach, scatter, or merge while settling.
