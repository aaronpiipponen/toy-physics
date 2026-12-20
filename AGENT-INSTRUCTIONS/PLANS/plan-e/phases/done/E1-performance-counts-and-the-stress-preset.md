## Phase E1 - Performance counts (frozen contract)

**Status:** done.
**Depends on:** none (starting tree).

**Contract guarantees:**
- `js/clock.js` is DOM-free and imports `FIXED_DT` from `js/world.js`. It exports `MAX_CATCHUP_TICKS` (5), `advanceClock(clock, elapsedSeconds, stepOnce)` and `recordStepMs(stats, ms)`.
- `advanceClock` adds `elapsedSeconds` to `clock.accumulator`, calls `stepOnce()` once per whole `FIXED_DT` up to `MAX_CATCHUP_TICKS` times, drops the leftover accumulator to `0` when the cap was reached and another whole tick remains, and returns the number of ticks run.
- `recordStepMs` keeps the last 60 samples in `stats.samples` and sets `stats.stepMs` to their mean.
- `js/main.js` keeps timing state off the world: `clock` (`{ accumulator }`), `stepStats` (`{ stepMs, samples }`) and `frameRate` are module-level. `frame()` caps elapsed time at 0.25 seconds, calls `advanceClock` only while not paused, times each `stepWorld` call into `recordStepMs`, computes frame rate from frame timestamps, and calls `update(world, stepStats.stepMs, frameRate)` each frame.
- `index.html` `section.readout` holds `#counter-step` (in milliseconds) beside the tick counter and `#counter-fps`; `js/app.js` `update(world, stepMs, frameRate)` writes the step mean with two decimals and the rounded frame rate.
- `check.mjs` proves identical positions after 600 ticks batched one tick per frame versus two ticks per frame, proves a 0.25 second frame runs exactly `MAX_CATCHUP_TICKS` ticks and drops the accumulator, and proves the rolling mean with a 60-sample window. No check asserts a duration or frame rate.
- No permanent docs changed; timing state is runtime-only and never saved.

**Carry-over findings:** none.
