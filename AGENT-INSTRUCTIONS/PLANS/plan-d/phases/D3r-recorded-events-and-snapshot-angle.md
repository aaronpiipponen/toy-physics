## Phase D3r - Recorded events and snapshot angle

**Status:** active.
**Depends on:** `phases/done/D2-save-load-export-and-import.md` (frozen version 1 serializer in `js/world.js`) and the held phase D3 (`phases/D3-deterministic-replay-and-scenario-stats.md`). Resolution for pair `plan-b-coding-done+plan-d-D3`, shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-d-D3.md`.
**Scope:** two small landings on this branch so held D3 can be re-detailed against them. First, `createWorld` in `js/world.js` gains `recordedEvents: []`. Second, the body entries in `snapshot(world)` in `check.mjs` also carry `angle` and `angularVelocity`, the merged snapshot shape held D3 replay adopts. No serializer change, no replay function, no event module and no stats UI in this phase. Held D3 is re-detailed after D3r lands and keeps the rest of its scope.
**Gate level:** standard - one runtime field added to the world literal in `js/world.js` plus a check script mapping change, with no durable state, serializer shape, backend or security seam change. Targeted headless checks, the fast gate and the browser load conditional gate bound the risk.
**Simplicity statement:** one empty array field in the existing world literal and two copied fields in the existing snapshot mapping. This phase does not handle the version 2 serializer extension, the `nextId` restore guard, the `createWorld` literal union or the merged `stepWorld`. The shared design assigns those to the release merge resolution pass. It does not create `js/events.js`, `replayScenario`, the Replay button or the stats readout, because held D3 owns those after its re-detail.

**Current state (verified):**
- `js/world.js:16-30` - `createWorld(seed, width, height)` on this branch returns `{ seed, rng, tick: 0, width, height, settings: { gravityY: 900, damping: 0.99, constraintIterations: 3 }, particles: [], constraints: [], bodies: [] }` and then calls `createOpeningState(world)`. There is no `recordedEvents` field, and no `recordEvent`, `applyEvent` or replay symbol exists in `js/`.
- `js/world.js:32-33` - `SCENARIO_VERSION` is 1. `serializeWorld(world, paused)` at `js/world.js:56-80` writes explicit fields and body entries of `kind`, `position`, `velocity` and `radius` at `js/world.js:73-78`. `deserializeWorld(data, width, height)` at `js/world.js:83-166` validates those fields and pushes the same body shape at `js/world.js:157-164`. Neither function changes in this phase.
- `js/world.js:135` - `deserializeWorld` builds its world through `createWorld(data.seed, width, height)`. A loaded world therefore carries the new empty `recordedEvents` with no serializer change, and recorded events never enter a saved scenario because `serializeWorld` lists its fields explicitly.
- `check.mjs:8-13` - `snapshot(world)` copies particle positions and body positions only. Its callers are the preset build comparison at `check.mjs:21-30`, the tick zero reset comparison at `check.mjs:47-53` and the 600 tick equality at `check.mjs:63-77`. All compare entries with `JSON.stringify`, so copied body fields join every comparison with no loop change.
- `check.mjs:131-147` - the landed D2 assertion expects version 2 data to throw. That assertion stays valid on this branch because the version 2 bump lands only at the release merge, per the shared design.
- Held D3 build step 2 already specifies `recordedEvents: []` beside `bodies` in `createWorld`, and held D3 build step 8 builds its replay block on `snapshot(world)` at tick 60. D3r lands the field and the snapshot shape those steps consume, and held D3 drops them when it is re-detailed.
- Bodies on this branch carry no `angle` or `angularVelocity` field, so the copied values are `undefined` here and `JSON.stringify` drops them from both sides of every comparison. Equality still holds, per the shared design section on the snapshot shape before the merge.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-d-D3.md` sections "createWorld", "check.mjs snapshot(world)" and "Resolution phases" - the merged contracts and the D3r scope.
- `js/world.js` on this branch - `createWorld` at lines 16 to 30, `SCENARIO_VERSION` at lines 32 to 33, `serializeWorld` at lines 56 to 80 and the `createWorld` call inside `deserializeWorld` at line 135.
- `check.mjs` - `snapshot(world)` at lines 8 to 13, its callers and the equality loops that read it, and the D2 round trip and version assertions at lines 78 to 147.
- `phases/D3-deterministic-replay-and-scenario-stats.md` build steps 2 and 8 - the held phase steps this resolution lands ahead of, so the re-detail drops them without changing D3 scope.

