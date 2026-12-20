# Report B: opening-scene/phone-width-opening-scene

## Steps and results
- Step: Open the physics playground page in a browser window sized to a phone, about 390 by 844.
  Result: fail (could not perform the phone-width check)
  Actual: The tester browser reported a fixed viewport of 1280x720 and exposed no resize action or permitted CLI command, so I could not set it to 390x844. At 1280x720 the page loaded at http://127.0.0.1:8912/, fit the width with no horizontal scrollbar, kept the readout on one line at the top, and gave the rest of the viewport to the canvas. Phone-width fit was not verifiable.
- Step: Watch the readout for a few seconds.
  Result: fail
  Actual: The readout advanced from `tick 555  bodies 3  particles 60  constraints 104` to `tick 2707  bodies 3  particles 60  constraints 104` and then `tick 3773  bodies 3  particles 60  constraints 104`. Tick increased steadily, but particles read 60 (expected 125) and constraints read 104 (expected 195). All labels and numbers were readable and unclipped at the available 1280x720 viewport.
- Step: Look at the canvas.
  Result: fail
  Actual: Only one cloth patch was visible in the upper-left area, with its top row held by orange pins. There was no second cloth patch, no soft-body ring, and no hanging rope. Three circles were visible near the bottom, but their lower edges were clipped by the 720px viewport height; the rightmost circle was centered around x=420. None of the expected ring or rope appeared anywhere on the canvas.
- Step: Watch the scene for several seconds.
  Result: fail
  Actual: The single cloth patch appeared settled and unchanging across screenshots over several seconds. No ring or rope existed to hang or swing, and the three circles remained at the bottom edge, partly outside the visible viewport. The expected scene motion could therefore not be observed.
- Step: Keep watching the counters while the scene plays.
  Result: fail
  Actual: Tick kept advancing (555 to 2707 to 3773), and the counts stayed fixed, but at 3 bodies, 60 particles and 104 constraints rather than the expected 3, 125 and 195.

## Bugs
### Opening scene is missing expected cloth, ring, rope and expected particle/constraint counts
- Steps: Open http://127.0.0.1:8912/ and observe the readout and canvas for several seconds.
- Expected: Readout shows bodies 3, particles 125 and constraints 195; both cloth patches, the soft-body ring, the hanging rope and all three circles are visible in the canvas.
- Actual: Readout shows bodies 3, particles 60 and constraints 104. Only one cloth patch is present; the ring and hanging rope are absent. The three circles sit at the bottom edge with their lower portions clipped. Observed at the only available viewport, 1280x720; the counts and missing scene objects are visible there, though phone-width layout itself could not be set.

## Improvements
- The tester browser is fixed at 1280x720 with no resize or viewport control, so this phone-width story could not be tested at its required 390x844. Provide a way for the browser tester to set a phone viewport for phone-width stories.
- At 1280x720 the three circles are partly below the bottom edge of the viewport; keeping the full scene within shorter desktop viewports as well would avoid clipped bodies.

## What works well
- The page loaded correctly from the base URL with no horizontal scrollbar at 1280x720.
- The readout labels and numbers were readable on one line, and tick advanced steadily.
- The existing single cloth patch was clearly rendered with its pinned top row visible.
