# Report A: opening-circles/circles-stay-visible-in-the-playground

## Steps and results
- Step: Opened http://127.0.0.1:8911/ in a fresh browser context at a 1280x720 desktop viewport and took a screenshot.
  Result: pass
  Actual: The page loaded directly with no scrolling needed. A header row at the top showed the counters (`tick`, `bodies 3`, `particles 60`, `constraints 104`) with Pause and Reset buttons, and a large dark playground area filled the rest of the window down to a floor line at the bottom edge.
- Step: Paused the simulation, pressed Reset, and screenshotted the opening arrangement at tick 0 to see the three starting circles.
  Result: pass
  Actual: All three circles were visible in the upper part of the playground, below and not hidden behind the header. They were complete, round, white on the dark background, and easy to tell apart by size (roughly 30px, 40px and 50px across). One overlapped the cloth grid but remained clearly visible.
- Step: Resumed play and observed the circles falling, then screenshotted them at rest on the floor (paused at e.g. tick 1972).
  Result: fail
  Actual: The circles came to rest along the floor line, but their bottoms were cut off flat by that line at the very bottom edge of the viewport. At rest they were no longer complete circles — a bottom segment of each circle was missing/clipped, most noticeably on the medium and large circles. This was stable across repeated screenshots.
- Step: Tried to scroll the page down to check for any playground area below the viewport.
  Result: pass
  Actual: The document is exactly one viewport tall (720px) and does not scroll; the floor line sits at the last pixel row of the window, with no margin below it.

## Bugs
### Resting circles are clipped flat at the floor / bottom edge
- Steps: Open the playground, let the three circles fall to the floor, and screenshot them at rest (verified paused at tick 528 and again at tick 1972).
- Expected: Each circle rests fully visible as a complete circle sitting on the floor, per the story's requirement that the circles be "clear and complete while they fall and while they rest" and that nothing important be "pushed off the edge".
- Actual: At rest every circle's bottom is sliced off by the floor line, which lies at the extreme bottom edge of the viewport with no space below it. The resting shapes look like circles with a flat bottom segment missing (visible height is noticeably less than their full diameter seen at tick 0), so the circles are not complete while at rest.

## Improvements
- Raise the floor a clear margin above the bottom edge of the window (and/or rest circles exactly tangent to it) so the whole circle is on screen at rest — rest contact would then read as a clean tangent point instead of a cut-off segment.
- Consider making the floor itself slightly more prominent than a 1–2px line at the window edge, so where bodies land is easy to see at a glance.

## What works well
- The opening scene at desktop size is immediately legible: header counters and buttons across the top, and one large dark playground area filling the rest of the window, with no scrolling needed.
- At tick 0 all three starting circles are fully inside the playground, below the header, complete and round, with enough size and contrast (white on dark) to make out even the smallest (~30px) one.
- The circles remain clearly visible and distinguishable while falling, and settle stably on the floor without leaving the visible area sideways.
