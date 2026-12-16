# Report B: counters/watch-the-counters-move

## Steps and results
- Step: 1. Open the playground and let the opening scene load.
  Result: pass
  Actual: Scene loaded and animating (cloth patch and bodies visible). Panel showed four legible counters: tick 1612–1620, bodies 3, particles 60, constraints 104.
- Step: 2. Note the tick counter, then wait about three seconds without touching any control.
  Result: pass
  Actual: Tick rose from 1620 (screenshot/text) to 1912 on the next read, an increase of about 292, with no control touched.
- Step: 3. Read the bodies, particles and constraints counters.
  Result: pass
  Actual: bodies 3, particles 60, constraints 104 — each a positive whole number, fully legible in the screenshot with nothing cut off.
- Step: 4. Keep watching for a few more seconds.
  Result: pass
  Actual: Tick continued climbing to 2146 (from 1912) while bodies (3), particles (60) and constraints (104) held steady.
- Step: 5. Click the Pause button and watch the counters.
  Result: pass
  Actual: Clicked Pause; the button changed to Play. Tick held at 2328 across repeated reads (two text reads and a screenshot all showed 2328), agreeing with the paused scene.

## What works well
- All four counters are visible and legible at the top of the panel.
- Tick advances steadily while running and freezes exactly on Pause; bodies/particles/constraints remain stable when nothing is added or removed.
