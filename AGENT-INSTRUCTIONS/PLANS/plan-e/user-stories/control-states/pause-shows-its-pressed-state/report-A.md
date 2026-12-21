# Report A: control-states/pause-shows-its-pressed-state

## Steps and results
- Step: Open the playground at the base URL and inspect the Toggles section while the scene runs.
  Result: pass
  Actual: The Pause button is in its resting look (dark background, light text) and the readout shows tick 614 with fps 60, so the scene is running.
- Step: Click Pause and compare the button's look and label with the resting state.
  Result: pass
  Actual: The button reads "Play" and is drawn with a filled light-lavender background and dark text, clearly distinct from the dark resting look. The pressed look is obviously visible on the button itself.
- Step: Check that the scene and tick are frozen while paused.
  Result: pass
  Actual: After waiting, the readout still shows tick 1004 and the button remains visibly pressed with label "Play".
- Step: Click Play again and check the scene restarts and the button returns to its resting look.
  Result: pass
  Actual: The button reads "Pause" again with the dark resting look, and the tick advanced to 1741.

## What works well
- The pressed state is a strong, unambiguous visual change (filled light-lavender button with dark label) that reads instantly against the dark resting look.
- The label swap (Pause <-> Play) matches the control's state and the tick counter confirmed the scene freezes and resumes exactly with the button state.
- The button sits in the expected Toggles section.
