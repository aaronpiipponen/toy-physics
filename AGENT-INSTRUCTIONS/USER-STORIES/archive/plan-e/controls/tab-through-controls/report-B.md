# Report B: controls/tab-through-controls

## Steps and results
- Step: Open the playground at http://127.0.0.1:8912/ and press Tab repeatedly through the panel controls.
  Result: pass
  Actual: Focus moved first to Pause, then to Reset. Each focused button showed a clear outline in the highlight accent color, distinct from its normal border and fully visible without being cut off by the panel edge or the other button.

- Step: With Pause focused, press Enter once, observe the button, then press Enter again.
  Result: pass
  Actual: Pause changed to Play and took on a clearly visible purple pressed highlight, different from its ordinary dark look. Pressing Enter again restored the Pause label and the ordinary unpressed styling. The simulation paused while Play was shown.

- Step: Move focus to Reset with Tab and compare Pause and Reset while neither is pressed.
  Result: pass
  Actual: Pause and Reset matched in width, height, corner rounding, text spacing and ordinary colors, apart from the focus outline on Reset. Both labels were fully readable, and neither button overlapped the other or the panel edge.

- Step: Press Enter on Reset.
  Result: pass
  Actual: The tick counter dropped from 6823 to 559, giving visible feedback that the scene had restarted.

## What works well
- Keyboard focus is clearly visible on both panel buttons and moves in the expected Tab order.
- Enter activates both buttons, with an obvious pressed state for Pause/Play and a visible reset effect on the tick counter.
- Pause and Reset are visually consistent as a matched pair of controls.
