# Report A: controls/pause-and-resume

## Steps and results
- Step: Open http://127.0.0.1:8912/ and confirm the simulation is running and Pause is in the Toggles section.
  Result: pass
  Actual: The playground loaded with the readout showing tick 547, then 558 on the next capture, and the Toggles section contained a "Pause" button.
- Step: Click Pause.
  Result: pass
  Actual: The button label changed from "Pause" to "Play" and the button itself changed to a filled purple active style. The tick counter stopped at 851 and remained at 851 on a repeated check.
- Step: Click Play to resume the simulation.
  Result: pass
  Actual: The button returned to the "Pause" label and the standard dark style. The tick counter resumed climbing, showing 1415 and then 1429 on a subsequent capture.

## Improvements
- The paused button indicates its pressed state with a purple fill, but its label reads "Play" (the next action) rather than a current-state label such as "Paused". Adding an explicit paused label or exposing the toggle's pressed state (e.g. aria-pressed) would make the state unambiguous without relying on color alone.

## What works well
- Pausing immediately stopped the simulation: the tick readout held steady at 851 across repeated checks.
- The button's visual state changed clearly while paused, and resuming restored both the button's default appearance and the climbing tick counter.
