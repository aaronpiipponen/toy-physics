# Report B: counters/watch-the-counters-move

## Steps and results
- Step: 1. Open the playground on the Opening scene and watch the counter row for a few seconds without touching any control.
  Result: pass
  Actual: Tick climbed steadily across successive reads (387 → 499 → 620 in the screenshot), while bodies stayed at 3, particles at 60 and constraints at 104. The screenshot showed the cloth patch grid and the 3 falling circles matching those counts.

- Step: 2. Press Pause and watch the counters for a few seconds.
  Result: pass
  Actual: After pressing Pause (button changed to "Play"), tick held at 794 on two successive reads; bodies 3, particles 60 and constraints 104 were unchanged.

- Step: 3. Press Play and watch again for a few seconds.
  Result: pass
  Actual: After pressing Play (button changed back to "Pause"), tick resumed climbing from the held value, rising from 794 to 1260 on the next read, with bodies/particles/constraints unchanged.

- Step: 4. Choose Ball Rain from the Preset menu.
  Result: pass
  Actual: Preset showed "Ball Rain" and the counters described the new scene: bodies 60, particles 0, constraints 0. Tick was climbing (458 → 625 on successive reads/screenshot) and the many white circles were visible on the canvas (settled along the floor by the time of the screenshot after tool-call latency).

## What works well
- Counter row updates live and matches the on-screen scene in both Opening and Ball Rain.
- Pause reliably freezes the tick at a single held value; Play resumes climbing from that value.
- Switching presets immediately updates bodies/particles/constraints to the new scene (3/60/104 → 60/0/0).
