# Report B: live-counters/check-the-live-readout

## Steps and results
- Step: 1. Open the playground and let the opening scene load.
  Result: pass
  Actual: Page loaded at http://127.0.0.1:8912/ showing an animated canvas (cloth grid pinned at top, three round bodies resting on the floor) and a "Counters" panel beside it showing tick, step in ms, fps, and bodies/particles/constraints counts. First reads: tick 477, step 0.02 ms, 60 fps, bodies 3, particles 60, constraints 104.

- Step: 2. Note the tick counter, then wait about three seconds without touching any control.
  Result: pass
  Actual: Tick increased noticeably without any interaction: 477 → 673 (screenshot) → 858 (next text read, ~185 ticks later at 60 fps, consistent with about three seconds elapsed).

- Step: 3. Read the frame-rate counter.
  Result: pass
  Actual: FPS showed 60 on every read (477, 673, 858, 1215, 1393 ticks) — non-zero, stable and plausible for a running page, with no flickering or freezing observed.

- Step: 4. Read the step counter.
  Result: pass
  Actual: Step time showed a decimal value while the scene ran: 0.02 ms on most reads and 0.01 ms on one read (tick 1215). It never stayed fixed at zero; the small variation between reads shows it is being measured live.

- Step: 5. Read the body, particle and constraint counts.
  Result: pass
  Actual: On every read over several seconds the counts were steady positive whole numbers: bodies 3, particles 60, constraints 104, matching the visible opening scene (three balls and the cloth grid).

- Step: 6. Keep watching for a few more seconds.
  Result: pass
  Actual: Tick kept climbing (858 → 1215 → 1393) while all counters remained fully legible on single lines in the screenshots, with nothing cut off or wrapped. The cloth/bodies had settled near rest, so visible motion was minimal by the later reads, but the climbing tick confirms the simulation kept running.

## What works well
- All six counters are present beside the scene from load, with correct units (step in ms, rate in fps).
- Tick advances at a rate consistent with the reported 60 fps, and the step time updates (0.01–0.02 ms) rather than sitting at zero.
- Counts (3 / 60 / 104) stay perfectly steady while the simulation runs, and the panel layout keeps every value on one legible line.
