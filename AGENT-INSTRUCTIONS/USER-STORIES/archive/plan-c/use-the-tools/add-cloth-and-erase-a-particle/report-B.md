# Report B: use-the-tools/add-cloth-and-erase-a-particle

## Steps and results
- Step: Step 1 - set viewport to ~390x844 and open the configured address.
  Result: pass (with tool gap)
  Actual: The page loaded with the readout, tool buttons and toggles above the canvas. The existing 10x6 cloth patch and three solid circles were visible. Readout: bodies 3, particles 60, constraints 104 (tick 519). Ambiguity: no provided tester tool can set the browser viewport; the tester browser opened at 1280x720 and I could not reach the phone size (390x844), so layout was verified at 1280x720 only.
- Step: Step 2 - click Pause, click Add cloth, press an open upper-middle spot at (660,125).
  Result: pass
  Actual: Pause changed the control to "Play" and the tick stayed at 1778 while editing. After clicking Add cloth and pressing (660,125), a 4-column x 3-row patch appeared with its top-left dot at the pressed point (about 661,126). The top row dots are pinned (yellow/orange) and the scene stayed paused. Particles went 60 -> 72 (+12) and constraints 104 -> 121 (+17), matching 12 dots and 17 grid lines.
- Step: Step 3 - click Play and watch the new patch for several seconds.
  Result: fail
  Actual: Tick advanced (2326, 2659, ..., 7591, 11423) so the scene was unpaused, and particles/constraints stayed 72/121. However the new patch never dropped or swayed: its rows stayed at the exact creation pixel positions (y about 126, 146, 165 at normal zoom) and its spacing stayed identical from tick 1778 through tick 17487, i.e. a perfectly flat, unmoving 4x3 rectangle. A zoomed inspection at tick 17487 confirmed the same flat geometry. The rest of the scene was also visually unchanged (already-settled cloth and resting circles).
- Step: Step 4 - click Pause, click Erase, press the bottom-left corner dot of the new patch at (661,165).
  Result: pass
  Actual: Tick stayed at 11423. Particles went 72 -> 71 (-1) and constraints 121 -> 119 (-2, the two lines attached to that corner dot: vertical to the dot above and horizontal to the bottom-row neighbour). The bottom-left dot and those two lines disappeared; the remaining dots and lines stayed, and bodies stayed 3.
- Step: Step 5 - click Play to resume.
  Result: fail
  Actual: Counters stayed at 71 particles / 119 constraints and tick advanced, and the erased bottom-left dot and its two lines did not reappear. But the remaining patch did not move at all; its remaining dots stayed at the exact paused pixel positions through ticks 11955, 13235, 15853 and 17487 (verified zoomed at 17487). Expected it to keep moving; observed it fully static.
- Step: Step 6 - with Erase still selected, press empty canvas at (950,400).
  Result: pass
  Actual: Nothing was erased; particles stayed 71, constraints 119, bodies 3, while tick advanced to 13235.

## Bugs
### New cloth patch never drops or sways after resuming
- Steps: Click Pause; click Add cloth; press an open spot at (660,125); click Play; watch the 4x3 patch over many ticks (observed ticks 1778 to 17487).
- Expected: The patch hangs from its fixed top row, drops and sways under its own weight while its lines stay connected; after the erase step, the remaining patch keeps moving.
- Actual: The patch remains pixel-identical to its initial flat 4x3 rectangle for thousands of ticks (no drop, no sag, no sway). After erasing the bottom-left corner dot and resuming, the remaining patch likewise stays completely motionless at its paused positions.

## Improvements
- The tester browser tools offer no way to resize the viewport, so the phone-size (390x844) part of Step 1 could not be exercised; a viewport control would let phone-layout stories be verified as written.
- Consider giving freshly added cloth some slack, lower constraint stiffness, or an initial settling motion so a pinned patch actually drapes/swings under gravity as the story describes instead of holding its exact created geometry.

## What works well
- Add cloth created exactly a 4x3 patch with the top-left dot at the pressed point, pinned top row, +12 particles and +17 constraints, with the tick frozen while paused.
- Erase on a bottom-row corner dot removed exactly that dot and its 2 attached lines: particles -1, constraints -2, all other dots, lines and bodies unchanged.
- Erase on empty canvas did nothing and left the counters unchanged.
- Pause/Play toggling was reliable: the tick stayed constant while paused and advanced immediately when resumed; erased dots and lines did not return after resuming.
