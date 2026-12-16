# User test: plan-a

## Coverage
| Story | A | B |
|---|---|---|
| opening-scene/counters-advance-while-playing | pass | fail |
| opening-scene/rope-swings-from-pinned-end | fail | fail |
| opening-scene/soft-body-keeps-its-loop | fail | fail |
| opening-scene/two-cloth-patches-hang | pass | pass |

## Problems
### P1 Bodies count is 3 in the opening scene, story expects 0
- Story: opening-scene/counters-advance-while-playing (B)
- Steps: Open http://127.0.0.1:8912/, let the opening scene play, read the top counter readout against the visible scene.
- Expected: bodies reads 0, as the opening scene holds no rigid bodies; particles and constraints are above zero for the cloth, rope and soft body on screen.
- Actual: particles read 118 and constraints 188 on every reading, but bodies read 3 from tick 498 through tick 1890. Three white rigid circles are visible resting on the floor line at the bottom of the canvas, matching the count of 3 but contradicting the expected 0.
- Kind: non-interactive
- Status: candidate

### P2 Rope does not visibly swing from its pinned end
- Story: opening-scene/rope-swings-from-pinned-end (A and B)
- Steps: Open the playground, locate the vertical chain of dots between the two cloth patches with its top end held near the top centre, and watch it for several seconds while the tick counter advances (A: ticks 469–3812, also after Reset and a fresh reload; B: ticks 408–1004, repeated after Reset).
- Expected: The rope, held only at its top end, swings/sways freely under gravity and wind — the free end swings back and forth and drifts with the wind — while the pinned top end stays put and the chain stays joined as one piece.
- Actual: The pinned top end stays fixed and the chain stays joined, but the rope hangs in a fixed, slightly leaned pose pixel-for-pixel unchanged in every screenshot. The free bottom end does not visibly swing, drift, or change position at all despite the tick counter advancing throughout.
- Kind: non-interactive
- Status: candidate

### P3 Soft-body ring stretches flat and sinks below the floor instead of keeping its loop
- Story: opening-scene/soft-body-keeps-its-loop (A and B)
- Steps: Open the playground, Pause and Reset to tick 0 (ring is a small closed loop of about ten dots right of the second cloth patch), press Play, and observe over the following seconds (both reports: by tick ~431–476, still seen at ticks up to 1210–1414).
- Expected: The soft body moves as one connected closed loop under gravity and wind, remaining a recognizable small ring visible on screen rather than breaking apart, stretching into a line, or disappearing.
- Actual: The ring falls to the bottom-right and is flattened into a near-line along the floor line at the very bottom edge of the canvas, mostly clipped below the floor/viewport; by tick 1210–1414 only faint dots or bumps along the floor line remain and the loop is effectively gone from view. The page does not scroll to recover it. Particle (118) and constraint (188) counts stay unchanged, so the failure is loss of loop shape/visibility, not particle loss.
- Kind: non-interactive
- Status: candidate