**Build plan:**
1. `js/world.js`, `createWorld` at lines 16 to 30 - add `recordedEvents: []` to the returned world object immediately after `bodies: []` at line 26 and before `createOpeningState(world)` runs. No signature change. Every existing caller (`buildPreset` paths in `js/main.js`, `deserializeWorld` at line 135 and `check.mjs` builds) receives the empty array with no call change.
2. `check.mjs`, `snapshot(world)` at lines 8 to 13 - change the body mapping only, from `world.bodies.map((body) => ({ ...body.position }))` to `world.bodies.map((body) => ({ ...body.position, angle: body.angle, angularVelocity: body.angularVelocity }))`. Particle mapping and the function signature stay unchanged. Held D3 replay later compares snapshots at tick 60 through this same mapping, so replay equality covers angle beside position once the merged bodies carry it.
3. `check.mjs`, recorded events assertion - in the existing script with zero new test functions, after the two opening worlds are built at `check.mjs:55-56`, assert `first.recordedEvents` is an array of length 0, and after the D2 round trip restore at `check.mjs:82`, assert `restoredWorld.recordedEvents` is an array of length 0. Throw a plain `Error` naming the value otherwise. These two assertions prove the field arrives through `createWorld` and through a load, with no new block matrix.
4. Serializer - change nothing in `serializeWorld`, `deserializeWorld` or `SCENARIO_VERSION`. The saved shape stays version 1 on this branch, body entries stay `kind`, `position`, `velocity` and `radius`, and the version 2 assertion at `check.mjs:131-137` stays as built. Recorded events are not serialized because `serializeWorld` writes an explicit field list.
5. Docs - no `docs/` page changes. `docs/scenarios.md` belongs to held D3 after its re-detail, and this phase changes no user visible behavior. No permanent file names a plan or a phase.

**Callers / wiring to update:**
- `js/world.js:135` - `deserializeWorld` builds through `createWorld`, so a loaded world carries `recordedEvents: []` with no serializer edit.
- `js/main.js` preset builds through `createWorld` - receive the empty array with no call change. No replay base, hook or button is added in this phase.
- `check.mjs:21-30`, `check.mjs:47-53` and `check.mjs:63-77` - every `snapshot` caller receives body entries with `angle` and `angularVelocity` copied, and `JSON.stringify` equality still holds on this branch because both sides carry `undefined` for fields bodies here lack.
- No other caller reads `world.recordedEvents` yet. Held D3 owns `recordEvent`, `applyEvent` and `replayScenario` after its re-detail.

**Config / schema / migrations:**
- None. No config key, migration or schema change. `SCENARIO_VERSION` stays 1 on this branch.
- Retained records and their named consumer/owner: `world.recordedEvents` is retained on the active world because held D3 Replay is its consumer, owned by the world literal in `createWorld`. It is an empty array until D3 records events, and it never enters a saved scenario, slot or export. No hash, receipt or log is added.

