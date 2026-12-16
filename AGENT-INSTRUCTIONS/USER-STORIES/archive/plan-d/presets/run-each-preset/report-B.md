# Report B: presets/run-each-preset

## Steps and results
- Step: 1. Open the playground and leave the Preset menu showing Opening.
  Result: pass
  Actual: Preset showed "Opening". Counters showed tick 428 rising to 433 on the next read, 3 bodies, 60 particles and 104 constraints. Screenshot showed a cloth patch near the top and white circles that had fallen to the bottom.
- Step: 2. Choose Cloth Drape from the Preset menu and watch the scene for a few seconds.
  Result: pass
  Actual: Preset showed "Cloth Drape". Screenshot showed a wider cloth patch with circles fallen below it. Counters showed 6 bodies, 112 particles and 202 constraints; tick rose from 1020 to 1335 between reads.
- Step: 3. Choose Rope Drop from the Preset menu and watch the scene for a few seconds.
  Result: pass
  Actual: Preset showed "Rope Drop". Screenshot showed a narrow hanging rope/ladder-like patch with circles below/beside it. Counters showed 5 bodies, 32 particles and 46 constraints; tick rose from 443 to 743.
- Step: 4. Choose Ball Rain from the Preset menu and watch the scene for a few seconds.
  Result: pass
  Actual: Preset showed "Ball Rain". Counters showed 60 bodies, 0 particles and 0 constraints; tick rose from 537 to 811. By the screenshot the circles had fallen and settled along the bottom across the width, rather than still being scattered in the upper part.
- Step: 5. Choose Stack Corner from the Preset menu and watch the scene for a few seconds.
  Result: fail
  Actual: Counters and tick matched (30 bodies, 0 particles, tick 452 rising to 691 and later 1430), but the visual did not match "a block of circles stacked in a lower corner". Screenshots showed only about six white circles in a single row, partly cut off at the very bottom-left edge; no visible block/stack of 30 circles was seen, even after scrolling.
- Step: 6. Choose Stress from the Preset menu and watch the scene for a few seconds.
  Result: fail
  Actual: Counters and tick matched (2000 bodies, 0 particles; tick 484 rising to 688) and the panel remained responsive — clicking Pause changed it to Play under Stress. However the visual did not match "a dense crowd of circles filling much of the playground": the screenshot showed only a thin, irregular white strip along the very bottom edge, not a crowd filling much of the playground.
- Step: 7. Choose Opening again from the Preset menu.
  Result: pass
  Actual: Preset returned to Opening with counters back to 3 bodies, 60 particles and 104 constraints. Note: at the moment of switching the scene was paused (tick 0, Play shown) because I had clicked Pause during Step 6 to check responsiveness; after clicking Play, tick rose to 477, confirming the Opening scene runs again.

## Bugs
### Stack Corner does not visibly show a stacked block
- Steps: Choose Stack Corner, wait a few seconds, screenshot.
- Expected: A block of circles stacked in a lower corner, with 30 bodies and 0 particles and tick rising as the stack settles.
- Actual: Counters were correct (30 bodies, 0 particles) and tick rose, but only about six circles were visible in one row partly cut off at the bottom-left edge; the remaining bodies did not form a visible block.

### Stress does not visibly fill much of the playground
- Steps: Choose Stress, wait a few seconds, screenshot.
- Expected: A dense crowd of circles filling much of the playground, with 2000 bodies and tick rising while animated and responsive.
- Actual: Counters were correct (2000 bodies, tick rising, Pause button responded), but visually only a thin white strip was visible along the bottom edge; the crowd did not fill much of the playground in the screenshot.

## Improvements
- Make settled bodies in Stack Corner and Stress clearly visible above the ground line / within the viewport, so the stacked block and dense crowd match their descriptions at the test viewport size.

## What works well
- Every preset switch updated the Preset menu label and the body/particle/constraint counters exactly as expected: Opening 3/60/104, Cloth Drape 6/112, Rope Drop 5/32, Ball Rain 60/0, Stack Corner 30/0, Stress 2000, and Opening again 3/60/104.
- Tick kept rising in every preset while it was running.
- Panel controls remained responsive under Stress (Pause changed to Play).
