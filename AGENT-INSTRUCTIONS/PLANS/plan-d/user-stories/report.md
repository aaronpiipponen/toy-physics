# User test: plan-d

## Coverage
| Story | A | B |
|---|---|---|
| counters/watch-the-counters-move | pass | pass |
| exporting/export-and-import-a-scenario | pass | pass |
| presets/reset-reproduces-selected-preset | pass | pass |
| presets/run-each-preset | fail | fail |
| replay/replay-a-preset-run | pass | pass |
| replay/replay-after-a-load | fail | fail |
| saving/report-a-missing-scenario | pass | pass |
| saving/save-and-load-a-scenario-slot | pass | fail |

## Problems
### P1 Stack Corner does not visibly show a stacked block of its 30 bodies
- Story: presets/run-each-preset (A, B)
- Steps: A: Select "Stack Corner", wait several seconds, screenshot; then click Reset and screenshot again. B: Choose Stack Corner from the Preset menu and watch the scene for a few seconds, taking screenshots.
- Expected: A stack/corner pile visibly containing roughly the 30 bodies reported by the counter; a block of circles stacked in a lower corner, with 30 bodies and 0 particles and tick rising as the stack settles.
- Actual: A: Counters read bodies 30, but only about five balls in a single row at the bottom-left corner were visible in both captures; the rest of the counted bodies were not discernible on screen (overlapping, off-screen, or below the floor line). B: Counters and tick matched (30 bodies, 0 particles, tick 452 rising to 691 and later 1430), but screenshots showed only about six white circles in a single row, partly cut off at the very bottom-left edge; no visible block/stack of 30 circles was seen, even after scrolling.
- Kind: ui-interactive
- Status: candidate

### P2 Stress does not visibly fill much of the playground
- Story: presets/run-each-preset (B)
- Steps: Choose Stress from the Preset menu and watch the scene for a few seconds, taking screenshots.
- Expected: A dense crowd of circles filling much of the playground, with 2000 bodies and tick rising while animated and responsive.
- Actual: Counters and tick matched (2000 bodies, 0 particles; tick 484 rising to 688) and the panel remained responsive — clicking Pause changed it to Play under Stress — but the screenshot showed only a thin, irregular white strip along the very bottom edge, not a crowd filling much of the playground.
- Kind: ui-interactive
- Status: candidate

### P3 Replay after a load could not be checked through Import in variant A
- Story: replay/replay-after-a-load (A)
- Steps: Click Export (`exported scenario` notice), then try to bring the scene back through the Import file input to check the same Replay refusal after Import.
- Expected: The same Replay refusal after Import could be verified.
- Actual: No context/uploadable file is named in the story prompt, and the upload tool refused `ReplayAfterLoadTest.json` with `"ReplayAfterLoadTest.json" is not one of the story's context files, and the story has none`. The exported download is not available to the tester as an uploadable story file, so the Import half of the goal could not be verified here. Recorded by the tester as a run-configuration gap, not observed product behavior.
- Kind: non-interactive
- Status: candidate

### P4 Load does not leave the loaded scene paused
- Story: replay/replay-after-a-load (B)
- Steps: Save `replay after load`, press Pause (button becomes `Play`), press Load with the same name.
- Expected: Status reads `loaded scenario "replay after load"`, the scene is shown paused, and the tick holds still.
- Actual: Status reads `loaded scenario "replay after load"`, but the button switches back from `Play` to `Pause` (running) and the tick keeps advancing (1456 → 1673 → 2001). This also makes the following Replay step's unchanged-tick expectation impossible, although Replay's refusal message and counters are correct.
- Kind: ui-interactive
- Status: candidate

### P5 Opening preset does not run after switching from a paused scene
- Story: saving/save-and-load-a-scenario-slot (B)
- Steps: Pause Ball Rain, then choose Opening from the Preset menu.
- Expected: The Opening cloth scene replaces Ball Rain and runs, with 3 bodies and 60 particles.
- Actual: Opening loads (3 bodies, 60 particles, tick 0) but remains paused with the button reading Play; tick does not rise until Play is pressed.
- Kind: ui-interactive
- Status: candidate
