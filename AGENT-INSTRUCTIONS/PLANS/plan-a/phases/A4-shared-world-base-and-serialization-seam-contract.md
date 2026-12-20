## Phase A4 - Shared world base and serialization seam contract

**Status:** active.
**Depends on:** A2r (`phases/done/A2r-wind-in-world-settings-and-particle-integration.md`: `settings.wind`, wind integration in `integrateParticles` and the frozen `stepWorld` call order) and the shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-d-D3.md`.
**Scope:** No-code contract and verification phase before the held phase A2. Confirm branch `plan-a` matches the shared design for the `js/world.js` base-world, opening-state and serialization seam: `createWorld(seed, width, height)` builds the world object directly with settings `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: -200, y: 0 } }` and calls `createOpeningState(world)`; `createOpeningState` is the one opening-scene builder; branch `plan-a` has no `createBaseWorld`, no `serializeWorld`/`deserializeWorld`, no `js/scenarios.js` and no serialization assertions in `check.mjs`. Record the merged seam contract and assign the merge-only `js/world.js` and `check.mjs` work to the release merge-resolution pass. Change no repository file.
**Gate level:** minimal - no repository code, test, documentation, configuration or style file changes; the phase confirms the existing branch contract and records it, with the fast phase gate as verification.
**Simplicity statement:** this phase adds no code, no serialization seam, no second base-world builder, no second opening-scene path, no copy of plan-d's files and no new test or documentation. Any mismatch with the contract is reported to the orchestrator instead of patched around; no legacy, fallback or defensive path is added.

**Current state (verified):**
- `js/world.js` - line 1 header `// The DOM free fixed step world and its step loop.`; line 3 imports `{ makeClothPatch, solveClothConstraints }` from `./cloth.js`; exports `FIXED_DT` (1/120), `SUBSTEPS` (2), `SEED` (1234), `GRAB_EASE` (0.25), `GRAB_PULL_RATE` (12), `createWorld` and `createOpeningState` plus `stepWorld`; holds no `createBaseWorld`, `SCENARIO_VERSION`, `clonePlain`, `isPlainObject`, `isFiniteNumber`, `fail`, `requirePoint`, `serializeWorld` or `deserializeWorld`.
- `js/world.js` line 30 `createWorld(seed, width, height)` builds the object literal with `seed`, `rng: createRng(seed)`, `tick: 0`, `width`, `height`, `nextId: 0`, `grab: null`, `recordedEvents: []`, `settings: { gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: -200, y: 0 } }`, `particles: []`, `constraints: []` and `bodies: []`, calls `createOpeningState(world)` at line 51 and returns the world at line 52.
- `js/world.js` line 56 `createOpeningState(world)` adds two `makeClothPatch` calls at `{ x: 120, y: 60 }` and `{ x: 120, y: 260 }`, each 10 columns by 6 rows at spacing 28, then three `makeFallingCircle` calls at `{ x: 200, y: 80 }` radius 18, `{ x: 320, y: 40 }` radius 14 and `{ x: 420, y: 120 }` radius 22, and returns `world`. It is called only from `js/world.js` line 51 inside `createWorld`.
- `js/world.js` lines 71 to 87 `integrateParticles(world, dt)` skips pinned particles, applies `settings.kinds[particle.kind]` overrides for `gravityY` and `damping` and adds `settings.wind` acceleration; lines 149 to 160 `stepWorld(world)` runs two substeps of `integrateParticles`, `pullGrab`, `stepFallingBodies(world, dt)`, `solveClothConstraints(world, world.settings.constraintIterations)`, `collideParticles` and `collideBodies`, then increments `world.tick`.
- `js/scenarios.js` - absent from the `plan-a` worktree; no module on branch `plan-a` defines a base-world builder other than the object literal in `createWorld`, and no module defines an opening-scene builder other than `createOpeningState`.
- `js/cloth.js`, `js/bodies.js`, `js/events.js`, `js/rng.js`, `js/vec2.js`, `js/render.js`, `js/main.js`, `js/app.js`, `index.html`, `style.css` and `serve.py` - the branch carries the A2r tree; `js/vec2.js` exports the six helpers `add`, `sub`, `scale`, `dot`, `length` and `distance`; `js/cloth.js` exports `makeClothPatch`, `pinParticle`, `unpinParticle` and `solveClothConstraints`.
- `check.mjs` - header at line 1 names the opening world state, ids, outlines, the grab pull, recorded events, cloth constraints, per-kind overrides and wind; line 3 imports `{ createWorld, stepWorld, SEED }` from `./js/world.js`; line 4 carries an unused side-effect import `import "./js/cloth.js";`; no serialization, preset or replay import or assertion exists; the single script ends with `console.log("ok")` at line 101.
- `docs/` - holds only `docs/requirements.md`; neither `docs/cloth.md` nor `docs/scenarios.md` exists.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-d-D3.md` - binding shared design for the base-world, opening-state and serialization seam, the plan-a branch rule, the merged target shape and the merge-only release merge-resolution assignment.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/full-plan.md` and `AGENT-INSTRUCTIONS/PLANS/plan-a/scope.md` - binding design rules, the protected shared `js/world.js` and `js/vec2.js` rule and the status table; `A4` is the active resolution row and `A2` stays planned without a phase file until this phase completes.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md` and `phases/done/A2r-wind-in-world-settings-and-particle-integration.md` - frozen particle kind and id, per-kind override, constraint-pass, opening-patch, wind and step-order contracts this phase confirms.
- `js/world.js`, `js/cloth.js`, `js/vec2.js`, `js/rng.js` and `check.mjs` - current code listed above.
- `docs/requirements.md` items 2, 3, 4, 10, 12, 13, 49, 50, 51 and 56 - the fixed-tick particle core, seeded placement and the scenarios plan's saving and replay requirements; item 13 belongs to the scenarios plan.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` - fast phase gate, hard invariants 1, 2 and 4 (relative assets, one seeded generator and fixed ticks, no deferred phase outside a resolution row) and the no-build-step rule.

