# Report A: controls/pause-pressed-state

## Steps and results
- Step: Opened http://127.0.0.1:8912/ and observed the running scene and the Pause button (tick 517).
  Result: pass
  Actual: The button was labelled "Pause" with the normal, unpressed fill matching Drag and Reset; the tick counter was advancing.
- Step: Clicked the Pause button.
  Result: pass
  Actual: The label changed to "Play" and the button took on a visibly darker pressed fill. The tick counter froze at 820 and stayed at 820 in a later screenshot, with the cloth and bodies unchanged.
- Step: Clicked the Play button again.
  Result: pass
  Actual: The label returned to "Pause" with the normal unpressed fill again. The tick counter resumed, advancing from 1324 to 2316 in a later screenshot.

## Improvements
- The controls jump horizontally when the button width changes (Pause to Play shifts Reset by about 10px) and when the tick counter gains a digit (3-digit to 4-digit tick shifts all controls by about 9px). Reserving fixed widths for the counter and the toggle button would keep the neighbouring controls steady.

## What works well
- The label change between Pause and Play is unambiguous, and the paused state is reinforced by the darker pressed appearance on the Play button.
- Pausing freezes the simulation, and clicking again resumes it while restoring the button's normal appearance.
