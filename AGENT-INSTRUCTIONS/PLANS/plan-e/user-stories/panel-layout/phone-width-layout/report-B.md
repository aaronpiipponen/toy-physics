# Report B: panel-layout/phone-width-layout

## Steps and results
- Step: 1. Open the playground in a browser window sized to 390 by 844, in a phone-width viewing mode.
  Result: fail
  Actual: The tester browser opened at a fixed 1280x720 viewport. No provided tool can resize the window or enter a phone-width mode, and pressing Control+= did not change the viewport (still 1280x720). At 1280x720 the page fits the window with no horizontal scrollbar (page scroll is 0 of 720, nothing overflows sideways), so the phone-width requirement could not be exercised at 390x844.
- Step: 2. Look at the side panel on the left.
  Result: fail
  Actual: There is no side panel at all. The page shows only a single top HUD row: "tick <n> bodies 3 particles 60 constraints 104" followed by three buttons (Drag, Pause, Reset). There is no left panel, no canvas "beside" a panel, and no separate panel region.
- Step: 3. Read every caption and counter in the panel.
  Result: fail
  Actual: No Controls title and no Readout, Tools, Toggles, Scenarios or Camera captions exist. Only four counters exist: tick, bodies, particles, constraints; the step and fps counters that the story names are missing. The four shown counters sit on one line in 15px text and are legible and unclipped at 1280x720.
- Step: 4. Inspect every control the page shows.
  Result: fail
  Actual: Only three controls exist: Drag (69x33), Pause (78x33), Reset (78x33). All three are 33px tall, below the required 40px. They sit in one row at y=10 with 16px horizontal gaps, full labels visible, and no overlaps; there is no panel containing them, and no vertical gap can be measured because there is only one row.
- Step: 5. Tap the Pause button.
  Result: fail
  Actual: Clicking Pause changed the label from "Pause" to "Play" and stopped the tick counter (tick held at 3469 across two screenshots). However, the button showed no pressed appearance: its background and border looked the same before and after. Clicking Play again returned the label to "Pause" and the counter resumed (tick 3469 -> 4051). Label toggle and pause/resume work; the pressed appearance does not.
- Step: 6. Look at the canvas at this width.
  Result: pass
  Actual: At 1280x720 the canvas fills the region below the top HUD and the scene is drawn clearly: the cloth patch with pinned top row at top-left and three white circles at the bottom. Particles (teal/green), constraints (blue), pinned points (orange) and bodies (white) are clearly distinguishable from the dark #232434 background, and nothing covers the canvas because no panel exists. The 390-wide case could not be checked.

## Bugs
### Side panel, its grouped sections and two counters are missing
- Steps: Open http://127.0.0.1:8912/ and read the page and its visible controls.
- Expected: A left side panel with a Controls title and Readout, Tools, Toggles, Scenarios and Camera captions, holding six counters: tick, step, fps, bodies, particles, constraints.
- Actual: No panel or captions exist. A single top HUD row shows only tick, bodies, particles and constraints plus the Drag, Pause and Reset buttons. The step and fps counters are absent.

### Controls are shorter than 40 pixels
- Steps: Open the playground and measure each button's rendered box.
- Expected: Each control at least 40 pixels tall.
- Actual: Drag, Pause and Reset are each 33 pixels tall (69x33, 78x33, 78x33).

### Paused button has no pressed appearance
- Steps: Click Pause, compare the button with its unpaused look.
- Expected: While paused, the button shows a pressed appearance and its label reads Play.
- Actual: The label changes to Play and the tick counter stops, but the button's background and border are unchanged; aria-pressed is set in the DOM but nothing visible marks the pressed state.

## Improvements
- The tester browser has a fixed 1280x720 viewport and no tool to resize it or switch to a phone-width viewing mode, so the 390x844 setup in step 1 cannot be performed. A viewport-size control (or a phone-width mode) in the tester browser would make responsive stories testable.
- At the base URL the served style.css and js/app.js contain only the four-counter top HUD and the three buttons (no panel layout and no step/fps counters). If plan-e was expected to implement this story, confirm the server on 127.0.0.1:8912 is serving the plan-e worktree and that the change has landed.

## What works well
- Pause toggles correctly: the label switches Pause <-> Play, the tick counter freezes while paused and resumes on the second tap.
- At 1280x720 the page fits the window with no horizontal scrollbar, and the canvas scene draws clearly with shapes distinguishable from the background.