**Build plan:**
1. Confirm the branch contract with read-only checks; change no repository file.
   - `js/world.js`: confirm the exports are `FIXED_DT`, `SUBSTEPS`, `SEED`, `GRAB_EASE`, `GRAB_PULL_RATE`, `createWorld`, `createOpeningState` and `stepWorld`; confirm `createWorld` builds the object literal directly with the settings `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: -200, y: 0 } }` and one `createOpeningState(world)` call; confirm `createOpeningState` is the only function that fills an opening scene and is called only from `createWorld`.
   - Confirm no base-world or serialization symbols exist in the branch: `grep -rn "createBaseWorld\|serializeWorld\|deserializeWorld\|SCENARIO_VERSION" js check.mjs index.html` returns no matches, and `test ! -e js/scenarios.js` succeeds.
   - Confirm `check.mjs` imports only `createWorld`, `stepWorld` and `SEED` from `./js/world.js` and holds no serialization, preset or replay assertions.
   - Confirm `docs/` holds only `docs/requirements.md`.
2. Run the fast gate on the unchanged head: `node check.mjs` prints `ok`; `node --check` passes for every file in `js/` and for `check.mjs`; `python3 -m py_compile serve.py` passes; `git diff --check` is clean; `git status --short` is empty.
3. Record the frozen contract in this phase and the compressed done contract; no repository file changes.
   - **plan-a branch contract:** `createWorld` builds the world object directly with the settings keys `gravityY`, `damping`, `constraintIterations`, `kinds` and `wind`; `createOpeningState` is the only opening-scene builder; plan-a adds no `createBaseWorld`, no serialization code, no `js/scenarios.js` and no second opening-scene path. A2 and A3 add only `js/cloth.js` work, `createOpeningState` placements and imports, and settings defaults inside `createWorld`'s object literal; later plan-a settings keys, such as A3's stretch limit, join the same `settings` object literal.
   - **merged target seam contract:** `createBaseWorld(seed, width, height)` is the one module-local base-world builder, with settings defaults `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: -200, y: 0 } }` plus any settings key later plan-a phases add; `createWorld(seed, width, height)` returns `createOpeningState(createBaseWorld(seed, width, height))`; `createOpeningState(world)` is the one opening-scene builder holding plan-a's two cloth patches, pinned soft-body loop, rope and three falling circles after A2 lands. `serializeWorld` and `deserializeWorld` sit beside `createWorld` as D2 specified and copy `settings` whole and every plain field of each particle, constraint and body, writing constraint endpoints as particle ids; plan-a's particle `kind`, `pinned`, `{ a, b, rest }` constraints, `settings.kinds`, `settings.wind` and later settings keys round-trip generically with no schema change. D2's validation stays as it is: it checks `gravityY`, `damping` and `constraintIterations` are finite, the required particle and body fields and constraint endpoints, and does not validate other settings keys or per-kind fields. `replayScenario` and the live `rebuild()` build only through `createWorld(seed, width, height)` plus `preset.build(world)`, so with plan-a's rng-drawing opening state both paths consume the same rng sequence and preset builds and replay stay deterministic from the seed. `PRESETS` stay plan-d's presets in `js/scenarios.js`; plan-a does not touch `js/scenarios.js`. `check.mjs` at the release merge keeps the union of both plans' assertions with each plan's own fixtures and style: plan-a's particle, constraint, wind and cloth checks and plan-d's preset, serialization and replay checks; D3's `Opening` serialization fixture exercises plan-a's particle kinds and constraints generically after merge.
   - **merge-only work assigned to the release merge-resolution pass:** form `createBaseWorld` from plan-a's `createWorld` object literal with the union of both plans' settings defaults; make `createWorld` return `createOpeningState(createBaseWorld(...))`; keep plan-d's `serializeWorld`/`deserializeWorld` beside it; merge the `check.mjs` assertions as the union above. This work runs at the release merge, not in A4, A2 or A3.
