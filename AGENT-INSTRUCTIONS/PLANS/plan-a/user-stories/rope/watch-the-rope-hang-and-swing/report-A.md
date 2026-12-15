# Report A: rope/watch-the-rope-hang-and-swing

## Steps and results
- Step: Open a fresh load of the playground at http://127.0.0.1:8911/ and look for the opening scene on the right side, near the top.
  Result: pass
  Actual: The scene starts at once without any interaction. On the right side near the top there is a single chain of purple dots joined by one line, hanging downward. The HUD tick counter is advancing (for example tick 538, then 692, then 2165 in later screenshots), with bodies 3, particles 138, constraints 237.
- Step: Check the rope is a single vertical chain, fixed at its top end.
  Result: pass
  Actual: The rope reads as one near-vertical line of about eleven dots. Its top dot stays at the same position in every screenshot from tick 538 through tick 2165 across a reload, a Reset, a Pause/Play cycle, and a click near its lower end, while the tick counter advances — the top end is visibly pinned. The chain hangs slightly tilted (top dot left of the bottom dot) rather than perfectly vertical.
- Step: Watch the rope sway in the breeze over time.
  Result: fail
  Actual: Across screenshots at tick 538, 559, 692, 696 and 2165 the rope's dots and line occupy the same pixels; no visible swinging motion was observed at any point, including immediately after a fresh reload and after Reset.
- Step: (Exploratory) Pause and resume with the Pause/Play button.
  Result: pass
  Actual: Clicking Pause changed the button to Play and froze the tick counter at 949 across repeated reads; clicking Play resumed advancing ticks.

## Bugs
### Rope does not visibly sway in the breeze
- Steps: Reload http://127.0.0.1:8911/, take screenshots of the rope at intervals (observed at ticks 538, 559, 692, 696, 2165), and compare the rope's position.
- Expected: The rope hangs and sways in the breeze, per the story, while its top end stays fixed.
- Actual: The rope is effectively motionless in a fixed, slightly tilted straight line for thousands of ticks; the top dot is pinned (correct) but the lower dots do not move perceptibly. If the rope started with a swing on load, it had fully damped out before the first screenshot could be taken (by about tick 538).

## Improvements
- Give the breeze a visible, sustained effect on the rope (for example a gentle continuous wind force or a slower-damping initial swing) so the "hang and swing" behaviour is actually noticeable in the opening scene.
- Consider making the settled rope hang closer to vertical; in the opening scene it rests at a noticeable tilt.

## What works well
- The rope is present immediately on a fresh load, in the stated place (right side, near the top), as a single dotted chain joined by lines.
- Its top end is firmly fixed: the top dot never moves while the simulation runs.
- The opening scene starts at once with tick, bodies, particles and constraints counters displayed, and Pause/Play reliably freezes and resumes the simulation.
