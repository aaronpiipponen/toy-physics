# User test: plan-b

## Coverage
| Story | A | B |
|---|---|---|
| opening-scene/read-moving-counters | pass | fail |
| opening-scene/watch-opening-circles-fall-and-rest | fail | fail |

## Problems
### P1 Cloth patch does not move or animate in the opening scene
- Story: opening-scene/read-moving-counters (B)
- Steps: Open the page, click Reset, and take screenshots at successive ticks (10, 12, 22, then later 780, 792, 1005, 1909).
- Expected: The cloth patch visibly moves/animates on the canvas.
- Actual: The cloth patch is a perfectly rectangular 10x6 grid at identical node positions in every frame, including immediately after Reset. Falling circles pass straight through its region without deforming or disturbing it.
- Kind: ui-interactive
- Status: candidate

### P2 Floor line not visible and settled circles clipped at the bottom edge
- Story: opening-scene/watch-opening-circles-fall-and-rest (A, B)
- Steps: Open http://127.0.0.1:8911/ (or Pause, then Reset and Play) and watch until the three circles settle at the bottom, then inspect the bottom edge of the canvas and viewport.
- Expected: A thin horizontal floor line is visible along the bottom, and all three settled circles rest fully visible on it without being cut off or passing through it.
- Actual: No floor line is visibly rendered; the canvas fills to the bottom of the 1280x720 viewport and all three circles come to rest flush with the bottom edge, their bottom edges clipped by the viewport/canvas edge. The page does not scroll, so the clipped portion cannot be seen.
- Kind: ui-interactive
- Status: candidate
