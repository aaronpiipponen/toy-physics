# Report B: change-the-view/show-and-hide-trails

## Steps and results
- Step: Set the viewport to a phone size (about 390x844) and open http://127.0.0.1:8911/.
  Result: fail
  Actual: The tester browser had no viewport-size control and opened at 1280x720, so the phone-sized layout could not be tested. At 1280x720 the page loaded with the readout (`tick 633 bodies 3 particles 60 constraints 104`) and the Drag/Add body/Add cloth/Erase/Pause/Trails, Collision shapes/Stats/Reset, Pan and Zoom controls above the canvas; the cloth patch and three solid circles were visible (the circles sat at the bottom edge and were partly clipped by the 720px height).
- Step: Let the scene run for a few seconds, then click the Trails button.
  Result: fail
  Actual: The tick number kept advancing (633 -> 1040 -> 2533 -> 3589 across screenshots), but no coloured trails appeared behind the cloth dots or along the circles' paths. In every screenshot the cloth patch stayed at the same pixels and the circles stayed in the same resting spots.
- Step: Watch the canvas for two or three more seconds.
  Result: fail
  Actual: Screenshots at ticks 2533 and 3589 showed no trails at all and no change in the cloth grid or circle positions, so the trails were not visible to update with motion.
- Step: Click the Trails button again.
  Result: fail
  Actual: The cloth dots, constraint lines and solid circles remained visible and the tick number kept advancing (3589 -> 6271), but there were no trails before or after the click, so their simultaneous disappearance could not be observed.
- Step: Wait a couple of seconds, then click the Trails button once more.
  Result: fail
  Actual: At tick 8411 the Trails button was clicked again (with a zoom-out showing the full floor line and all three circles at rest); screenshots at ticks 8411 and 11051 showed no trails reappearing behind any item. The button toggled without error and the tick kept advancing, but the canvas content stayed static with no trails in either toggle state.

## Bugs
### Trails never appear and the default scene's cloth and circles do not move
- Steps: Open http://127.0.0.1:8911/, wait a few seconds (tick ~633 to ~1040), click Trails, take screenshots over further ~1500 ticks; click Trails again and observe; zoom out (Zoom out) and click Trails once more, then take screenshots around ticks 8411 and 11051.
- Expected: Thin coloured trails appear behind the moving cloth dots and along the paths the circles have taken, follow curved/swaying motion, update as items move, vanish at once on the second click, and reappear on the third click.
- Actual: The cloth patch (60 particles, 104 constraints) and the three circles stay pixel-stationary across thousands of ticks, and no coloured trail pixels are drawn in either Trails state. The tick counter advances normally and the rest of the scene renders unchanged.

## Ambiguities / configuration gaps
- The story's step 1 asks for a phone viewport (~390x844), but the tester browser here is fixed at 1280x720 and exposes no viewport tool. All observations above are at 1280x720.
- The Trails button gives no visible pressed/active feedback in screenshots or snapshots (page body has no text), so its toggle state could not be read directly from the UI; however, the canvas showed no trails in any of the observed states.
- "Add body" button clicks did not change the body count (stayed 3), which appears to be a tool-selection button that expects a canvas click; a canvas-only point click could not be issued with the available browser tools because the click tool required a snapshot ref.

## Improvements
- Make Trails expose its on/off state visibly on the button (e.g. a pressed/highlighted style) so the toggle is verifiable from the UI.
- Provide some visible motion in the default scene (swaying cloth or rolling circles) so the trails feature has something to show.

## What works well
- The page loads from the configured address with the readout and all tool/toggle/scenario/camera controls above the canvas.
- The cloth patch and three solid circles render and remain visible.
- The tick number advances continuously, and clicking Trails, Stats, Reset and Zoom out never froze or errored the page; Reset restored the default scene and Zoom out revealed the floor line with the circles resting on it.
