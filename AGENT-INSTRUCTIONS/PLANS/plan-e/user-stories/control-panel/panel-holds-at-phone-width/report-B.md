# Report B: control-panel/panel-holds-at-phone-width

## Steps and results
- Step 1: Tried to set the browser viewport to phone size (390x844) and open http://127.0.0.1:8911/.
  Result: fail (blocked by tester tooling)
  Actual: The visual browser exposes no viewport-resize tool, so the viewport stayed at the session default 1280x720 (reported by every snapshot). At 1280x720 the page had no horizontal scrollbar, the panel rendered as a left column about 304 px wide, and the canvas filled the remaining ~976 px, clearly larger than the panel. The phone-size layout itself could not be produced, so the expected phone-width result is unverified. Ctrl+- / Ctrl+0 key presses did not change the reported viewport.
- Step 2: Compared the panel width to the viewport.
  Result: fail (blocked by tester tooling)
  Actual: Could not measure at 390 px because the viewport could not be changed. At 1280x720 the panel was ~304 px (about 24% of the width, under one third) and the canvas was the largest visible area, which meets the criteria at the desktop width only.
- Step 3: Read the panel top to bottom and checked the five sections and counters.
  Result: fail (blocked by tester tooling)
  Actual: At 1280x720 the panel showed Readout, Tools, Toggles, Scenarios and Camera in order with spacing/dividers; each counter label (tick, step ms, fps, bodies, particles, constraints) and its value (1281/0.01/60/3/60/104 initially, changing as expected) sat on one line with nothing clipped, wrapped or overlapping; Pause and Reset were fully inside the panel. This was not verified at phone width because the viewport could not be set to 390x844.
- Step 4: Inspected Pause and Reset geometry and separation.
  Result: fail (blocked by tester tooling)
  Actual: Could not inspect at phone width. At 1280x720 both buttons were 290x40 px (at x=8, Pause y=247 and Reset y=333), i.e. 40 px tall with a 46 px vertical gap between them (label "Scenarios" in between), no overlap with each other or the counter text, and readable labels.
- Step 5: Selected Pause, then Play, then Reset.
  Result: pass (at available viewport 1280x720)
  Actual: Selecting Pause changed the button label to "Play"; the tick counter held at 4122 across two reads, so the scene stopped and the tick stopped. Selecting Play restored the "Pause" label and the tick advanced (4122 -> 4618), so motion and tick resumed. Selecting Reset rebuilt the opening scene near tick 0 (read at 494 shortly after the click) with bodies 3, particles 60 and constraints 104. Button positions/sizes (e1 at 8,247 290x40; e2 at 8,333 290x40) and the page scroll/dimensions stayed unchanged after every action, with no jump, overflow or sideways scroll.

## Bugs
### No viewport control in the tester visual browser, blocking phone-width verification
- Steps: Open the playground with the visual browser and attempt to set the viewport to 390x844.
- Expected: The tester session can set the browser viewport to a phone size as the story requires.
- Actual: Only navigate/text/screenshot/click/type/key/scroll/back/upload tools exist; no resize or viewport control is available, the viewport stayed 1280x720, and the phone-width layout criteria of steps 1-4 could not be exercised. This is a tester tooling/configuration gap rather than an observed product defect.

## Improvements
- Add a viewport-setting capability to the visual browser toolset (or configure the tester session per story) so phone-width stories can actually run at 390x844.
- At the observed desktop width, the Toggles and Scenarios headings sit directly against their Pause/Reset buttons; if the panel becomes narrower, confirm the labels keep their spacing as the story expects.

## What works well
- Pause/Play toggling correctly switches the scene between still and running and updates the button label.
- Reset rebuilt the opening scene with the promised 3 bodies, 60 particles, 104 constraints and a tick near 0.
- The page stayed stable with no layout shift or scroll change across Pause, Play and Reset at the tested viewport.
- All five sections and complete single-line counter rows were visible and Pause/Reset stayed fully inside the panel at the tested viewport.
