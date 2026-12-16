# Report B: readout-and-playback/pause-and-resume-with-visible-state

## Steps and results
- Step: 1. While playing, look at the button labelled Pause under Playback.
  Result: pass
  Actual: Button read "Pause" (e5) with the normal dark appearance, not the purple highlighted pressed appearance seen on the active "Stats" button. Tick counter advanced from 546 to 854 between successive screenshots and the scene moved (rope/cloth positions changed).

- Step: 2. Click the Pause button.
  Result: pass
  Actual: Label changed to "Play". The button showed a visibly different highlighted pressed appearance: light purple/lavender fill (same highlight as "Stats"), clear at a glance in the screenshot.

- Step: 3. Watch the tick counter and the scene for a few seconds while paused.
  Result: pass
  Actual: Tick stayed at 1135 across repeated screenshots and the scene was identical (cloth and rope positions unchanged).

- Step: 4. Click the button again, now labelled Play.
  Result: pass
  Actual: Label returned to "Pause", the highlighted pressed appearance cleared back to the normal dark appearance, tick resumed increasing (1135 to 1561 in the next screenshot), and the scene resumed moving (rope swung from its paused position).

## What works well
- Pause/Play label toggles exactly as expected and the pressed state is unmistakable at a glance (purple highlight vs dark).
- Pausing freezes both the tick counter and scene motion; resuming restarts both immediately.
