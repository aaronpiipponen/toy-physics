# User test: plan-c

## Coverage
| Story | A | B |
|---|---|---|
| watching-the-playground/pause-and-single-step-from-the-keyboard | fail | pass |
| watching-the-playground/toggle-trails | fail | fail |
| watching-the-playground/watch-the-counters-move | pass | pass |
| working-with-bodies/add-a-body | pass | not run |
| working-with-bodies/drag-a-body | fail | fail |
| working-with-bodies/erase-the-added-body | pass | pass |

## Problems
### P1 Space does not pause, and the `p`/`s` keyboard shortcuts are not shown on the page
- Story: watching-the-playground/pause-and-single-step-from-the-keyboard (A)
- Steps: Open the playground; press Space and observe the Pause button and tick. The working keys found by exploration were `p` to pause/resume and `s` to single-step while paused; look for them anywhere visible on the page.
- Expected: Space, the conventional pause key, pauses/resumes; the available keyboard shortcuts are discoverable on the page.
- Actual: Pressing Space did not pause — the button stayed Pause and the simulation kept running. `p` and `s` work as described once guessed, but neither shortcut is shown anywhere visible on the page (no help/shortcuts hint or button tooltip/title).
- Kind: ui-interactive
- Status: candidate

### P2 Existing trail does not vanish immediately when Trails is switched off mid-fall
- Story: watching-the-playground/toggle-trails (A)
- Steps: Turn Trails on, reset so circles fall, wait until a purple trail line is visible behind a falling circle (seen at tick 31), then click Trails to switch trails off and screenshot again.
- Expected: The trace goes away when trails are switched off.
- Actual: Trail lines remained attached to the falling circles at ticks 44, 57 and 69 after the off click, continuing to extend with the circles. A later reset fall with trails off had no trails, so switching off stops new traces but did not clear the in-flight trace in this sequence.
- Kind: ui-interactive
- Status: candidate

### P3 No trails appear when the Trails toggle is on
- Story: watching-the-playground/toggle-trails (B)
- Steps: Press Reset so the circles fall, click Trails, then watch/screenshot the falling circles and cloth; repeat with an added body dropped from mid-screen and a newly added cloth.
- Expected: Moving circles and cloth strands leave short, fading trails behind them.
- Actual: No trails were visible in any screenshot while Trails was on, across fresh Reset falls, an added falling body, and a newly added cloth; the paths were completely clean. Caveat recorded by the tester: screenshots lag clicks by hundreds of ticks (objects settle before capture), so a trail fading within about a second could have disappeared before capture — a human watching continuously, or a mid-fall capture, is needed to tell "too brief to catch" from "not rendered". Note variant A did capture purple trails mid-fall with trails on.
- Kind: ui-interactive
- Status: candidate

### P4 Trails button shows no on/off state
- Story: watching-the-playground/toggle-trails (A/B)
- Steps: Toggle Trails on and off and compare the Trails button itself in screenshots.
- Expected: The button shows its current setting (pressed/highlighted when on).
- Actual: The Trails button looks identical whether trails are on or off, so the current setting cannot be told from the button alone without counting clicks. Reported by both variants.
- Kind: ui-interactive
- Status: candidate

### P5 Drag-a-body gesture cannot be performed or verified with the tester browser
- Story: working-with-bodies/drag-a-body (A/B)
- Steps: Select Drag; press on the centre of a resting circle (approx. 418,700 / 340,600 after Zoom out), move the pointer sideways and upward while holding (approx. 800,350 / 600,300), and release; screenshot.
- Expected: The pressed circle is marked held, follows the pointer while held with lag, and on release falls and settles again.
- Actual: The circle did not move or show any held marking in either variant; it stayed resting at the floor. The available click tool is a press-and-release at a single point with no pointer-down/hold, move-while-held, or drag operation, so the hold-and-pull gesture cannot be carried out and this story cannot pass or fail on product behaviour with these tools. Both testers recorded this as a tooling limitation rather than a confirmed product defect.
- Kind: ui-interactive
- Status: candidate

### P6 Drag tool and other tools show no selected/active state
- Story: working-with-bodies/drag-a-body (A)
- Steps: Click the Drag button and compare it in screenshots before and after selection.
- Expected: The selected tool is visibly highlighted/armed.
- Actual: No visible selected/active highlighting of the Drag button was apparent; it looked identical before and after selection, so a user cannot tell which tool is armed.
- Kind: ui-interactive
- Status: candidate

### P7 Settled circles are half-clipped by the floor/viewport bottom in the opening view
- Story: working-with-bodies/drag-a-body (A/B)
- Steps: Open the playground fresh and look at the circles resting on the floor, without zooming.
- Expected: Resting bodies are shown in full in the default view.
- Actual: In the opening/default view the settled circles at the floor appear half-clipped by the floor line/viewport bottom (only the upper half visible); variant B needed one Zoom out to see them fully. This makes resting bodies harder to see fully and harder to grab precisely.
- Kind: ui-interactive
- Status: candidate