**Touched files:**
<!-- touched-files:start -->
- `js/world.js` - changed: `createWorld` gains `recordedEvents: []` beside `bodies`, no serializer change
- `check.mjs` - changed: body entries in `snapshot(world)` also carry `angle` and `angularVelocity`, plus empty-array assertions for a built world and a loaded world, zero new test functions
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not change `serializeWorld`, `deserializeWorld`, `SCENARIO_VERSION` or any saved body field on this branch. The version 2 body and `nextId` extension is release merge work in the shared design, and the version 2 rejection assertion in `check.mjs` stays.
- Do not add `nextId`, `grab` or any plan-b field to `createWorld` here. The literal union lands at the release merge, and the fields are disjoint.
- Do not create `js/events.js`, `replayScenario`, a Replay button, a stats readout or `docs/scenarios.md`. Held D3 owns those after its re-detail.
- Do not add a second snapshot function or wrap `angle` and `angularVelocity` in fallback values. Copy `body.angle` and `body.angularVelocity` exactly, matching the merged snapshot shape.
- Recorded events stay out of saved scenarios. `serializeWorld` keeps its explicit field list, so the new field cannot leak into a slot or an export by accident.
- No build step, backend, dependency, external asset or absolute path. Relative imports only, and permanent comments never name a plan or a phase.

**Tests:**
- New/changed/deleted: `check.mjs` only, adapted in place as in build steps 2 and 3. Zero new test functions (the script has none and this phase uses 0 of the 3 allowed). No existing check is deleted or weakened, and the D2 version 2 rejection assertion stays.
- Fast gate: `node check.mjs`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because a `js/` module changes. Serve under the `toy-physics-serve` lock per `AGENT-INSTRUCTIONS/LOCAL/gates.md`, confirm counters move and zero console errors at desktop width and phone width, and stop only the server process this session started, by its own PID, while holding the lock. Agent generation: not run, no agent files change.
- Slow gate (over two minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`, with the preset, reset, 600 tick and D2 round trip comparisons passing through the extended snapshot and the empty `recordedEvents` assertions passing for a built world and a loaded world.
- Take the `toy-physics-serve` lock, serve the root with `python3 serve.py --port <port>` on the port in `base_url` in `AGENT-INSTRUCTIONS/LOCAL/user-test.json`, open the page at desktop width and phone width, and confirm moving counters and zero console errors. Stop only the server process this session started, by its own PID, while holding the lock. Never stop, kill or restart a listener this session did not start, and never kill by port or process name.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` section 3a are satisfied.
- [ ] `createWorld` in `js/world.js` carries `recordedEvents: []` beside `bodies`, before `createOpeningState(world)` runs, and a world built through `deserializeWorld` carries the empty array.
- [ ] `snapshot(world)` in `check.mjs` carries `angle` and `angularVelocity` on each body entry beside `position`, with the particle mapping and all equality loops unchanged.
- [ ] `serializeWorld`, `deserializeWorld`, `SCENARIO_VERSION` and every saved body field are unchanged. The saved shape stays version 1 and recorded events never enter it.
- [ ] No `js/events.js`, replay function, Replay button, stats readout or `docs/scenarios.md` was created in this phase.
- [ ] `node check.mjs` prints `ok` and the browser load shows moving counters with zero console errors at desktop and phone widths.
- [ ] Test budget respected (REPO-RULES section 3a), zero new test functions. The receipt reports functions added and deleted. Any line counts are observations, not gates.
- [ ] Fast phase gate and the browser load conditional gate pass. Slow gates: none.
- [ ] No `docs/` page changes in this phase, and no permanent file refers to a plan.
- [ ] Safety commit on branch `plan-d`, and a revision-bound verification receipt exists.
- [ ] On passing evidence: compress this file into `phases/done/D3r-recorded-events-and-snapshot-angle.md` (frozen contract only) and flip the `full-plan.md` status row to `done`. Held D3 returns to planned handling through its own re-detail after this resolution, per the shared design.

**Exit:** `createWorld` on this branch carries `recordedEvents: []`, the headless snapshot carries body `angle` and `angularVelocity` in the merged shape, and the version 1 serializer is untouched, so held D3 re-details against both landings and builds its replay block on the merged snapshot.
