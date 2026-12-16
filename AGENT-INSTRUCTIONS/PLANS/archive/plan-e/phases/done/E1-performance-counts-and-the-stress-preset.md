## Phase E1 - Performance counts

**Status:** done.
**Depends on:** none (starting tree at the seed `main` head).

**Contract later phases depend on:**
- `js/clock.js` is DOM-free, imports only `FIXED_DT` from `js/world.js`, and owns the fixed-tick accumulator: `MAX_CATCHUP_TICKS` is 5, `advanceClock(clock, elapsedSeconds, stepOnce)` returns the ticks run and drops leftover time at the cap, and `recordStepMs(stats, ms)` keeps `stats.stepMs` as the mean of the last 60 samples.
- Timing state (`clock`, `stepStats`, `frameRate`) lives in `js/main.js`, never on the world. Elapsed time stays capped at 0.25 seconds per frame in `js/main.js`.
- The readout is `header.hud` in `index.html` (this tree has no `section.readout`). It holds `counter-step` (step mean in ms, two decimals) and `counter-fps` beside `counter-tick`. `mountApp` returns `update(world, stepMs, frameRate)`, and `js/main.js` is its sole caller.
- Fixed ticks follow elapsed time however frames batch it: the same tick count through different elapsed batches gives identical positions. No check asserts a duration or a frame rate.
