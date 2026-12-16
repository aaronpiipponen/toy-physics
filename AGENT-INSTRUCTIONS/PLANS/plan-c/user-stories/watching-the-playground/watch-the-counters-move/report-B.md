# Report B: watching-the-playground/watch-the-counters-move

## Steps and results
- Step: 1. Opened the playground at http://127.0.0.1:8911/ in a fresh browser context and read all header counters from an annotated screenshot.
  Result: pass
  Actual: All four counters were visible and legible at top-left, none blank: `tick 721 bodies 3 particles 60 constraints 104`. Bodies, particles and constraints were non-zero, suiting the visible scene (3 white circles and a cloth-patch grid).

- Step: 2. Noted `tick` (721), waited a couple of seconds in the running scene, and read `tick` again via a second screenshot.
  Result: pass
  Actual: `tick` had increased from 721 to 925, while `bodies 3 particles 60 constraints 104` were unchanged. It did not stay at its opening value.

- Step: 3. Watched the circles settled on the floor and compared counters with what was on screen.
  Result: pass
  Actual: The three white circles were resting on the floor line at the bottom of the playground, and `bodies 3` matched the three circles visible. `tick` was 925 and still advancing (see step 4). No counter was frozen at zero or wildly out of step; `particles 60` and `constraints 104` suit the cloth patch shown.

- Step: 4. Waited a few more seconds with the scene untouched and read the counters once more via a third screenshot.
  Result: pass
  Actual: `tick` increased again, 925 to 1163, while `bodies 3 particles 60 constraints 104` were unchanged — nothing drifted.

## What works well
- Header counters are legible at a glance and update live: tick advanced steadily across three readings (721 → 925 → 1163) even after the circles came to rest.
- Static counts (`bodies 3`, `particles 60`, `constraints 104`) stayed stable while untouched and matched the visible scene (3 circles, cloth patch).
