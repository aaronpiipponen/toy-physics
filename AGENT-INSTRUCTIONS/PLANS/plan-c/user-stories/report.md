# User test: plan-c

## Coverage
| Story | A | B |
|---|---|---|
| change-the-view/hide-and-show-the-stats-readout | pass | fail |
| change-the-view/pan-and-zoom-the-view | fail | fail |
| change-the-view/show-and-hide-collision-shapes | fail | fail |
| change-the-view/show-and-hide-trails | pass | fail |
| control-playback/read-moving-counters | pass | pass |
| use-the-tools/add-and-erase-a-body | pass | fail |
| use-the-tools/add-cloth-and-erase-a-particle | pass | fail |
| use-the-tools/drag-a-body | fail | fail |
| use-the-tools/use-the-keyboard-tools | fail | pass |

## Problems
### P1 Control bar reflows when the tick readout width changes
- Story: change-the-view/hide-and-show-the-stats-readout (B)
- Steps: Open the page and note Drag at x=466 while tick is 779 (3 digits); let the tick reach 4187/6621 (4 digits) after hiding and re-showing Stats; also Pause at tick 1659 and click Reset. (Same problem reported in change-the-view/pan-and-zoom-the-view (B) and use-the-tools/use-the-keyboard-tools (A).)
- Expected: The toolbar buttons (Drag, Add body, Add cloth, Erase, Pause, Trails) stay at fixed positions and the controls stay stable above the canvas while the readout updates or resets.
- Actual: The first row shifts horizontally by roughly one character width per digit change (Drag 466 -> 475 -> 484, Trails 995 -> 1004 -> 1013). When the readout changes from `tick 1659 ...` to `tick 0 ...`, buttons shift left and `Collision shapes` jumps from the second row to the first (Reset x=308 -> 108, Pan left x=402 -> 202).
- Kind: ui-interactive
- Status: candidate

### P2 Add body click does not add a body
- Story: change-the-view/show-and-hide-collision-shapes (A)
- Steps: With the simulation paused at tick 0 (also seen while playing), click "Add body".
- Expected: A new solid body appears and the HUD "bodies" count increases from 3 to 4.
- Actual: The HUD stays at "bodies 3" and no new circle is visible; the click is delivered to the button.
- Kind: non-interactive
- Status: candidate

### P3 Default view clips the floor line and settled circles at 1280x720
- Story: change-the-view/show-and-hide-collision-shapes (B)
- Steps: Open http://127.0.0.1:8911/ at the default 1280x720 viewport and let the three solid circles settle at the bottom (or click Reset and wait). (Same observation noted in change-the-view/pan-and-zoom-the-view (B) and change-the-view/show-and-hide-trails (B).)
- Expected: The three settled circles and the floor line are fully visible on the canvas at the default camera without zooming out.
- Actual: The floor sits at the bottom edge of the page and the resting circles are cut roughly in half by the viewport bottom; their outlines are only visible on the top arcs. Zooming out once reveals them fully.
- Kind: ui-interactive
- Status: candidate

### P4 Trails never appear and the default scene's cloth and circles do not move
- Story: change-the-view/show-and-hide-trails (B)
- Steps: Open http://127.0.0.1:8911/, let the tick advance (~633 to ~1040), click Trails, take screenshots over further ~1500 ticks; click Trails again and observe; zoom out and click Trails once more, then take screenshots around ticks 8411 and 11051.
- Expected: Thin coloured trails appear behind the moving cloth dots and along the paths the circles have taken, update as items move, vanish at once on the second click, and reappear on the third click.
- Actual: The cloth patch (60 particles, 104 constraints) and the three circles stay pixel-stationary across thousands of ticks, and no coloured trail pixels are drawn in either Trails state. The tick counter advances normally and the rest of the scene renders unchanged.
- Kind: non-interactive
- Status: candidate

### P5 New cloth patch never drops or sways after resuming
- Story: use-the-tools/add-cloth-and-erase-a-particle (B)
- Steps: Click Pause; click Add cloth; press an open spot at (660,125); click Play; watch the 4x3 patch over many ticks (1778 to 17487); then click Pause, click Erase, press the bottom-left corner dot at (661,165), and click Play to resume.
- Expected: The patch hangs from its fixed top row, drops and sways under its own weight while its lines stay connected; after the erase step the remaining patch keeps moving.
- Actual: The patch remains pixel-identical to its initial flat 4x3 rectangle for thousands of ticks (no drop, no sag, no sway). After erasing the bottom-left corner dot and resuming, the remaining patch likewise stays completely motionless at its paused positions.
- Kind: non-interactive
- Status: candidate
