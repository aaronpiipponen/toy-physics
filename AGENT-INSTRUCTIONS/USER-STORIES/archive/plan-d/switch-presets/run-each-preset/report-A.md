# Report A: switch-presets/run-each-preset

## Steps and results
- Step: Open http://127.0.0.1:8912/ in the browser and read the initial state.
  Result: pass
  Actual: Page title "Physics playground". Toolbar shows Pause, Preset selector set to "Opening", Reset, Replay, Save/Saved slots/Load/Export/Import controls. Readout shows "tick 512 bodies 3 particles 60 constraints 104". Canvas shows a 6x10 cloth grid pinned along its top row (upper left) and three white circles resting along the bottom edge.
- Step: Confirm the Opening scene keeps running.
  Result: pass
  Actual: Tick advanced (512 -> 2228) across screenshots; cloth and ball positions shifted slightly between shots.
- Step: Open the Preset selector and choose "Cloth drape" (ArrowDown, Enter).
  Result: pass
  Actual: Readout changed to "tick 452 bodies 0 particles 96 constraints 172". Canvas showed a larger 8x12 cloth grid pinned along the top row at upper left. Between tick 452 and tick 865 the cloth visibly sagged (lower edge moved down), so the scene builds and animates.
- Step: Choose "Rope drop" in the Preset selector.
  Result: pass
  Actual: Readout changed to "tick 520 bodies 0 particles 18 constraints 17". Canvas showed a rope of 18 particles pinned at the top left (around x=128, y=185) hanging vertically down to about y=430. Between tick 520 and tick 760 the rope looked unchanged (already at rest), but the scene built correctly and the world kept stepping.
- Step: Choose "Ball rain" in the Preset selector.
  Result: pass
  Actual: Readout changed to "tick 520 bodies 24 particles 0 constraints 0". Canvas showed 24 white circles scattered/resting along the bottom edge. Between tick 520 and tick 1971 several balls changed position (settling/rolling), so the scene builds and animates.
- Step: Choose "Stack corner" in the Preset selector.
  Result: fail
  Actual: Readout changed to "tick 446 bodies 8 particles 0 constraints 0", but the canvas showed only a single white circle at the extreme bottom-left corner (partly cut by the left/bottom edge). The other 7 bodies were nowhere on the canvas. Same result after waiting (tick 753), after switching away and back (tick 487), and after pressing Reset (tick 520).
- Step: Choose "Stress" in the Preset selector.
  Result: fail
  Actual: Readout changed to "tick 544 bodies 2000 particles 0 constraints 0", but the canvas was completely blank. Same result at tick 885 and after pressing Reset (tick 671): no visible bodies and no visible motion.

## Bugs
### Stress preset renders nothing
- Steps: Open the page, open the Preset selector, choose "Stress" (End, Enter), optionally press Reset and wait.
- Expected: The Stress preset builds a scene of 2000 bodies and animates it on the canvas.
- Actual: The readout reports bodies 2000 (particles 0, constraints 0) and tick advances, but the canvas is completely blank at every screenshot and after Reset; none of the 2000 bodies is drawn or moves visibly.

### Stack corner shows only one of eight bodies
- Steps: Open the page, open the Preset selector, choose "Stack corner" (or press Reset while it is selected) and wait several seconds.
- Expected: All 8 bodies of the Stack corner preset are visible stacked in the bottom-left corner and animating.
- Actual: Only one white circle is drawn at the bottom-left corner (touching the left and bottom edges); the other 7 bodies are not visible anywhere in the viewport, before or after Reset and as ticks advance.

## Improvements
- The Preset select changes width with the selected option's text ("Stack corner" vs "Stress" vs "Opening"), which shifts the whole toolbar (Pause moved between x=466 and x=439) every time the preset changes. A fixed width would keep the controls from jumping under the pointer.
- In Ball rain and Opening the resting balls sit tangent to the very bottom edge of the viewport with no floor line, so they look cropped at the page edge. Drawing a floor/ground line or leaving a bottom margin would make it obvious they have landed.
- The story describes a "Readout" and a "Scenarios section in the control panel"; on the page the counters and Preset/Reset controls are unlabeled items in the top row. Visible section labels would match the described layout.

## What works well
- The Preset selector starts on "Opening", as the story says.
- Switching presets replaces the scene and updates the readout counts correctly for each preset (Opening 3/60/104, Cloth drape 0/96/172, Rope drop 0/18/17, Ball rain 24/0/0, Stack corner 8/0/0, Stress 2000/0/0).
- Opening, Cloth drape, Rope drop and Ball rain each build a distinct, recognizable scene and the world keeps stepping and animating.
- Reset rebuilds the currently selected preset and restarts the tick counter.
