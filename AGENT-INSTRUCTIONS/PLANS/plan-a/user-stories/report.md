# User test: plan-a

## Coverage
| Story | A | B |
|---|---|---|
| opening-scene/view-cloth-patches | fail | fail |
| opening-scene/view-rope-swing | fail | fail |
| opening-scene/view-soft-body-swing | fail | fail |
| opening-scene/watch-counters | pass | pass |

## Problems
### P1 Cloth patches do not visibly move in the wind
- Story: opening-scene/view-cloth-patches (A, B)
- Steps: Open http://127.0.0.1:8912/ and let the scene run (or click Reset), then compare the cloth patches' positions in screenshots at ticks 437, 1053 and 1617, after Reset at tick 458, then 1763 and 5017 (A); or watch without touching the controls and compare patch geometry at ticks 449, 891, 1789 and 3273 over ~47 s (B).
- Expected: Both cloth patches stay intact and visibly sway or move in the wind while the scene runs.
- Actual: Both patches keep the same static pose and pixel positions for the whole observation (A: same leaned-right pose, corner positions constant within ~1–2 px; B: same fixed left lean and identical pixel-level geometry), with no swaying or other visible motion; only the tick counter advances.
- Kind: non-interactive
- Status: candidate

### P2 Rope leans once and then stands still instead of swinging in the wind
- Story: opening-scene/view-rope-swing (A, B)
- Steps: Open http://127.0.0.1:8912/, Reset to the opening scene, let it run, and compare the rope's pose over time: ticks 468 through 4140 over ~60 s (A); or ticks 451, 1191, 3851, 5047 and 7415, plus ticks 578–7314 after Reset (B).
- Expected: The rope swings in the wind, with its free lower end visibly moving over time while the top endpoint stays held and the chain remains connected.
- Actual: After a one-time shift into a lean (A: roughly 11° left by tick 468, free end staying near (93, 566); B: two lower-left chains at fixed positions), the rope remains effectively motionless at the same pose and pixel positions through every later sample while the tick counter keeps advancing (451 → 7415, and 578 → 7314 after Reset).
- Kind: non-interactive
- Status: candidate

### P3 Soft-body loop collapses into a straight line and does not swing
- Story: opening-scene/view-soft-body-swing (A, B)
- Steps: Open http://127.0.0.1:8912/; to see the loop at tick 0 click Pause then Reset and observe, then click Play and pause at ticks 468, 524 and 1125 (A); or look at the lower-left canvas below the two cloth patches and watch for ~30–50 s from tick 490 to 3575 without touching the controls (B).
- Expected: A closed soft-body loop of dots joined by short line segments hangs from its held top point and visibly sways/rocks in the wind while staying one connected closed loop.
- Actual: At tick 0 the closed loop is visible at lower-left (about x=11..53, y=471..513), but by tick 468 it has collapsed into a near-vertical strand with its sides overlapping and stays a straight chain at ticks 524 and 1125 (A); B sees no closed loop at all, only two thin near-vertical chains (roughly x 20–38, y 470–548 and x 91–108, y 490–565) that remain completely motionless from tick 490 to 3575. The held top point stays fixed and the HUD keeps reading bodies 3, particles 138, constraints 225.
- Kind: non-interactive
- Status: candidate
