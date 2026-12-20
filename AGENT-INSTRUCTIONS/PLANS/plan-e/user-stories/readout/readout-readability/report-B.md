# Report B: readout/readout-readability

## Ambiguity
- The visual browser could not be resized: every snapshot reported `viewport 1280x720`, and the available tools offer no viewport or window-size control, so the story's 960x540 and 390x844 sizes could not be reached. All checks below ran at 1280x720.

## Steps and results
- Step: Open the playground in a browser window sized to 960 by 540.
  Result: fail
  Actual: The browser opened at 1280x720 (cannot size to 960x540). At the top-left the page draws only `tick 0 bodies 3 particles 60 constraints 104` as plain canvas text; `step` and `fps` are missing, there is no "Readout" caption and no Readout panel/section. The Drag/Play/Reset buttons sit inline on the same line after the counters. The visible counters do read label + value on one line.
- Step: Check the size and alignment of the readout text.
  Result: fail
  Actual: The four counters that are present are rendered in roughly 14px monospace white text on a single line with an even baseline, legible and non-overlapping at 1280x720. There is no Readout caption to check, and the `step` and `fps` labels/values do not exist to check.
- Step: Watch the readout while the scene runs and the numbers change for several seconds, including ticks climbing into the hundreds or thousands.
  Result: fail
  Actual: Tick grew 0 -> 580 -> 1290 -> 2052 -> 2929. The readout does not stay fixed: every counter and button after `tick` shifts right by one character cell each time the tick number gains a digit. The Drag button sat at x=448 after Reset (`tick 0`), x=466 at `tick 580`, and x=475 at `tick 1290`; `bodies`, `particles`, `constraints` and the buttons all move with it. No wrapping or cut-off at 1280 width. Step/fps values are absent so their fit cannot be judged.
- Step: Resize the browser to 390 by 844.
  Result: fail
  Actual: Could not resize; the browser stayed at 1280x720. Independently, the required single Readout section with its caption and six counters is absent at any observed width.
- Step: Let the scene run at phone width until tick has grown well past its opening value.
  Result: fail
  Actual: Phone width could not be reached (viewport fixed at 1280x720). Running at 1280x720 to tick 2929: the tick value fit, but as it gained digits it kept pushing the following counters and buttons sideways (see step 3); no page horizontal overflow observed (`Scroll: 0 of 720`).

## Bugs
### Readout shows four counters, not six, with no Readout caption or panel section
- Steps: Open http://127.0.0.1:8912/ and look at the top of the page.
- Expected: All six counters (tick, step, fps, bodies, particles, constraints) in a single Readout section near the top of the panel, with a visible Readout caption.
- Actual: Only `tick`, `bodies`, `particles` and `constraints` are shown, as plain text at the top-left of the canvas. `step` and `fps` are missing, there is no Readout caption, and there is no panel or section; Drag/Play/Reset follow inline on the same line.

### Readout shifts sideways when the tick value gains digits
- Steps: Click Reset (`tick 0`, Drag button at x=448), then Play until tick reaches 580 (Drag at x=466) and 1290 (Drag at x=475).
- Expected: The readout stays in the same fixed spot and numbers change without rows shifting sideways.
- Actual: Each extra digit in the tick value pushes the `bodies`, `particles` and `constraints` counters and the buttons about 9px to the right.

## Improvements
- Add the missing `step` and `fps` counters, the Readout caption, and the Readout panel/section described by the requirements.
- Give each counter a fixed-width slot (or lay the readout out in fixed grid columns) so growing values do not move neighbouring labels, values or controls.
- Give the visual-browser tester a way to set the viewport to the story's 960x540 and 390x844 sizes; the resize step could not be performed with the tools provided.

## What works well
- The four counters that are present render as legible monospace text on one line with an even baseline and no overlap at 1280x720, and the tick value grows and updates while the scene runs.
- Reset returns tick to 0 and Pause/Play toggles correctly.
