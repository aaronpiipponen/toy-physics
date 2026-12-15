# User test: plan-a

## Coverage
| Story | A | B |
|---|---|---|
| counters/watch-the-counters-move | pass | pass |
| opening-cloth/view-the-two-hanging-cloth-patches | pass | fail |
| rope/watch-the-rope-hang-and-swing | fail | fail |
| soft-body/watch-the-soft-body-hang-and-swing | fail | fail |

## Problems
### P1 Hanging cloth patches do not sway in a breeze
- Story: opening-cloth/view-the-two-hanging-cloth-patches (B)
- Steps: Open http://127.0.0.1:8911/, take screenshots of the two hanging patches over several seconds (tick advanced from 524 to 1831 across captures, including after a reload).
- Expected: The lower parts of each patch sway gently sideways in the breeze rather than hanging perfectly still.
- Actual: The patches hang in a fixed slanted drape and do not move perceptibly at all between captures over a thousand ticks; their node positions are unchanged.
- Kind: non-interactive
- Status: candidate

### P2 Rope does not visibly sway in the breeze
- Story: rope/watch-the-rope-hang-and-swing (A)
- Steps: Reload http://127.0.0.1:8911/, take screenshots of the rope at intervals (observed at ticks 538, 559, 692, 696, 2165), and compare the rope's position.
- Expected: The rope hangs and sways in the breeze, per the story, while its top end stays fixed.
- Actual: The rope is effectively motionless in a fixed, slightly tilted straight line for thousands of ticks; the top dot is pinned (correct) but the lower dots do not move perceptibly. If the rope started with a swing on load, it had fully damped out before the first screenshot could be taken (by about tick 538).
- Kind: non-interactive
- Status: candidate

### P3 Rope shows no visible breeze swing or bend, then sits static
- Story: rope/watch-the-rope-hang-and-swing (B)
- Steps: Open http://127.0.0.1:8911/, let it run; note the upper-right rope at ticks ~824, ~1295 and ~1661. Then Pause, Reset (tick 0 shows the rope perfectly vertical), Play, and screenshot again (first frame ~tick 557) and later (~tick 1228).
- Expected: The free lower end swings sideways under the breeze, the chain bends into a curve leaning away from its fixed top end, and after calming it keeps swaying gently while staying one connected chain.
- Actual: After the opening transient the rope settles into a straight, slight diagonal lean and stays pixel-identical across all later screenshots: no curve, no sideways swing, and no gentle sway are visible. At tick 0 it is perfectly vertical; by the first post-Play frame (~tick 557) it is already in the static straight lean, so the described swinging/curving phase is at best over within the first ~9 seconds and is not observable as described.
- Kind: non-interactive
- Status: candidate

### P4 Soft-body loop floats detached and does not hang or sway
- Story: soft-body/watch-the-soft-body-hang-and-swing (A)
- Steps: Load the playground fresh, then take repeated screenshots over several seconds while the tick counter advances (observed ticks 526 to 3198).
- Expected: Per the story, on the right side a soft body hangs as a closed loop of dots joined by lines, held from its top point and swaying in the breeze.
- Actual: A closed dot-and-line loop is present on the right side, but it hangs from nothing — it sits detached in mid-air with a gap below the separate vertical chain — and it neither sways nor moves at all while ticks advance. It reads as suspended/floating rather than hanging from its top point.
- Kind: non-interactive
- Status: candidate

### P5 Soft-body loop stays rigid and motionless in a perfect circle instead of swaying/stretching in the breeze
- Story: soft-body/watch-the-soft-body-hang-and-swing (B)
- Steps: Open http://127.0.0.1:8911/, locate the small closed loop on the right side, and take repeated screenshots over several seconds (ticks advancing by hundreds), including after clicking Reset and re-watching.
- Expected: The loop sways and leans sideways from its fixed top point, stretching and settling like something soft, and drifts back and forth instead of staying rigid or hanging straight down in a perfect circle.
- Actual: The loop never visibly moves or deforms in any observed frame; it holds a near-perfect circular shape with its full cross-link web unchanged. The dense cross-linking appears to make it effectively rigid, and any breeze effect on it is imperceptible at its rendered size.
- Kind: non-interactive
- Status: candidate
