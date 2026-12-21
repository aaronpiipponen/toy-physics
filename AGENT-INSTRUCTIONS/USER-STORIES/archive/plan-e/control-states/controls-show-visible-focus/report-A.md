# Report A: control-states/controls-show-visible-focus

## Steps and results
- Step: Open http://127.0.0.1:8911/ and inspect the panel. Pause and Reset are present.
  Result: pass
  Actual: The panel shows Pause at (8,247) 290x40 and Reset at (8,333) 290x40. No control has a focus outline initially.
- Step: Press Tab once; screenshot and inspect the focused control.
  Result: pass
  Actual: Focus moved to Pause. A distinct rounded pale focus outline appeared around the Pause button, visible inside the pink element-annotation box.
- Step: Press Tab again; inspect where the outline is.
  Result: pass
  Actual: Focus moved to Reset. The outline disappeared from Pause and appeared around Reset.
- Step: Press Tab again, then Tab once more to cycle back to Pause.
  Result: pass
  Actual: The third Tab moved focus out of the buttons (no outline on either), and the fourth Tab returned focus to Pause with the outline again. Focus cycles through Pause and Reset with the keyboard.
- Step: With focus on Pause, press Space to activate the paused state.
  Result: pass
  Actual: Pause toggled to the pressed state: the label changed to "Play" and the button filled with the pressed colour (light purple). The focus outline remained clearly visible around the pressed button, and the tick counter stayed frozen (5903) while paused.
- Step: Press Tab to move to Reset while paused, then Shift+Tab back to Play.
  Result: pass
  Actual: The outline followed focus to Reset (Play kept its pressed fill but lost the outline), then returned to the pressed Play button on Shift+Tab with the outline still visible. Pressing Space again resumed the simulation (label back to "Pause").
- Step: Press Space to resume and confirm normal state is restored.
  Result: pass
  Actual: The label returned to "Pause" and the tick counter resumed advancing.

## What works well
- Every button in the panel is reachable in order with Tab, and focus moves forward and backward (Shift+Tab) correctly.
- The focus outline is clearly distinct from both the normal and pressed button styles and follows focus from control to control.
- The outline stays visible when the button enters the pressed state and survives moving focus away and back.
- Keyboard activation with Space works and toggles the label between Pause and Play.

## Improvements
- None observed for this story.
