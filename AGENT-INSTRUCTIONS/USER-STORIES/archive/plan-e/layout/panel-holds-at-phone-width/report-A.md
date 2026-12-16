# Report A: layout/panel-holds-at-phone-width

## Steps and results
- Step: Open the playground at http://127.0.0.1:8912/ on a phone-sized screen and judge whether the side panel (counters, Pause, Reset) stays grouped and readable, the scene remains the main thing on screen, and nothing overflows, collides or is squeezed out.
  Result: fail — the phone-width condition could not be reproduced with the provided browser
  Actual: The visual browser reports a fixed viewport of 1280x720 ("viewport 1280x720", "Scroll: 0 of 720") and provides no viewport-resize tool, so the page could only be inspected at desktop width. Phone-width behaviour (narrowing, stacking, or panel shrinkage) is therefore unverified, not confirmed.
- Step: At the available 1280x720 width, inspect the panel/scene pairing in a screenshot and page text.
  Result: pass
  Actual: The left panel is a distinct grouped column (~240px of 1280px, about 19% of the width) holding, in order, "Counters" (tick, step, fps, bodies, particles, constraints), a divider, "Simulation", then Pause and Reset stacked. The animated scene (cloth grid top-left of the canvas, bodies at the bottom) occupies the remaining ~81% and is plainly the main area. No horizontal overflow, overlap, or squeezed text was seen; the document height equals the viewport height (720 of 720, scroll 0). Note: in the annotated screenshot the pink tester labels e1/e2 partly cover the Pause button's top edge and read over "Simulation"; those labels are the tester's annotations, not page content, and the page text lists the heading and buttons intact.
- Step: Use the panel controls as a phone user would: tap Pause, then tap again, then Reset.
  Result: pass
  Actual: Pause changed to "Play", tapping again restored "Pause", and Reset re-ran the scene (tick continued from a reset state) with Pause/Reset still visible, full panel width, and unobscured at (14,229) 211x40 and (14,277) 211x40 respectively.

## Bugs
### Phone-width layout cannot be exercised in the test browser
- Steps: Open http://127.0.0.1:8912/ and try to set a phone-sized viewport (e.g. ~390px wide).
  Result: fail
- Expected: A way to view the page at phone width so the story's goal — panel grouped and readable, scene dominant, no overflow/collision/squeeze — can be judged at that width.
- Actual: The browser is fixed at 1280x720 with no resize/emulation tool among the provided tools. This is a test-harness/configuration gap: no conclusion about behaviour at phone width can be drawn from this run, and the ~240px panel seen at desktop width would, if it did not shrink or stack, dominate a phone screen — but whether it does shrink/stack was not observable.

## Improvements
- Give the tester browser a viewport-size control (or a phone-emulation preset) so responsive story checks like this one can actually be run at the widths they name.
- If a phone-width check is expected to pass, the panel should visibly shrink, move above/below the scene, or otherwise give the scene most of the screen at ~390px while keeping counters and Pause/Reset grouped — this needs a re-run once phone width is reachable.

## What works well
- At desktop width the panel is cleanly grouped: counters under "Counters", controls under "Simulation", separated by a divider, all left-aligned in one column.
- The scene dominates the screen; the panel takes roughly a fifth of the width and nothing in it is clipped or squeezed.
- Pause/Play toggles correctly and Reset works, with the buttons large (211x40) and easy to hit.
