# Report B: opening-scene/opening-scene-on-a-phone

## Steps and results
- Step: 1. Open the playground in a phone-width window (about 390px wide) and leave it untouched; expected whole page fits without horizontal scrolling, counters/controls visible and readable, stage fully on screen.
  Result: fail
  Actual: The tester browser viewport was fixed at 1280x720 in every snapshot (`viewport 1280x720`) and no resize tool is provided, so a ~390px phone-width window could not be created or verified. At 1280px the page fits with no horizontal scroll, but the phone-width condition in this step was not testable. This is a test-configuration gap, recorded rather than reported as a product pass.

- Step: 2. Watch the opening scene for the first few seconds; expected circles visible in the air dropping toward the bottom, none cut off or hidden behind top controls.
  Result: fail
  Actual: On first load the first screenshot already showed `tick 951` with all three circles resting on the floor; after a reload the first screenshot already showed `tick 501` with the circles on the floor. The initial drop in the air was not observed in any screenshot (the simulation had already settled by the time a screenshot returned). The circles were fully on screen and not cut off at desktop width, but the dropping phase could not be confirmed.

- Step: 3. Keep watching until circles reach the bottom, then several more seconds; expected each lands on the visible floor and stops completely, with no sinking, endless bouncing or jitter.
  Result: pass
  Actual: Repeated screenshots across ticks 501, 532, 855 and 951 showed the three white circles in identical positions sitting on the visible floor line at the bottom of the stage. No sinking through the floor, bouncing or jitter was observed. (Verified at 1280px width; see Step 1 for the phone-width limitation.)

- Step: 4. Read the counters while the scene settles and check controls are reachable; expected tick/bodies/particles/constraints readable without overlap, tick advancing, Pause and Reset visible and tappable in the narrow width.
  Result: fail
  Actual: At 1280px the counters read `tick <n> bodies 3 particles 60 constraints 104` with no overlap/clipping, and the tick advanced between screenshots (501 -> 855 -> 951). Pause was clickable and toggled to Play, holding the tick at 855; Reset was clickable and restored the scene. However, Pause/Reset sit in a single top row after the counters, ending around x=639 at desktop width; whether they stay visible/tappable at ~390px could not be verified because the viewport could not be resized to phone width.

- Step: 5. Look over the whole page once settled; expected settled circles stay put, layout still fits the phone width, nothing important squeezed off screen.
  Result: fail
  Actual: At desktop width the settled circles stayed put on the floor and nothing was squeezed off screen across several screenshots. The phone-width part of this step could not be verified (viewport fixed at 1280x720, no resize available).

## Bugs
### Phone-width layout could not be verified; tester viewport is fixed at desktop width
- Steps: Open http://127.0.0.1:8912/ in the tester browser and attempt to view it at ~390px wide (Step 1).
- Expected: A phone-width (~390px) view in which the page fits without horizontal scrolling, with counters, Pause/Reset and the full stage visible.
- Actual: Every tester_browser snapshot reported `viewport 1280x720`; no tool is provided to resize the viewport, so the phone-width conditions of Steps 1, 4 (narrow-width reachability) and 5 were untestable in this run. The run configuration needs a phone-width browser context to exercise this story.

### Initial circle drop not observable before settling
- Steps: Reload http://127.0.0.1:8912/ and take the first available screenshot (Step 2).
- Expected: Circles visible in the air dropping toward the floor during the first seconds.
- Actual: The first screenshot after load already showed tick 501 (and 951 on first open) with all circles already resting on the floor; the falling phase was never captured.

## Improvements
- Provide a phone-width (about 390px) viewport in the tester browser configuration so this story's narrow-width expectations can actually be exercised; otherwise phone stories cannot pass or fail on their own terms.
- At desktop width the counters plus Pause/Reset occupy a single row extending to about x=639. If the layout does not wrap or shrink that row at ~390px, Pause/Reset would fall off a phone screen; a wrapping/stacking top bar would remove that risk. (Not confirmed at phone width — see the configuration bug above.)
- A slower initial settle, or screenshots that return sooner after load, would make the opening drop observable for testers.

## What works well
- Circles come to rest on the visible floor and stay exactly in place over many seconds (ticks 501-951), with no sinking, bouncing or jitter.
- Counters (`tick`, `bodies 3`, `particles 60`, `constraints 104`) are readable with no overlap at the tested width, and the tick advances while the scene plays.
- Pause works: it toggles to Play and holds the tick number steady; Reset is present and clickable.
