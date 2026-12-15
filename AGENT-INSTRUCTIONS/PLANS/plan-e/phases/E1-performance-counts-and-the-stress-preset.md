## Phase E1 - Performance counts

**Status:** active.
**Depends on:** none for the counters; the rigid-body plan's `Stress` preset is where the frame rate is measured once it has landed.
**Scope:** add `world.stats` holding `{ stepMs }` to `js/world.js` with a `recordStepMs(world, ms)` helper keeping a rolling mean of the last 60 `stepWorld` calls measured in `js/main.js`; show the value as a `step` counter in the HUD through `js/render.js` counters and `index.html`; show the frame rate as an `fps` counter beside it; name the catch-up cap as `MAX_CATCHUP_TICKS` in `js/main.js` so simulation speed follows elapsed time in fixed ticks with the cap stated; measure step cost and frame rate at the rigid-body plan's `Stress` preset once it has landed; extend `check.mjs`.
**Gate level:** standard - user-visible counters measured at thousands of bodies, no durable state, config or security seam; targeted headless checks plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase handles step timing, a frame-rate counter and the stated catch-up cap. It builds no preset: the `Stress` preset belongs to the rigid-body plan. It does not handle responsive layout, keyboard equivalents, accessible names or docs pages. Those belong to E2 and E3. No second broadphase and no timing framework is added.

**Current state (verified):**
- `js/world.js` - `createWorld(seed, width, height)` returns settings and the particle, constraint and body lists, with no `stats` field.
- `js/main.js` - owns the `requestAnimationFrame` loop and the fixed-tick accumulator, capped at 5 ticks per frame.
- `js/render.js` - `drawWorld(ctx, world, width, height)` draws the world. The HUD counters live in `index.html` and update through `js/app.js`.
- `index.html` - counters `counter-tick`, `counter-bodies`, `counter-particles` and `counter-constraints`, with Pause and Reset buttons.
- The scenarios `PRESETS` list and the rigid-body maker arrive from their plans as landed.

**Read first (do not invent):**
- `docs/requirements.md` items 57 to 60.
- `js/world.js`, `js/main.js`, `js/render.js`, `js/app.js`, `index.html` and `check.mjs` - the signatures above, plus the landed rigid maker and `PRESETS` when this phase is detailed.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**
1. `js/world.js` - `createWorld` adds `stats: { stepMs: 0 }`. `recordStepMs(world, ms)` keeps a rolling mean of the last 60 samples in `world.stats` and writes the mean to `stepMs`.
2. `js/main.js` - measure each `stepWorld` call and pass the duration to `recordStepMs`.
3. `index.html` and `js/app.js` - a `step` counter in the HUD beside the tick counter, updated each frame.
4. `js/main.js`, `index.html` and `js/app.js` - an `fps` counter computed from frame timestamps beside the `step` counter, and the existing catch-up cap named as `MAX_CATCHUP_TICKS`.
5. `check.mjs` - the same number of ticks gives identical positions however they are batched per frame, and `recordStepMs` keeps the rolling mean.

**Callers / wiring:**
- `js/main.js` calls `recordStepMs` after each tick. `js/app.js` reads `world.stats.stepMs` for the counter.
- Shared files for this plan are the `js/render.js` counters, `style.css` and `index.html`.

**Config / schema:**
- None. `world.stats` is runtime state with no persisted record and no consumer beyond the HUD counter.

**Touched files:**
- `js/world.js` - changed: `stats` field and `recordStepMs` helper.
- `js/main.js` - changed: step timing measurement.
- `index.html` - changed: `step` counter.
- `js/app.js` - changed: step counter update.
- `check.mjs` - changed: tick batching and rolling mean assertions.

**Rules / MUST NOT:**
- No build step, backend, dependency, external asset or absolute path.
- No `Stress` preset is added here; the rigid-body plan owns it. Measure at it only once it has landed.
- All randomness from `js/rng.js` under the world seed.
- Permanent comments never name a plan or a phase.

**Tests:**
- Adapt `check.mjs`: tick batching independence and the rolling mean. At most 3 new test functions; this phase adds none as test functions and extends the one script.
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load, because the counters change; when the `Stress` preset has landed, load it too.

**Acceptance test:**
- Executor: agent. Run `node check.mjs` and confirm it prints `ok`. Serve the root with `python3 serve.py`, open the page (on the `Stress` preset once it has landed), and confirm the frame rate shows beside the step counter and the console carries no error.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `world.stats` holds the rolling mean and the HUD shows the `step` counter.
- [ ] The `fps` counter shows and `MAX_CATCHUP_TICKS` names the catch-up cap.
- [ ] Named checks pass and the browser load reports frame rate beside the step counter.
- [ ] Safety commit on branch `plan-e` and a verification receipt.

**Exit:** the HUD reports step time beside the frame rate, the catch-up cap is a named constant, and simulation speed follows elapsed time in fixed ticks.