4. If a check fails or the branch differs from the branch contract, stop and report the mismatch, the failed command and its output to the orchestrator; do not edit repository files to close the gap.
5. A clean match leaves the worktree unchanged at its committed head; no branch commit is expected. Return the revision-bound verification receipt naming that unchanged head and this phase's verification evidence.
6. On passing evidence, compress this phase into `phases/done/A4-shared-world-base-and-serialization-seam-contract.md` as frozen contract only, flip the `full-plan.md` `A4` row to `done` and set its `Phase file` cell to `phases/done/A4-shared-world-base-and-serialization-seam-contract.md`, and leave the `A2` row `planned` with its `Phase file` at `-`. `REVIEW AND ADVANCE` then promotes A2 and re-details it fresh from current code.

**Callers / wiring to update:**
- No caller or wiring changes in this phase.
- `js/world.js` `createWorld` and `createOpeningState` - no change; the current branch contract is confirmed and recorded.
- `js/scenarios.js` - absent on branch `plan-a` and stays absent; `PRESETS`, `serializeWorld` and `deserializeWorld` belong to plan-d's branch and reach plan-a only through the release merge.
- `check.mjs` - no change; the union with plan-d's assertions is merge-only work assigned to the release merge-resolution pass.
- `js/cloth.js`, `js/main.js`, `js/app.js`, `js/render.js`, `js/bodies.js`, `js/events.js`, `js/rng.js`, `js/vec2.js`, `index.html`, `style.css`, `serve.py` and `docs/requirements.md` - no change in this phase.
- The release merge-resolution pass - receives the merge-only work recorded in the contract above; no code for it is written here.

**Config / schema / migrations:**
- None added or changed. Plan-a's settings keys `gravityY`, `damping`, `constraintIterations`, `kinds` and `wind` stay as landed in A1 and A2r; the merged `createBaseWorld` defaults and the generic serialization copy are assigned to the release merge-resolution pass.
- No migration, generated file or build step.
- Retained records and their named consumer/owner: none. No record, log, receipt or hash is added.

