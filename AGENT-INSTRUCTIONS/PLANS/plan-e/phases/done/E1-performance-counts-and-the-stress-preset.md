## Phase E1 - Performance counts

**Status:** done.
**Depends on:** none (starting tree at the seed `main` head).
**Gate level:** standard.

**Contract:**
- `js/clock.js` is the DOM-free clock module. `advanceClock` adds elapsed seconds to the clock accumulator, calls `stepOnce` once per whole `FIXED_DT` up to `MAX_CATCHUP_TICKS` (5), resets the accumulator to zero when the cap is reached and a whole `FIXED_DT` remains, and returns the number of ticks run. `recordStepMs` keeps the mean of the last 60 step durations in `stats.stepMs`.
- `js/main.js` runs fixed ticks only through `advanceClock`, with a transient `{ accumulator: 0 }` clock and `{ stepMs, samples: [] }` step statistics. Each `stepWorld` call is timed into `recordStepMs`, and the frame rate is computed from the last 31 frame timestamps (`FRAME_RATE_SAMPLES` 30 intervals). Pausing stops the clock, and drawing and counter updates continue. Timing state lives only in `js/main.js`, never on the world and never saved.
- The readout carries `counter-step` and `counter-fps` beside the existing counters. The counter update signature is `update(world, stepMs, fpsRate)`, showing step time in milliseconds with two decimals and rounded frame rate.
- `check.mjs` covers elapsed-batching independence (same tick count and identical particle and body positions after 600 ticks fed one tick per frame or five ticks per frame), the cap count with its dropped leftover, and the rolling mean window. No check asserts a duration or a frame rate.
- E1 adds no preset. The stress preset in the file title is not part of the contract.

**Invariants kept:**
- Fixed ticks follow elapsed time independently of how frames batch elapsed time, and the catch-up cap holds.
- `js/world.js` was not edited. `js/clock.js` imports no DOM API. No build step, backend, dependency, external asset or absolute path was added. No permanent comment names a plan or a phase. No test function was added.

**Tests:**
- Adapted `check.mjs` with inline assertions and added zero test functions.

**Recorded run and gates:**
- Receipt revision `76186feb..cb9522c` (head `cb9522c` changes only a doc comment in `js/clock.js` over the browser evidence at `87c26dd`). `node check.mjs` printed `ok`. `node --check` passed for each `js/` file. `python3 -m py_compile serve.py` and `git diff --check` passed. Browser load at 1280 by 800 and 390 by 844 advanced ticks, showed step (0.01 to 0.03) and fps (60) counters, had zero console errors, and the screenshots were inspected. Not run: none. No slow gate.

**Guarantees later phases rely on:**
- The counter update signature `update(world, stepMs, fpsRate)` and the `counter-step` and `counter-fps` readout entries.
- The Pause path `hooks.onTogglePause(paused)` gates `advanceClock` in the frame loop, so a later phase starts paused through that same path.
- The clock and step statistics are runtime state in `js/main.js`, off the world.
