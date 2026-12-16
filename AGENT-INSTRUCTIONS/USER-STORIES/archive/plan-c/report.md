# User test: plan-c

## Coverage
| Story | A | B |
|---|---|---|
| counters/watch-the-counters-move | pass | pass |
| dragging/drag-a-body | fail | fail |
| keyboard/pause-and-single-step | fail | pass |
| tools/add-a-body | pass | pass |
| tools/erase-the-added-body | pass | pass |
| trails/toggle-trails | fail | fail |

## Problems
### P1 Dragging a body does not move the body / hold-and-move drag cannot be performed
- Story: dragging/drag-a-body (A, B)
- Steps: Open the playground, click Drag in the Tools group, then press on a round body (A: the large settled body near 420, 700; B: the large body at 425, 690) and move to a destination (A: 700, 400; B: 550, 500), hold, release, and screenshot; in A also point-click the body after paused Reset at about 420, 325 and try ArrowUp.
- Expected: Grabbing the body and moving the pointer pulls the body sideways and upward with the pointer while held, a still held pointer keeps it held, and letting go returns it to the simulation.
- Actual: The body did not move toward the second point in either run and remained settled at the floor. Both testers note the browser tools provide only point clicks, not a press-and-hold/move/release drag, so a true drag could not be performed and this may be a test-harness limitation rather than a product defect; in B the falling motion, holding still, and drag release (Steps 1, 4, 5) also could not be verified, and the Drag tool's selected state was not visibly distinct.
- Kind: ui-interactive
- Status: candidate

### P2 Space does not pause when a toolbar button has focus
- Story: keyboard/pause-and-single-step (A)
- Steps: Click the "Drag" tool button so it gains keyboard focus (focus outline shown), then press Space.
- Expected: Space pauses/resumes without reaching for the pointer, regardless of where focus happens to be.
- Actual: The simulation keeps running and the button stays "Pause"; Space instead re-activates the focused "Drag" button (standard native button activation), so the global pause shortcut is unavailable in that state.
- Kind: ui-interactive
- Status: candidate

### P3 Trails toggle produces no visible trails and shows no on/off state
- Story: trails/toggle-trails (A, B)
- Steps: Click Trails in the Toggles group to turn trails on, then Reset/Play and watch/screenshot falling bodies, sagging/swinging cloth, and newly added bodies (A across ticks 451–4558, including Pause + Reset fresh falls; B opening scene, after Reset from tick 513, spawned falling bodies, and paused mid-fall captures at ticks 4376 and 4381), then click Trails again to turn it off and repeat.
- Expected: With trails on, short paths/ghost marks appear behind moving bodies and cloth particles, tracing their recent movement while bodies fall and settle and as the cloth moves; clicking Trails again removes them, and the toggle's state is confirmable from the UI.
- Actual: No trails were visible in any screenshot in either run, whether bodies had fallen, settled, cloth had sagged or hung, or new bodies had dropped; the on and off states looked identical, and the Trails button showed no visual change of state in either condition, so there was no way from the UI to confirm which state the toggle was in.
- Kind: ui-interactive
- Status: candidate
