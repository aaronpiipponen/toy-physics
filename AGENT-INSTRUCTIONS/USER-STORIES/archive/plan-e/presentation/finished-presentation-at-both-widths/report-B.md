# Report B: presentation/finished-presentation-at-both-widths

## Steps and results
- Step: 1. Set browser to about 960x540 and open the playground; expect balanced layout, scene largest, panel clearly separate.
  Result: fail
  Actual: The test browser viewport is fixed at 1280x720 and no resize tool is provided, so 960x540 could not be set. At 1280x720 the layout is balanced: a narrow left side panel (about 240px) is clearly separated by a vertical rule from the much larger scene canvas on the right.
- Step: 2. Take in the whole page at desktop size; expect coherent spacing/alignment/colours, counters as one tidy group, controls as their own group, scene readable with floor, cloth and falling bodies distinguishable.
  Result: pass
  Actual: Counters (tick, step, fps, bodies, particles, constraints) form one tidy left-aligned group under "Counters"; "Simulation" controls (Pause, Reset) form a separate group below a divider. The pinned purple cloth grid, white falling/resting bodies and the floor line at the bottom of the scene are easy to distinguish against the dark background. All labels are complete and legible with no overlap or clipping at this desktop viewport.
- Step: 3. Hover over Pause and Reset in turn; expect each unpressed button to visibly lighten while hovered.
  Result: pass
  Actual: The tools provide no pure-hover action, so hover was inferred from pointer position retained after clicking each button. After resuming (unpressed "Pause" under the pointer), Pause is visibly lighter slate than the dark Reset beside it. After clicking Reset (pointer on Reset), Reset is likewise lighter slate while Pause shows its pressed colour, confirming the unpressed hover lightening on both controls.
- Step: 4. Click Pause, then hover over it again; expect pressed look retained, and Reset returns the scene to its opening arrangement.
  Result: pass
  Actual: Clicking Pause changes it to "Play" in a distinct bright purple pressed style, and the tick counter freezes (767 on consecutive reads). Clicking Reset returns tick to 0 and puts the three white bodies back at the top in their opening positions around the cloth, while the pressed "Play" style is retained. Clicking Play resumes (button returns to "Pause", tick advances).
- Step: 5. Resize to phone width about 390x844; expect the same coherent arrangement on the narrower screen.
  Result: fail
  Actual: Not executable in this environment: the browser viewport stayed 1280x720 and no resize tool is provided, so the page was never rendered at 390x844. Phone-width layout is therefore unverified, not observed to pass.
- Step: 6. Take in the whole page at phone size; expect readable scene, legible complete counters/labels, no overlap/clipping/misalignment.
  Result: fail
  Actual: Not executable for the same reason as step 5; no phone-size rendering was obtained, so legibility and clipping at 390x844 could not be checked.
- Step: 7. Move pointer over controls at phone size and pause/resume; expect controls to respond as at desktop size with distinguishable pressed/unpressed states.
  Result: fail
  Actual: Pause/resume and pressed/unpressed distinction were verified at desktop size (step 4), but the phone-size portion could not be run because the viewport cannot be resized to 390x844 in this environment.
- Step: 8. Compare the two widths; expect the same finished product at both sizes with no visible defect at either.
  Result: fail
  Actual: Comparison impossible: only the 1280x720 desktop rendering was available. No defect was observed at desktop size, but the phone-width half of the comparison is unverified.

## Bugs
### Phone-width presentation cannot be verified in the test browser
- Steps: Attempt steps 5-8: resize the browser to about 390x844 (and step 1 to 960x540).
- Expected: The tester can set the window to the stated desktop and phone sizes and compare the presentation at both.
- Actual: The visual browser reports a fixed viewport of 1280x720 on every snapshot and provides no resize action, so neither 960x540 nor 390x844 could be rendered. This is a test-configuration gap; it may mask any phone-width defect (crowding, clipping, alignment) that this story exists to catch.

## What works well
- Desktop presentation is coherent: tidy counter group, separate control group, clear panel/scene separation, and a readable scene (cloth grid, white bodies, floor line).
- Unpressed buttons visibly lighten on hover and stand out from their neighbours.
- The pressed Pause/Play button keeps a distinct bright purple look, the tick freezes while paused, and Reset restores the opening arrangement (tick 0, bodies at top).
