# User test: plan-b

## Coverage
| Story | A | B |
|---|---|---|
| watch-the-opening-scene/circles-settle-on-the-floor | fail | pass |
| watch-the-opening-scene/readout-advances-while-running | fail | pass |

## Problems
### P1 No visible floor line and settled circles clipped at the bottom of the viewport
- Story: watch-the-opening-scene/circles-settle-on-the-floor (A); also seen in watch-the-opening-scene/readout-advances-while-running (A)
- Steps: Open http://127.0.0.1:8912/, let the three circles fall and settle (or Pause then Play), look at the bottom of the canvas, and try to scroll the page to see the rest of the canvas.
- Expected: A thin horizontal floor line is visible near the bottom of the canvas, and the three circles come to rest on it fully visible inside the viewport.
- Actual: No floor line is visible anywhere. The circles stop at the very bottom edge of the 720px viewport with their lower parts cut off, and the page cannot scroll (`Scroll: 0 of 720`; scroll and End key leave it unchanged) to reveal the rest.
- Kind: ui-interactive
- Status: candidate

### P2 Reset opening scene places the circles near the top around the cloth instead of loose above the floor line
- Story: watch-the-opening-scene/circles-settle-on-the-floor (A)
- Steps: Let the scene run, click Pause, then click Reset and inspect the opening scene.
- Expected: The opening scene has the cloth patch in the upper left and three pale circles loose above a thin floor line near the bottom of the canvas.
- Actual: At `tick 0` the circles are near the top of the canvas around the cloth patch (approximate centers (200,132), (320,92), (420,172); the left circle overlaps the cloth), with no floor line visible.
- Kind: ui-interactive
- Status: candidate
