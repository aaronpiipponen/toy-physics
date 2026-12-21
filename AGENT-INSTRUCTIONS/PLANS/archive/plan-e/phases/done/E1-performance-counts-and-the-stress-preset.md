## Phase E1 - Performance counts [DONE]

Implemented and verified. Build instructions retired. Later phases consume these frozen contracts:

- `js/clock.js` owns the fixed-tick clock and step-time statistics: it exports `MAX_CATCHUP_TICKS` (5), `advanceClock(clock, elapsedSeconds, stepOnce)` on a `{ accumulator }` clock returning the number of ticks run and dropping the leftover accumulator time when capped, and `recordStepMs(stats, ms)` on a `{ stepMs, samples }` stats object keeping a rolling mean of the newest 60 samples. It imports `FIXED_DT` from `js/world.js` and imports no DOM API.
- `js/main.js` owns the runtime timing state (`clock`, `stepStats`, `fps` and `FRAME_RATE_SMOOTHING`), runs fixed ticks through `advanceClock` only while not paused, times each `stepWorld` call into `recordStepMs`, and calls `update(world, stepMs, frameRate)` each frame.
- `js/app.js`'s `mountApp(document, hooks)` returns `update(world, stepMs, frameRate)`, which writes `counter-step` with two decimals and `counter-fps` rounded. `index.html`'s `section.readout` holds the `step ms` and `fps` counters with ids `counter-step` and `counter-fps` beside `counter-tick`.
- `check.mjs` asserts elapsed-batch independence of ticks and positions, the `MAX_CATCHUP_TICKS` cap with the leftover dropped, and the rolling step mean over 60 samples.
- Known carry-over: none.
