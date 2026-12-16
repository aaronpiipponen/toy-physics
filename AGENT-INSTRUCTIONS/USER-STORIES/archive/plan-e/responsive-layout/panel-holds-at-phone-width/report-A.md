# Report A: responsive-layout/panel-holds-at-phone-width

## Steps and results
- Step: Open the Physics playground at http://127.0.0.1:8911/ and inspect the Counters and Playback panel in the header above the canvas.
  Result: pass
  Actual: Page loaded at a 1280x720 viewport. The header showed the counters readout (`tick 455 bodies 3 particles 138 constraints 225`), tool buttons (Drag, Add body, Add cloth, Erase, Pause, Trails), playback/scenario controls (Collision shapes, Stats, Preset/Opening, Reset, Scenario name, Save, Load, Export, Import, Replay), camera buttons (Pan left/right/up/down, Zoom in/out, Reset view), and the keyboard-help line. The canvas scene below showed cloth patches, ropes, balls, and the ground line readably.
- Step: Shrink the window to a phone width (about 375px) and confirm the panel and scene still hold together readably.
  Result: fail
  Actual: Could not perform this step in the provided visual browser: the viewport stayed fixed at 1280x720, there is no resize/emulation tool among the browser tools given, and pressing Control+- left the viewport and layout unchanged (still 1280x720). No phone-width rendering was observed, so the story's goal could not be confirmed.
- Step: Scroll the page to check the panel/scene relationship beyond the first screen.
  Result: pass
  Actual: Scrolling down left the page at scroll 0 of 720 with the header controls still laid out in the same rows at desktop width; the scene remained below the header. This only confirms desktop layout, not phone width.

## Bugs
### Phone-width layout cannot be verified / no phone-width rendering observed
- Steps: Open http://127.0.0.1:8911/, try to shrink the window to ~375px width (including Control+-), then inspect the Counters and Playback panel and canvas.
  Expected: The window can be narrowed to phone width and the panel and scene remain readable (controls wrap or stack without horizontal overflow, counters legible, canvas visible).
  Actual: The test browser viewport remained fixed at 1280x720 and Control+- had no effect; the layout was never rendered at phone width in this session, so readability at phone width is unconfirmed.

## Improvements
- Give the tester browser a viewport-resize/emulation control (e.g. set width to 375px) so responsive-layout stories can actually be exercised; a fixed 1280x720 viewport makes this story untestable.
- At desktop width several header controls are individually wide (file input about 350px, scenario-name text input about 232px, preset select about 158px, plus a long keyboard-help line), which are risk indicators for a ~375px phone width; verify in a real narrow viewport that they wrap/stack without pushing the counters or canvas off-screen.

## What works well
- At the available 1280x720 viewport the Counters and Playback panel is fully visible above the canvas, all labelled controls are reachable and legible, and the canvas scene (cloth, ropes, balls, ground) renders clearly below the header.
