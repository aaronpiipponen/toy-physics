# Report B: control-states/pause-shows-its-pressed-state

Note: The tester browser session had a fixed 1280x720 viewport and no tool was available to resize it to the requested ~960x540 desktop size. All steps were performed at 1280x720, which is still a desktop layout; layout-dependent findings at 960x540 were not checked.

## Steps and results
- Step: Open the playground at http://127.0.0.1:8911/ and observe the scene and the Toggles buttons.
  Result: pass
  Actual: The scene was running (tick climbed from 4 to 948 between reads). Pause read "Pause" with a neutral dark blue-gray fill, light text and thin muted border; Reset had the same neutral look.

- Step: Select Pause.
  Result: pass
  Actual: The scene stopped and the tick froze at 1424 (still 1424 on later reads). The button changed to "Play" with a bright purple/lavender accent fill, dark text and a purple border, clearly distinct from Reset's neutral look.

- Step: Wait a couple of seconds and compare Play with Reset.
  Result: pass
  Actual: Play kept its purple pressed accent while paused, distinct from Reset's neutral resting style and from the panel background. The label "Play" was easy to read (dark text on the light purple fill). Tick stayed at 1424.

- Step: Select Play.
  Result: pass
  Actual: The scene resumed moving, the tick continued from 1424 to 2129, and the button read "Pause" again with the neutral resting look matching Reset.

- Step: Select Pause once more, then select Reset.
  Result: pass
  Actual: Pause froze the scene at tick 2894 and showed the pressed purple accent while reading "Play". Reset rebuilt the opening scene (balls back at their starting positions) with tick 0, and the button kept its pressed purple accent while the tick stayed at 0 on a subsequent read.

## Bugs
None observed.

## Improvements
- The tester browser has no viewport-resize capability, so the requested ~960x540 viewport could not be set; adding one would let stories verify their specified desktop size.

## What works well
- The paused state is shown both on the control (accent fill, dark label, purple border, text changes to Play) and by the frozen tick, and it survives a Reset while paused (tick stays at 0).
- Neutral and pressed styles are clearly distinct and the label remains legible in both states.
- Resume continues the tick from where it stopped rather than restarting.
