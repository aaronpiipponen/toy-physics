# User test: plan-a

## Coverage
| Story | A | B |
|---|---|---|
| opening-scene/counters-move | pass | pass |
| opening-scene/rope-in-wind | pass | fail |
| opening-scene/soft-body-loop-in-wind | fail | fail |
| opening-scene/two-cloth-patches | pass | fail |

## Problems
### P1 Soft-body loop collapses into a straight strand instead of hanging as a closed ring
- Story: opening-scene/soft-body-loop-in-wind (A, B)
- Steps: Open http://127.0.0.1:8911/, pause, click Reset to reach tick 0, then click Play and let it run to around tick 458 (A); or open the page and look below the two cloth patches, to the left of the hanging rope (B).
- Expected: A closed ring of small dots joined by lines, with the top dot held and the rest of the ring hanging below it as a legible flexible loop.
- Actual: The ring has collapsed into a short, nearly straight diagonal strand whose sides overlap, from about (102, 330) to (125, 398); by tick 458 it is indistinguishable from a single line and remains so through tick 1508.
- Kind: ui-interactive
- Status: candidate

### P2 Rope hangs static and does not swing in the wind
- Story: opening-scene/rope-in-wind (B)
- Steps: Open http://127.0.0.1:8911/, let the scene run, and watch the chain of dots below the cloth patches (top dot at ~(255,330), free bottom at ~(291,438)) over several seconds; also sample rapidly (e.g. ticks 594-625 and 2571-2655).
- Expected: The chain hangs from its held top end and its free lower end swings back and forth like a pendulum around the tilted-right resting line, changing direction over several seconds, with the bottom end moving the most.
- Actual: The chain is tilted to the right under the wind but remains essentially frozen at that angle across thousands of ticks; the bottom end moves at most ~2 px and never changes direction or shows a visible pendulum swing.
- Kind: ui-interactive
- Status: candidate

### P3 Loop settles into a static pose and does not swing in the wind
- Story: opening-scene/soft-body-loop-in-wind (A, B)
- Steps: Open the page and watch the loop across ticks 304, 456, 512, 928 and 1508; or Reset, Play, and compare frames after the initial collapse (A); watch the chain across ticks 468, 1098, 2353, 2513 and 8132 (B).
- Expected: The loop held at its top point swings in the left-to-right wind, sagging/stretching and changing direction around a right-tilted rest position.
- Actual: After the initial collapse the loop holds one fixed leaning pose with no visible oscillation; a fresh page is already in this settled pose at about tick 512, so only the tick readout advances.
- Kind: ui-interactive
- Status: candidate

### P4 Cloth patches settle into a fixed sheared shape and never sway in the wind
- Story: opening-scene/two-cloth-patches (B)
- Steps: Open http://127.0.0.1:8911/, let the scene run past ~1 second, then compare screenshots over the next minute (observed at ticks 442, 950, 3501, 4111; also after Reset then Play).
- Expected: The free lower rows of both hanging patches keep drifting/swaying in the wind while the top row stays held.
- Actual: After the initial lean to the right both patches become completely static; their shape and position are pixel-identical across more than 60 seconds of ticks, with only a wind-bent parallelogram shape and no ongoing sway or visible sag.
- Kind: ui-interactive
- Status: candidate

### P5 Three white discs are clipped by the bottom edge of the canvas
- Story: opening-scene/soft-body-loop-in-wind (B)
- Steps: Open the page and look at the bottom edge of the canvas.
- Expected: Objects on the canvas are fully visible, not cut off by the viewport edge.
- Actual: Three white circles at roughly x=200, 320 and 420 are cut in half by the bottom edge of the viewport (y≈683-720).
- Kind: ui-interactive
- Status: candidate

### P6 Canvas stays visually frozen while the tick counter advances
- Story: opening-scene/soft-body-loop-in-wind (B)
- Steps: Open http://127.0.0.1:8911/ and watch the canvas for several seconds; optionally Reset and Pause/Play.
- Expected: The loop, hanging rope and cloth grids move on the canvas as the simulation steps.
- Actual: The canvas frame is identical at tick 477 and tick 8132 (well over a minute of simulated ticks); the loop, rope and cloth grids stay at fixed pixel coordinates and only the tick readout changes.
- Kind: non-interactive
- Status: candidate
