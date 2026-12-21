# Report A: change-the-view/hide-and-show-the-stats-readout

## Steps and results
- Step: Open http://127.0.0.1:8911/ at the browser's fixed 1280x720 viewport and read the stats readout.
  Result: pass
  Actual: The page shows the readout above the canvas at top-left: "tick 537 bodies 3 particles 60 constraints 104". A later screenshot shows "tick 2243", confirming the scene is running. The readout sits in the same wrapping flow as the controls (when its width grows, "Collision shapes" wraps from the first row to the second).

- Step: Hide the readout at phone width using the Stats toggle.
  Result: not verified (tool limitation)
  Actual: The browser tools expose only a fixed 1280x720 viewport with no resize or device-emulation control; pressing `Control+=` did not change the layout width. I could not reach phone width, so the phone-width layout was not tested. All toggle checks below were performed at 1280x720. This is a gap in the test tooling, not an observed product fault.

- Step: Click Stats at 1280x720 and check the readout and the rest of the controls.
  Result: pass
  Actual: The readout text disappears (blank space remains where it was). Every control (Drag, Add body, Add cloth, Erase, Pause, Trails, Collision shapes, Stats, Reset, Pan left/right/up/down, Zoom in/out) keeps exactly the same position and size: Drag (475,10), Add body (560,10), Add cloth (683,10), Erase (816,10), Pause (910,10), Trails (1004,10), Collision shapes (14,51), Stats (214,51), Reset (308,51), Pan left (402,51), Pan right (526,51), Pan up (658,51), Pan down (762,51), Zoom in (885,51), Zoom out (999,51). The cloth patch on the canvas is still rendered.

- Step: Confirm the scene keeps running while the readout is hidden, then click Stats again to show it.
  Result: pass
  Actual: Before hiding, the readout showed tick 2243; after re-showing it showed tick 5929 with bodies 3, particles 60, constraints 104. The tick advanced by 3686 while hidden, so the simulation kept running. The readout returns in the same place with no change to any control position/size.

- Step: Pause the scene, hide and re-show the readout, then resume.
  Result: pass
  Actual: After Pause, the readout showed tick 8501 and the button label changed to "Play". Hiding and re-showing kept the readout at tick 8501 (numbers stay frozen while paused), and all controls stayed in place. After Play, the next screenshot showed tick 9075, so the scene resumed.

## Improvements
- The Stats button shows no visible on/off (pressed) state and no accessibility pressed state is exposed to the page text: the button is identical whether the readout is shown or hidden. A user cannot tell from the button itself whether stats are currently hidden. Observed only as the absence of a visual/state difference; ARIA state could not be inspected from the available tools.
- The tester's browser has no viewport resize or device emulation. Without it, stories that name a specific viewport (here, phone width) cannot be verified, including whether the preserved readout space and control wrapping behave correctly when the controls wrap onto many rows. Add a viewport/device-size capability to the tester tools.

## What works well
- Hiding the readout removes only its text, leaving the space it occupied intact and keeping all controls at identical coordinates at 1280x720.
- The scene continues to advance ticks while the readout is hidden (2243 -> 5929).
- Showing the readout again restores it in place with up-to-date counters.
- While paused, hide/show leaves the tick frozen at the paused value; resuming continues from there.
