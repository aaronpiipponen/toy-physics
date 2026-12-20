# Report A: readout/live-counters

## Steps and results
- Step: Open `http://127.0.0.1:8912/` and read the Readout line at the top left.
  Result: fail
  Actual: The line shows only `tick 467  bodies 3  particles 60  constraints 104`. Neither a step-time value in milliseconds nor a frame-rate value per second is shown, so their live updating cannot be confirmed.
- Step: Take another screenshot while the scene is playing to check that the counters update.
  Result: fail
  Actual: `tick` advanced from 467 to 865, but there are no `step` or `fps` counters to observe updating. Only `tick` is live.
- Step: Click Pause and take two screenshots.
  Result: pass
  Actual: The button changed to `Play`; `tick` stayed at 1307 across both screenshots.
- Step: Click Reset while paused and observe the scene.
  Result: pass
  Actual: `tick` became 0, the three bodies returned to their initial positions above the cloth, and the scene stayed paused with `tick 0` on the next screenshot. Clicking Play resumed ticking from 0 (already 489 by the first screenshot).
- Step: Click Reset while playing and observe the scene.
  Result: pass
  Actual: The bodies returned to their starting positions above the cloth and the tick restarted from zero (492 by the following screenshot).
- Step: Compare the displayed counts with the canvas.
  Result: pass
  Actual: `bodies 3` matches the three white circles; `particles 60` matches the 10-column by 6-row cloth grid (60 dots); `constraints 104` matches the grid's 54 horizontal and 50 vertical links (9×6 + 10×5 = 104).

## Bugs
### Step time and frame rate are missing from the Readout
- Steps: Open `http://127.0.0.1:8912/` and inspect the Readout line while the scene plays.
- Expected: The Readout shows elapsed ticks, step time in milliseconds, frame rate per second, bodies, particles and constraints, with step and fps updating as the scene plays.
- Actual: The Readout shows only `tick`, `bodies`, `particles` and `constraints`. No step-time or fps value appears at any point (playing, paused or after Reset).

## Improvements
- Expose the Readout values as DOM text or an accessible live region; currently the counters are drawn on the canvas and the page exposes no readable text for them.

## What works well
- The `tick` counter advances while the scene plays, freezes at 1307 when Pause is clicked, and restarts from 0 on Reset.
- Pause and Reset button labels update clearly (`Pause` ↔ `Play`).
- The displayed body, particle and constraint counts match the scene drawn on the canvas.
