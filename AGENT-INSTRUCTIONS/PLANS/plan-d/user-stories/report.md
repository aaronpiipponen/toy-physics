# User test: plan-d

## Coverage
| Story | A | B |
|---|---|---|
| check-the-panel/scenarios-at-desktop-width | fail | fail |
| check-the-panel/scenarios-at-phone-width | fail | fail |
| read-the-counters/counters-follow-the-scenario | pass | pass |
| replay-a-run/replay-after-loading-a-slot | pass | pass |
| replay-a-run/replay-the-running-scene | pass | fail |
| store-scenarios/export-a-scenario | fail | fail |
| store-scenarios/import-a-scenario | pass | pass |
| store-scenarios/save-and-load-a-slot | fail | pass |
| switch-presets/reset-the-selected-preset | pass | fail |
| switch-presets/run-each-preset | fail | fail |

## Problems
### P1 Long slot names widen the Saved slots select and break the Import label/control pairing
- Story: check-the-panel/scenarios-at-desktop-width (A)
- Steps: At 1280x720, save a slot named "a-rather-long-slot-name-for-layout-test", then type "another-extremely-long-slot-name-for-testing-overflow-1234567890" in Slot name and click Save.
- Expected: The Saved slots select keeps a bounded width (long option text truncated), the controls remain on two clean rows, and the "Import" label stays next to its file input.
- Actual: The select grows to 534px, row 2 overflows, "Import" remains at the end of row 2 while the "Choose File" input wraps to the left of a new third row, leaving the label detached from its control. The option text is clipped mid-name in the select.
- Kind: ui-interactive
- Status: candidate

### P2 Saved slots select collapses to a 22x19 stub when empty and has no width bound
- Story: check-the-panel/scenarios-at-desktop-width (A)
- Steps: Open the page with no saved slots and look at the control between "Saved slots" and "Load"; then save slots of different name lengths.
- Expected: A select of stable, sensible width that clearly reads as a dropdown and shows (or truncates) a slot name cleanly.
- Actual: Width is content-driven with no minimum or maximum: 22x19 when empty (an almost invisible stub), 158px after "desktop-test-slot", 334px after the 39-char name, 534px after the 66-char name.
- Kind: ui-interactive
- Status: candidate

### P3 Scenarios controls have no visible section grouping or separation
- Story: check-the-panel/scenarios-at-desktop-width (B)
- Steps: Open http://127.0.0.1:8912/ at 1280 width and look at the top control area.
- Expected: The Scenarios section is visibly separate from other control groups and from the canvas, with sections distinct from one another.
- Actual: All controls and labels are laid out unboxed on one uniform dark background with no headings or panel boundaries; Pause sits directly beside Preset and the controls appear to float over the canvas background.
- Kind: ui-interactive
- Status: candidate

### P4 Save wraps away from the Slot name field
- Story: check-the-panel/scenarios-at-desktop-width (B)
- Steps: Open http://127.0.0.1:8912/ at 1280 width and compare the Slot name field with the Save button.
- Expected: Slot name and Save sit together in a tidy row/group.
- Actual: Slot name is at the far right of row one (roughly x=1078–1256) while Save is at the far left of row two (x=14, y=51), directly before "Saved slots"; the line wrap splits the input from its save button.
- Kind: ui-interactive
- Status: candidate

### P5 Disabled Load is not clearly dimmed
- Story: check-the-panel/scenarios-at-desktop-width (B)
- Steps: Open a fresh browser at http://127.0.0.1:8912/ with no saved slots and compare the Load and Export captions.
- Expected: Load appears clearly disabled/dimmed.
- Actual: Load is functionally disabled, but its caption is as bright as the active Export caption and it has no obvious visual disabled treatment; the Saved slots selector is only a tiny empty 22x19 box.
- Kind: ui-interactive
- Status: candidate

### P6 Simulation bodies are cut off at the bottom window edge
- Story: check-the-panel/scenarios-at-desktop-width (B)
- Steps: Open http://127.0.0.1:8912/ in the available 1280x720 viewport and look at the bottom of the page.
- Expected: No page content is cut off at the window edges.
- Actual: Three white circular bodies are partially clipped by the bottom edge of the window, and the page cannot scroll vertically to show them. This may be due to the 720 px viewport height rather than the requested 800 px.
- Kind: ui-interactive
- Status: candidate

### P7 Scenarios controls are shorter than the expected 40 px tap height
- Story: check-the-panel/scenarios-at-phone-width (B)
- Steps: Open http://127.0.0.1:8912/ and inspect the sizes of the Scenarios controls and the other top controls.
- Expected: Each control is comfortably tappable, at least about 40 pixels tall.
- Actual: Buttons (Pause, Reset, Replay, Save, Load, Export) report 33 px height; the Preset select 19 px, Saved slots select 19 px, Slot name input 21 px and Import file input 21 px. Measured at the 1280x720 desktop viewport; phone-width styling could not be checked.
- Kind: ui-interactive
- Status: candidate

