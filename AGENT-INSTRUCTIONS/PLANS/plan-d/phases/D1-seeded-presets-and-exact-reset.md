## Phase D1 - Seeded presets and exact reset

**Status:** active.
**Depends on:** none (starting tree at the seed `main` head).
**Scope:** create `js/scenarios.js` exporting `PRESETS`, a list of `{ name, build }` where `build(world)` clears and fills one named scene, with five presets (the starting opening, a cloth drape, a rope drop, a ball rain and a stack corner), each using only the world's seeded generator; add a preset `<select>` in the `index.html` panel; make Reset rebuild the selected preset through `createWorld(SEED, width, height)` plus its `build`; extend `check.mjs`.
**Gate level:** standard - user-visible scenario selection and exact reset behavior, no config or security seam; targeted headless determinism checks plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase handles preset builds and exact reset. It does not handle save slots, export, import, replay or scenario stats. Those belong to D2 and D3. No second scene-building path is added.

**Current state (verified):**
- `js/world.js` - `createWorld(seed, width, height)` calls `createOpeningState(world)` before returning. `createOpeningState(world)` builds the opening cloth patch and three falling circles.
- `index.html` - the panel carries the HUD counters and Pause and Reset buttons, with no preset selector.
- `js/app.js` - `mountApp(document, hooks)` wires Pause and Reset through `hooks.onTogglePause(paused)` and `hooks.onReset()`.
- `check.mjs` - builds the opening state twice, steps 600 ticks and asserts identical serialized positions.

**Read first (do not invent):**
- `docs/requirements.md` items 43, 44 and 53.
- `js/world.js`, `js/app.js`, `js/cloth.js`, `js/bodies.js`, `index.html` and `check.mjs` - the signatures above.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**
1. `js/scenarios.js` (create) - `PRESETS` with five entries. Each `build(world)` clears particles, constraints and bodies, then fills the scene from `world.rng`. The opening preset delegates to `createOpeningState` logic without a second copy of its placements.
2. `index.html` - a labelled preset `<select>` in the panel. `js/app.js` reports the selection through the existing hooks shape.
3. `js/main.js` wiring in this phase detail - Reset calls `createWorld(SEED, width, height)`, runs the selected preset `build`, and keeps the tick counter at the built state.
4. `check.mjs` - every preset builds twice with identical serialized positions, and reset after 600 ticks returns the opening preset to its tick zero positions.

**Callers / wiring:**
- `js/main.js` owns world creation and the frame loop. Reset and preset selection flow through `js/app.js` hooks.
- `js/app.js` and `index.html` are shared with the interaction plan and change only through a coordinator resolution.

**Config / schema:**
- `serializeWorld(world)` and `deserializeWorld(data)` land with D2 beside `createWorld` in `js/world.js`. This phase adds no persisted record.

**Touched files:**
- `js/scenarios.js` - created: the five preset builds.
- `index.html` - changed: preset select in the panel.
- `js/app.js` - changed: preset selection wiring.
- `js/main.js` - changed: reset rebuilds the selected preset.
- `check.mjs` - changed: preset determinism and exact reset assertions.

**Rules / MUST NOT:**
- Shared app-state files `js/app.js` and `index.html` change only through a coordinator resolution with the interaction plan.
- No build step, backend, dependency, external asset or absolute path.
- All randomness from `js/rng.js` under the world seed.
- Permanent comments never name a plan or a phase.

**Tests:**
- Adapt `check.mjs`: preset build determinism and exact reset after 600 ticks. At most 3 new test functions; this phase adds none as test functions and extends the one script.
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load switching presets, because the panel and builds change.

**Acceptance test:**
- Executor: agent. Run `node check.mjs` and confirm it prints `ok`. Serve the root with `python3 serve.py`, open the page, switch each preset, and confirm the counters follow each build and Reset returns the opening preset to its tick zero state, with no console error.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `PRESETS` holds five seeded builds and the panel select lists them.
- [ ] Reset rebuilds the selected preset and reproduces tick zero positions exactly.
- [ ] Named checks pass and the browser load switches presets.
- [ ] Safety commit on branch `plan-d` and a verification receipt.

**Exit:** five seeded presets build from the world seed, the panel selects among them, and reset reproduces the opening state exactly.
