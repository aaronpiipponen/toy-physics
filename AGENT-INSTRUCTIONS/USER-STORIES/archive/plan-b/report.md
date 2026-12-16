# User test: plan-b

## Coverage
| Story | A | B |
|---|---|---|
| opening-scene/circles-fall-and-rest | pass | pass |
| opening-scene/counters-advance | pass | pass |
| opening-scene/opening-scene-on-a-phone | fail | fail |

## Problems
### P1 Phone-width layout could not be verified, and desktop geometry projects past 390px
- Story: opening-scene/opening-scene-on-a-phone (A)
- Steps: Open http://127.0.0.1:8912/ intending a ~390px-wide window; measure the elements on the 1280px-wide page (top row ends at about x=639; the largest circle is centred around x=420).
- Expected: At ~390px wide, the stage, counters and controls still fit on screen and remain reachable.
- Actual: The tester browser viewport is fixed at 1280x720 with no resize/phone-emulation control, so a true ~390px-wide opening could not be reproduced. Judging from desktop geometry as a proxy, the top row (counters plus Pause and Reset) spans to about x=639, well beyond 390px, and the largest falling circle starts centred around x=420, already past a 390px edge; on a phone these are at serious risk of overflowing off-screen or wrapping awkwardly.
- Kind: ui-interactive
- Status: candidate

### P2 Phone-width layout could not be verified; tester viewport is fixed at desktop width
- Story: opening-scene/opening-scene-on-a-phone (B)
- Steps: Open http://127.0.0.1:8912/ in the tester browser and attempt to view it at ~390px wide (Steps 1, 4 and 5).
- Expected: A phone-width (~390px) view in which the page fits without horizontal scrolling, with counters, Pause/Reset and the full stage visible and readable.
- Actual: Every tester_browser snapshot reported `viewport 1280x720`; no tool is provided to resize the viewport, so the phone-width conditions of Steps 1, 4 (narrow-width reachability) and 5 were untestable in this run. The run configuration needs a phone-width browser context to exercise this story.
- Kind: ui-interactive
- Status: candidate

### P3 Initial circle drop not observable before settling
- Story: opening-scene/opening-scene-on-a-phone (B)
- Steps: Reload http://127.0.0.1:8912/ and take the first available screenshot (Step 2).
- Expected: Circles visible in the air dropping toward the floor during the first seconds.
- Actual: The first screenshot after load already showed tick 501 (and 951 on first open) with all circles already resting on the floor; the falling phase was never captured.
- Kind: ui-interactive
- Status: candidate
