# Report A: opening-scene/opening-scene-on-a-phone

## Steps and results
- Step: Open http://127.0.0.1:8912/ in a narrow, phone-width window of about 390 pixels, and judge whether the stage, counters and top controls fit
  Result: fail
  Actual: The visual browser provided for this run is fixed at a 1280x720 viewport and offers no resize/phone-emulation control, so a true ~390px-wide opening could not be reproduced. Judging from the measured desktop geometry as a proxy: the top row (counters plus Pause and Reset) spans from x=0 to about x=639, well beyond 390px, and the largest falling circle starts centred around x=420, already past a 390px edge. On a phone these are at serious risk of overflowing off-screen or wrapping awkwardly; this needs a real 390px check to confirm.
- Step: Look at the opening scene and what the circles do
  Result: pass
  Actual: On load the three white circles are at the top of the stage near the cloth patch (counter reads tick advancing, bodies 3, particles 60, constraints 104). Over the following seconds they fall to the floor line at the bottom and settle there, resting on the floor.
- Step: Use the top controls (Pause, then Reset, then resume)
  Result: pass
  Actual: Clicking Pause relabelled the button to Play and froze the tick counter (stayed at 787 across two reads). Clicking Reset while paused returned the scene to tick 0 with the circles back at their starting positions at the top. Clicking Play resumed the simulation and the circles fell and settled on the floor again by tick 414.

## Bugs
### Phone-width layout could not be verified, and desktop geometry projects past 390px
- Steps: Open the playground intending a ~390px-wide window; measure the elements on the 1280px-wide page (top row ends at about x=639; the largest circle is centred around x=420)
- Expected: At ~390px wide, the stage, counters and controls still fit on screen and remain reachable
- Actual: The tester browser viewport is fixed at 1280x720 with no way to resize to 390px, so the phone layout itself was not directly observed. The parts are laid out on a much wider canvas than a phone screen, so unless the page reflows/scales at small widths, the top counters/buttons and at least one circle would fall outside a 390px viewport.

## Improvements
- Make the top bar wrap or shrink at phone widths so the counters and Pause/Reset stay fully on screen and tappable at ~390px.
- Ensure the opening circle positions sit inside a 390px-wide stage (the largest circle's starting position is beyond 390px at desktop scale).
- Give phone visitors a way to hit the controls comfortably: the Pause/Reset buttons are only about 33px tall, small for a thumb.

## What works well
- The opening scene reads clearly: cloth patch, three falling circles and the floor are distinct against the dark stage.
- The circles reliably fall and settle on the floor, and do so again after Reset and resume.
- Pause/Play and Reset give obvious feedback: the button relabels, the tick counter freezes or returns to 0, and the scene visibly resets.
- Counters (tick, bodies, particles, constraints) are legible and update live.
