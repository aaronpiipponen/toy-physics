# Report B: opening-scene/opening-scene-at-phone-width

## Steps and results
- Step 1: Set the browser viewport to 390x844 and open the playground page
  Result: fail (tooling gap; not a product judgement)
  Actual: The tester browser exposes no viewport resize/emulation control, and every page state reported a fixed viewport of 1280x720. I opened http://127.0.0.1:8911/ at 1280x720; the page loaded without error, the readout and Pause/Reset buttons appeared above a canvas filling the rest of the page. Phone-width layout could not be exercised. A `Control+Minus` key press did not change the reported viewport. Ambiguity noted: the story assumes the viewport can be set, but the configured session/tools cannot do it.
- Step 2: Look at the canvas at phone width
  Result: fail (unverified at 390x844; passes at 1280x720)
  Actual: At 1280x720, pausing and then clicking Reset produced the tick-0 opening arrangement: both cloth patches as two separate 9x7 grids of particles and constraint lines (x ~119-374), the soft body as a clear closed hexagonal ring hanging from its top particle (x ~300-330, y ~525-554), and the rope as a chain hanging straight from its top end (x ~67, y ~510-566). All were fully visible and unclipped at 1280x720. However, the third falling circle at tick 0 spans x ~395-441 (center ~420, radius ~21), beyond a 390px-wide canvas, and the header row at tick 0 spans x ~0-620. Whether the renderer scales the world or the header wraps at 390 wide could not be observed; if it does not, items and the readout would clip on the right.
- Step 3: Watch the scene for several seconds
  Result: pass (verified at 1280x720 only)
  Actual: After Play the lower rows of both cloth patches, the soft-body ring and the rope all leaned right toward the wind while their pinned top rows/particles stayed fixed; the three white falling circles dropped and came to rest on the floor at the bottom. This matched the story's expectations at 1280x720; the phone-width view was not reachable.
- Step 4: Check the readout while the scene runs
  Result: pass (verified at 1280x720 only)
  Actual: Readout showed increasing tick values (e.g. 558, 1066, 2454, 3016) with "bodies 3  particles 134  constraints 221" throughout; labels and numbers were readable and not cut off at 1280x720. At tick 0 the readout+buttons row is ~620px wide, so at 390 width it would need to wrap or shrink; not observable here.
- Step 5: Click Pause and then Play
  Result: pass (verified at 1280x720 only)
  Actual: Pause changed the button to "Play" and froze motion and the tick counter at 2454 across two consecutive screenshots. Play resumed both (tick 3016) with all opening items still visible and moving. Note: the button row shifts slightly left/right as the tick digit count changes (e.g. Play at x=484 vs 457), which is cosmetic.
- Step 6: Click Reset
  Result: pass (verified at 1280x720 only)
  Actual: Reset while paused returned exactly to the tick-0 opening arrangement (straight cloth grids, straight rope, hexagonal ring, circles near top). Reset while running restarted the tick counter from a small value (558 seen after tool latency) and the opening items were visible and animating again.

## Bugs
- None confirmed at the available viewport. The phone-width fit of the opening scene and header could not be directly tested.

## Improvements
- Verify/fix fit at 390x844: at tick 0 measured in the 1280x720 session, the rightmost falling circle extends to x ~441 and the readout+Pause/Reset row to x ~620. If the page does not scale the world or wrap the header at phone width, those will overflow/clip. This is a risk noted from measurements, not an observed phone-width failure.
- Provide viewport resize/device emulation for the tester browser (or preconfigure the session viewport per story) so phone-width stories like this can actually be run.

## What works well
- Reset returns deterministically to the opening arrangement; Reset while paused showed tick 0 exactly, making the initial scene inspectable.
- Pause freezes the tick counter and motion exactly; Play resumes both.
- The scene contents match the story at the available width: two cloth grids pinned at the top row, a closed soft-body ring hanging from its top particle, a rope chain hanging from its top end, and three circles that fall and settle on the floor.
- Counter readout is legible and consistent (tick, bodies 3, particles 134, constraints 221).
