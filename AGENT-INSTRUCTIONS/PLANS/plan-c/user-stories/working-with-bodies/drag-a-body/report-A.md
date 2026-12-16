# Report A: working-with-bodies/drag-a-body

## Steps and results
- Step: Open the playground at http://127.0.0.1:8911/ in a fresh tab/session.
  Result: pass
  Actual: The page loaded running immediately: header counters showed e.g. "tick 501 bodies 3 particles 60 constraints 104", a pinned cloth patch was visible upper-left, and three white circles rested at the floor at the bottom.
- Step: Select the Drag tool from the header tool buttons.
  Result: pass
  Actual: Clicked the "Drag" button (e1 at 466,10 initially). The button was clickable and the page stayed on the same playground. No visible selected/active highlighting of the Drag button was apparent in screenshots afterwards.
- Step: Pause the simulation to locate a circle precisely, then resume.
  Result: pass
  Actual: Clicking "Pause" changed it to "Play" and froze the tick counter; clicking "Play" changed it back to "Pause" and the tick counter advanced again (e.g. tick 3451, then 4426).
- Step: Take hold of one circle with the Drag tool, pull it to a new place while holding the pointer down, and let go.
  Result: fail
  Actual: Could not complete or verify this interaction with the provided visual-browser tools. A point click on the large right-hand circle (approx. 418,700) followed by a point click at an empty target location (800,350) left the circle exactly where it was at the floor in a subsequent screenshot. The click tool performs a press-and-release at a single point; there is no pointer-down/hold, pointer-move-while-held, or drag tool available to this tester, so a held pull cannot be expressed. This is recorded as unverifiable with the given tools rather than as a confirmed product defect.

## Bugs
### Drag-a-body interaction cannot be performed or verified with the provided browser tools
- Steps: Select Drag; point-click the settled circle at approx. (418,700); then point-click a new location at (800,350); screenshot.
- Expected: While Drag is selected, pressing on a circle, moving with the pointer held down, and releasing should pull that circle to the new place.
- Actual: The circle did not move (still resting at the floor, same position in screenshots before and after). Each point click releases immediately, and no tool offers pointer-down/move/up, so the hold-and-pull gesture the story requires cannot be carried out at all. A drag-capable tester tool (or a B-version step expressed in available actions) is needed before this story can pass or fail on product behaviour.

## Improvements
- Give the Drag tool (and other tools) a visible selected/active state; in screenshots the Drag button looked identical before and after selection, so a user cannot tell which tool is armed.
- Settled circles at the floor appear half-clipped by the floor line/viewport bottom (only the upper half of each resting circle is visible). This makes resting bodies hard to see fully and harder to grab precisely; the floor/camera framing should show resting bodies in full.
- The tester browser should support pointer drag (down at a point, move, up) so canvas-drag stories like this one can be exercised end to end.

## What works well
- Fresh load matches the story's starting context: circles, a cloth patch, and a header with counters and tool buttons are present without any setup.
- Pause/Play toggling works and visibly freezes/resumes the simulation (button label switches Pause/Play and the tick counter stops/advances).