**Touched files:**
<!-- touched-files:start -->
- No repository file is created, changed or deleted on branch `plan-a`; this is a no-code contract and verification phase.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Change no repository file on branch `plan-a` in this phase. Do not edit `js/world.js` to add `createBaseWorld`, `serializeWorld`, `deserializeWorld`, serialization helpers or new settings; do not create `js/scenarios.js`; do not add a second base-world builder or a second opening-scene path.
- Do not add plan-d's serialization, replay, preset panel, `docs/scenarios.md` or `check.mjs` union assertions on this branch; those stay on plan-d's branch and the release merge-resolution pass.
- Do not change `js/vec2.js`, `js/cloth.js`, the `stepWorld` call list or order, `integrateParticles`, `settings.wind`, `settings.kinds` or the opening placements from A1 and A2r; A2 and A3 own their scoped cloth and opening additions later.
- Do not touch `js/world.js` or `js/vec2.js` through any route other than this recorded contract; `scope.md` keeps those shared files behind coordinator resolution.
- Do not add a docs page, a test function, a dependency, a build step, an external asset, an absolute path or a network call. All randomness stays in `js/rng.js` under the world seed and the simulation stays fixed-tick.
- Any mismatch with the branch contract stops this phase and is reported to the orchestrator; do not patch, tape around or defensively add code.
- Do not start, implement or detail A2 or A3 in this phase; A2 stays `planned` with `Phase file` at `-` until A4's contract is complete.
- Permanent comments and docs name no plan or phase and carry no history; this phase file records the contract only.

**Tests:**
- New/changed/deleted: none - no test file changes; `check.mjs` stays single-script and unchanged; 0 test functions added and 0 deleted (REPO-RULES §3a).
- Fast gate: `node check.mjs` (must print `ok`); `node --check` on every file in `js/` and on `check.mjs`; `python3 -m py_compile serve.py`; `git diff --check`; `git status --short` empty.
- Conditional gates: none - no page, `js/` module, stylesheet, server or `check.mjs` changes, so the browser-load and agent-generation gates are not triggered.
- Slow gate: none.

**Acceptance test:**
- **Executor:** agent.
- No browser or manual acceptance is required because no repository file changes; the read-only contract checks and fast gate below are the acceptance evidence.
- Run Build plan steps 1 and 2: confirm the `js/world.js` exports and settings object, the absence of `createBaseWorld`/`serializeWorld`/`deserializeWorld`/`SCENARIO_VERSION`, the absence of `js/scenarios.js`, the current `check.mjs` imports and assertions, and `docs/` holding only `docs/requirements.md`.
- Confirm `node check.mjs` prints `ok`, every `node --check` passes, `python3 -m py_compile serve.py` passes, `git diff --check` is clean and `git status --short` is empty. Report the command outputs.
- Confirm the merged seam contract and the merge-only release merge-resolution assignment are recorded as written above. If any check differs, stop and report the mismatch and output.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `js/world.js` exports `FIXED_DT`, `SUBSTEPS`, `SEED`, `GRAB_EASE`, `GRAB_PULL_RATE`, `createWorld`, `createOpeningState` and `stepWorld`; `createWorld` builds the object literal directly with `settings: { gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: -200, y: 0 } }` and calls `createOpeningState(world)`; `createOpeningState` is the only opening-scene builder and is called only from `createWorld`.
- [ ] Branch `plan-a` has no `createBaseWorld`, no `serializeWorld` or `deserializeWorld`, no `js/scenarios.js` and no serialization, preset or replay assertions in `check.mjs`; no plan-d files or fields land on this branch.
- [ ] No repository file changed; `git status --short` is empty at the verified head; no branch commit was needed; no test function was added or deleted.
- [ ] Fast gate passes; no conditional gate is triggered; no slow gate exists.
- [ ] The merged seam contract and the merge-only release merge-resolution assignment are recorded in this phase and its compressed done contract; no `docs/` page changed and `docs/requirements.md` stays accurate.
- [ ] Revision-bound verification receipt names the verified unchanged head; acceptance test ran with agent evidence.
- [ ] On passing evidence: compress this file into `phases/done/A4-shared-world-base-and-serialization-seam-contract.md` (frozen contract only), flip the `full-plan.md` `A4` row to `done` with its `Phase file` cell at `phases/done/A4-shared-world-base-and-serialization-seam-contract.md`, and leave `A2` `planned` with `Phase file` at `-`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote `A2` and detail it fresh from current code, unless the next row is the user-test phase.

**Exit:** branch `plan-a` is confirmed to match the shared design for the base-world, opening-state and serialization seam, the merged seam contract and the merge-only release merge-resolution assignment are recorded in the A4 frozen contract, no repository file changed, and A2 is ready to be detailed fresh.
