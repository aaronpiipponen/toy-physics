# Report A: opening-scene/circles-fall-and-rest

## Steps and results
- Step: Opened http://127.0.0.1:8912/ on the 1280x720 desktop-width window and looked at the opening scene untouched.
  Result: pass
  Actual: Dark stage fills the page with a top row showing `tick`, `bodies 3`, `particles 60`, `constraints 104` and Pause/Reset buttons. The build is running (ticks advancing, e.g. tick 504).
- Step: Captured the initial placement by pausing, pressing Reset, and screenshotting at tick 0.
  Result: pass
  Actual: Counter reads tick 0. Three white circles of different sizes are in the air in the upper-left area, above the floor line at the bottom of the stage.
- Step: Let the scene run (Play) and observed where the circles end up.
  Result: pass
  Actual: By tick 571 all three circles are down on the floor line at the bottom of the stage, sitting flush on it with their full round shapes visible.
- Step: Watched the resting circles over further running time (screenshots at tick 980 and tick 1217 with the scene unpaused, and again around tick 536 after a running Reset).
  Result: pass
  Actual: Circle positions are unchanged between screenshots once landed: no visible jitter, no sinking through the floor line, and no horizontal drifting away. Counters stay at bodies 3 / particles 60 / constraints 104.

## What works well
- Circles start visibly in the air at tick 0 and come to rest on the floor, staying still under continued simulation instead of jittering, sinking, or drifting.
- Opening layout matches the story: dark stage with the counter/control row along the top.