### P8 Phone-width layout and touch behaviour could not be tested
- Story: check-the-panel/scenarios-at-phone-width (A)
- Steps: Open http://127.0.0.1:8912/ at the configured phone-size viewport (about 390x844) with touch input and check the Scenarios controls, layout, tap-target size and touch operation.
- Expected: The phone-width layout, wrapping, tap-target size and touch behaviour can be exercised and judged at 390x844.
- Actual: The tester browser opened with a fixed 1280x720 desktop viewport and exposes no viewport-resize, device-emulation or touch-input control; the checks were run at 1280x720 only.
- Kind: ui-interactive
- Status: candidate

### P9 Rope drop chain never moves
- Story: replay-a-run/replay-the-running-scene (B)
- Steps: Open http://127.0.0.1:8912/, choose Rope drop in the Preset selector (a preset change resets the tick to 0), and let it run past tick 200. Also observed after Reset, after Replay (running) and after Replay then Play (paused).
- Expected: The 18-particle chain drops/swings away from the straight vertical starting line, so a run past tick 200 shows a visibly non-vertical, drooped chain.
- Actual: The chain stays a static, perfectly straight vertical line of 18 particles from tick 0 through ticks 500, 1000, 1600 and 2083. Its screen position is pixel-identical at every sampled tick; Reset and Replay also leave it unchanged. Ball rain checked in the same browser visibly fell, so the canvas repaints and the simulation runs.
- Kind: non-interactive
- Status: candidate

### P10 Stack corner loses seven of its eight circles after running
- Story: store-scenarios/export-a-scenario (B)
- Steps: Open the playground, select Stack corner in the Preset selector, click Reset while paused (tick 0 shows eight circles stacked along the lower-left edge), click Play, and let it run to tick ~493 or more.
- Expected: Eight circles rest in a column against the lower-left corner of the canvas, with the tick climbing.
- Actual: At tick 0 all eight circles are visible in the column, but after running to ticks 493, 1277 and 2501 only one circle is visible at the lower-left corner; the Readout still reports 8 bodies, so seven bodies are no longer visible in the scene.
- Kind: non-interactive
- Status: candidate

### P11 Export download could not be observed or verified
- Story: store-scenarios/export-a-scenario (A)
- Steps: Open http://127.0.0.1:8912/ with the preset scene running, click Export, and confirm Export wrote the active scenario to a JSON file download.
- Expected: Clicking Export downloads a JSON file that can be verified.
- Actual: Clicking Export produced no download UI or status in the page, and the browser tools expose no way to observe or access a downloaded file. This is a verification gap, not an observed product defect.
- Kind: non-interactive
- Status: candidate

### P12 Preset selector stays stale after loading a slot
- Story: store-scenarios/save-and-load-a-slot (A)
- Steps: Pause Opening, save it as "slot1", switch the Preset selector to Cloth drape, then select "slot1" and click Load.
- Expected: The restored scenario should be reflected consistently; the Preset selector should match the loaded Opening scenario (or otherwise not claim a different one).
- Actual: The world, counters and paused state are restored to Opening, but the Preset selector still reads "Cloth drape".
- Kind: ui-interactive
- Status: candidate

### P13 Cloth drape preset never visibly drops or drapes
- Story: switch-presets/reset-the-selected-preset (B)
- Steps: Open http://127.0.0.1:8912/, select Cloth drape in the Preset selector, let it run for ~27 seconds (tick passed 1600), and watch the canvas.
- Expected: The flat cloth drops and drapes while the tick climbs.
- Actual: The cloth stays a pixel-identical flat rectangular grid (x≈110–375, y≈240–407) at ticks 493, 1077 and 1613 while the tick keeps climbing. Only Reset changes anything (it redraws the same flat grid and resets the tick). Selecting Ball rain afterwards animated normally.
- Kind: non-interactive
- Status: candidate

### P14 Stress preset renders nothing
- Story: switch-presets/run-each-preset (A)
- Steps: Open the page, open the Preset selector, choose "Stress" (End, Enter), optionally press Reset and wait.
- Expected: The Stress preset builds a scene of 2000 bodies and animates it on the canvas.
- Actual: The readout reports bodies 2000 (particles 0, constraints 0) and tick advances, but the canvas is completely blank at every screenshot and after Reset; none of the 2000 bodies is drawn or moves visibly.
- Kind: non-interactive
- Status: candidate
