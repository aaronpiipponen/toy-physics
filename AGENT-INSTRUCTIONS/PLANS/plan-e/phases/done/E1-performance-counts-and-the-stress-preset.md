## Phase E1 - Performance counts

**Frozen contract.** Later phases build on these decisions and guarantees.

**Clock.** `js/clock.js` is DOM-free and owns fixed-tick catch-up. `MAX_CATCHUP_TICKS` states the per-frame catch-up cap (5). `advanceClock(clock, elapsedSeconds, stepOnce)` adds elapsed seconds to `clock.accumulator`, calls `stepOnce()` once per whole `FIXED_DT` up to the cap, drops the leftover when capped, and returns the number of ticks run. `recordStepMs(stats, ms)` keeps a rolling mean of the last 60 step samples in `stats.stepMs`.

**Frame loop and HUD.** `js/main.js` is the sole owner of the runtime clock accumulator, step statistics and frame timestamps. Each unpaused frame advances through `advanceClock`, each `stepWorld` call is timed into `recordStepMs`, and the frame rate is computed from a rolling window of frame timestamps. `section.readout` in `index.html` holds the `step` and `fps` counters beside `tick`. `js/app.js` exposes `update(world, stepMs, frameRate)` and writes the step mean in milliseconds (two decimals) and the rounded frame rate each frame.

**Invariants and boundaries.**
- Clock, step statistics and frame timestamps are runtime state in `js/main.js`, never on the world and never saved.
- No check asserts a duration or a frame rate.
- `check.mjs` covers batching independence (different per-frame elapsed batches with the same tick count give identical positions), the catch-up cap with its dropped remainder, and the rolling step mean over 60 samples.
- No new test functions are added. `check.mjs` remains one script.

**Exit state.** The HUD reports step time and frame rate beside the tick counter, the catch-up cap is a named constant, and fixed ticks follow elapsed time however frames batch it.
