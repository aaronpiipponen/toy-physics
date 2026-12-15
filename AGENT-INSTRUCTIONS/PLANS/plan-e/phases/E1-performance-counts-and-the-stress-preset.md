## Phase E1 - Performance counts

**Status:** active.
**Depends on:** none (starting tree at the seed `main` head).
**Scope:** create `js/clock.js`, a DOM-free module holding `MAX_CATCHUP_TICKS` (5, the starting cap), `advanceClock(clock, elapsedSeconds, stepOnce)`, which adds the elapsed time to `clock.accumulator`, calls `stepOnce()` once per whole `FIXED_DT` up to `MAX_CATCHUP_TICKS` times, drops the leftover when capped and returns the number of ticks run, and `recordStepMs(stats, ms)`, which keeps a rolling mean of the last 60 samples in `stats.stepMs`; make `js/main.js` run its fixed ticks through `advanceClock`, time each `stepWorld` call into `recordStepMs`, and compute the frame rate from frame timestamps; show a `step` counter and an `fps` counter in the starting `section.readout` (items 37, 59 and 60); extend `check.mjs`.
**Gate level:** standard - user-visible counters and the frame loop's timing, no durable state, config or security seam; targeted headless checks plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase handles the fixed-tick clock, step timing and a frame-rate counter. It builds no preset and asserts no timing. It does not handle responsive layout, accessible names, panel styling or docs. Those belong to E2, E4, E5 and E3. No second frame loop and no timing framework is added, and timing state stays off the world.

**Current state (verified):**
- `js/main.js` - creates `world` through `createWorld(SEED, canvas.width, canvas.height)` and `mountApp` with `onReset` and `onTogglePause`. `frame()` caps elapsed time at 0.25 seconds, adds it to a module-level `accumulator`, runs `stepWorld(world)` while the accumulator holds a whole `FIXED_DT` and fewer than 5 ticks ran, sets the accumulator to 0 when still over `FIXED_DT`, then calls `drawWorld` and `update(world)`. A `requestAnimationFrame` callback and a 34 millisecond timer share a queue token so one of them runs each frame.
- `js/world.js` - exports `FIXED_DT` (1/120 seconds), `SUBSTEPS`, `SEED`, `createWorld` and `stepWorld`.
- `js/app.js` - `mountApp(document, hooks)` returns `update(world)`, which writes the tick, bodies, particles and constraints counters.
- `index.html` - `section.readout` holds counters `counter-tick`, `counter-bodies`, `counter-particles` and `counter-constraints`.
- `check.mjs` - builds the opening state twice, checks ids, steps 600 ticks and asserts identical positions, then checks outlines, the grab pull and the `pin` and `unpin` events.

**Read first (do not invent):**
- `docs/requirements.md` items 37, 59 and 60.
- `js/main.js`, `js/world.js`, `js/app.js`, `index.html` and `check.mjs` - the signatures above.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**
1. `js/clock.js` (create) - one-sentence header, doc comments on exports. `MAX_CATCHUP_TICKS`, `advanceClock` and `recordStepMs` as scoped, importing `FIXED_DT` from `js/world.js`.
2. `js/main.js` - keep `{ accumulator }` and `{ stepMs, samples }` objects, replace the inline accumulator loop with `advanceClock`, time each `stepWorld` call with `performance.now()` into `recordStepMs`, and keep a frame rate from the last frame timestamps.
3. `index.html` and `js/app.js` - `step` and `fps` counters in `section.readout` beside the tick counter; `update` takes the step mean and the frame rate with the world and writes them each frame.
4. `check.mjs` - two worlds from one seed advanced through `advanceClock` with different per-frame elapsed batches that add up to the same tick count end with identical positions; one `advanceClock` call with 0.25 seconds runs exactly `MAX_CATCHUP_TICKS` ticks; `recordStepMs` fed fixed numbers reports their rolling mean and drops samples past 60.

**Callers / wiring:**
- `js/main.js` calls `advanceClock` each frame and `recordStepMs` after each tick. `js/app.js` writes the counters.
- `index.html`, `js/app.js` and `js/main.js` are also edited in parallel by other parts of the playground; those overlaps are resolved at merge.

**Config / schema:**
- None. The clock and step statistics are runtime state in `js/main.js`, never on the world and never saved.

**Touched files:**
- `js/clock.js` - created: catch-up cap, fixed-tick clock, rolling step mean.
- `js/main.js` - changed: the clock, step timing and frame rate.
- `index.html` - changed: `step` and `fps` counters in the readout.
- `js/app.js` - changed: the two counter updates.
- `check.mjs` - changed: batching independence, cap and rolling mean assertions.

**Rules / MUST NOT:**
- No build step, backend, dependency, external asset or absolute path.
- `js/clock.js` imports no DOM API, so `check.mjs` imports it in Node.
- No check asserts a duration or a frame rate.
- Permanent comments never name a plan or a phase.

**Tests:**
- Adapt `check.mjs`: batching independence, the catch-up cap and the rolling mean. At most 3 new test functions; this phase adds none as test functions and extends the one script.
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load, because the frame loop and counters change.

**Acceptance test:**
- Executor: agent. Run `node check.mjs` and confirm it prints `ok`. Serve the root with `python3 serve.py`, open the page, and confirm the `step` and `fps` counters show beside the tick counter, the tick counter advances, and the console carries no error.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `js/main.js` runs its fixed ticks through `advanceClock`, capped at `MAX_CATCHUP_TICKS`.
- [ ] The readout shows the `step` and `fps` counters.
- [ ] Named checks pass and the browser load reports frame rate beside the step counter.
- [ ] Safety commit on branch `plan-e` and a verification receipt.

**Exit:** the HUD reports step time beside the frame rate, the catch-up cap is a named constant, and fixed ticks follow elapsed time however the frames batch it.
