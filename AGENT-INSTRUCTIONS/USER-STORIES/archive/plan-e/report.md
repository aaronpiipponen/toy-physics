# User test: plan-e

## Coverage
| Story | A | B |
|---|---|---|
| readout-and-playback/pause-and-resume-with-visible-state | pass | pass |
| readout-and-playback/see-the-frame-rate | fail | fail |
| readout-and-playback/watch-the-counters-move | fail | fail |
| responsive-layout/panel-holds-at-phone-width | fail | fail |

## Problems
### P1 No fps counter in the header (A)
- Story: readout-and-playback/see-the-frame-rate (A)
- Steps:
  - Open http://127.0.0.1:8911/, let the Opening scene run, and read the counters line at the top left.
  - Toggle the "Stats" button off and on again and read the counters line again.
- Expected: Alongside tick/bodies/particles/constraints there is a readable fps counter whose value reflects the running page (e.g. changing when the page is paused or under load).
- Actual: The counters line contains only tick, bodies, particles and constraints (`tick 580 bodies 3 particles 138 constraints 225`, later `tick 2092 ...`). No fps label or value is shown in either Stats state, in a screenshot or in the page text, even though the scene animates and the tick counter advances.
- Kind: non-interactive
- Status: candidate

### P2 No fps counter in the header Counters group (B)
- Story: readout-and-playback/see-the-frame-rate (B)
- Steps:
  - Open http://127.0.0.1:8911/, look at the counters at the top-left of the header, and watch for a few seconds while the scene animates.
- Expected: An `fps` value (label fully visible, same readable style as the other counters) shown next to the other counters, updating to a non-zero whole number while the page runs, readable together with the adjacent tick counter.
- Actual: The counters read only `tick … bodies 3 particles 138 constraints 225` (tick 536 → 906). No fps label or value is present at any observed moment, even though the tick advances and the scene animates.
- Kind: non-interactive
- Status: candidate

### P3 No step-time counter in the header (A)
- Story: readout-and-playback/watch-the-counters-move (A)
- Steps:
  - Open the playground with Stats on (default), read the Counters group.
  - Click Stats off and on again and re-read the counters.
- Expected: The header Counters group reports the tick, the step time, the body count, the particle count and the constraint count, per the story.
- Actual: The header shows only `tick`, `bodies`, `particles` and `constraints`. No step-time value is displayed in either Stats state.
- Kind: non-interactive
- Status: candidate

### P4 Step-time counter missing from the Counters group (B)
- Story: readout-and-playback/watch-the-counters-move (B)
- Steps:
  - Open http://127.0.0.1:8911/, look at the top-left Counters group, wait a few seconds and look again (also after reloading the page).
- Expected: tick, step (in milliseconds, with a decimal fraction), bodies, particles and constraints counters are all visible and readable; the step value stays a plausible small step time while the scene runs.
- Actual: Only "tick N bodies 3 particles 138 constraints 225" is displayed. The step counter is entirely absent — not blank, clipped or overlapped, but missing — so the step-time readout cannot be seen or verified.
- Kind: non-interactive
- Status: candidate

### P5 Phone-width layout cannot be verified (A)
- Story: responsive-layout/panel-holds-at-phone-width (A)
- Steps:
  - Open http://127.0.0.1:8911/, try to shrink the window to ~375px width (including Control+-), then inspect the Counters and Playback panel and canvas.
- Expected: The window can be narrowed to phone width and the panel and scene remain readable (controls wrap or stack without horizontal overflow, counters legible, canvas visible).
- Actual: The test browser viewport remained fixed at 1280x720 and Control+- had no effect; the layout was never rendered at phone width in this session, so readability at phone width is unconfirmed.
- Kind: ui-interactive
- Status: candidate

### P6 Browser viewport cannot be set to phone width (B)
- Story: responsive-layout/panel-holds-at-phone-width (B)
- Steps:
  - Open http://127.0.0.1:8911/ in the tester visual browser and try to set a ~390x844 viewport.
  - Look at the whole page, the Counters group, the Playback group, and the panel versus the canvas at phone size, and watch the scene and tick counter.
- Expected: A way to size the browser window to phone dimensions so the responsive layout can be tested; at phone width every counter fully readable with no clipping, wrapping or overlap, Pause and Reset fully visible and comfortably tappable, and a distinct header panel above the canvas with the scene visible below it.
- Actual: The browser stays at 1280x720 and no tester tool offers a viewport resize, so steps 1-5 are untestable as configured. At the desktop viewport the counters that are shown are readable and Pause/Reset are visible, but `step` and `fps` were not visible anywhere, and no verdict on the phone-width expectation is possible with this browser configuration.
- Kind: ui-interactive
- Status: candidate
