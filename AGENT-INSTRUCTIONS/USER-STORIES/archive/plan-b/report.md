# User test: plan-b

## Coverage
| Story | A | B |
|---|---|---|
| opening-circles/circles-fall-and-rest-on-the-floor | pass | fail |
| opening-circles/circles-stay-visible-in-the-playground | fail | fail |
| opening-circles/counters-move-as-the-scene-runs | pass | pass |

## Problems
### P1 Opening fall completed before any first capture could show it
- Story: opening-circles/circles-fall-and-rest-on-the-floor (B)
- Steps: Open http://127.0.0.1:8911/ in a fresh tab and screenshot without clicking; repeat after reload and after clicking Reset.
- Expected: Circles first visible in the upper part, then seen moving downward over the first few seconds.
- Actual: Earliest capturable frame (tick 391, and tick 529+ on repeats) already shows all circles settled on the floor; the initial upper positions and downward motion were never observable through the tester browser. This may be tester screenshot latency rather than a product defect, but steps 1–2 could not be verified as written.
- Kind: ui-interactive
- Status: candidate

### P2 Resting circles are clipped flat at the floor / bottom edge
- Story: opening-circles/circles-stay-visible-in-the-playground (A and B)
- Steps: Open the playground, let the three circles fall to the floor, and screenshot them at rest (verified paused at tick 528 and tick 1972 in A; at ticks 534 and 976 in B).
- Expected: Each circle rests fully visible as a complete circle sitting on the floor, with its outline clear and complete and nothing cut off by the bottom of the page.
- Actual: At rest every circle's bottom is sliced off by the floor line, which lies at the extreme bottom edge of the viewport with no space below it. The resting shapes look like circles with a flat bottom segment missing, so the circles are not complete while at rest.
- Kind: ui-interactive
- Status: candidate
