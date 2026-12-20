## Phase D3r - Shared merge conformance

**Status:** active.
**Depends on:** D1 (`phases/done/D1-seeded-presets-and-exact-reset.md`) and D2 (`phases/done/D2r-save-load-export-and-import.md`). D1 froze `PRESETS`, the `createPresetWorld` build order and exact reset. D2r froze `serializeWorld` and `deserializeWorld`, the version-1 save format and the saved-scenario controls and hooks.
**Scope:** no-code conformance phase. Confirm plan-d's branch at `6364eb6` and the D3 phase document's contract match plan-d's side of `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-d-coding-done.md`, and record that the release merge-resolution pass owns the combined `check.mjs` and the `js/world.js` target shape. Confirm D3 edits only `js/scenarios.js`, `index.html`, `js/app.js`, `js/main.js`, `check.mjs` and `docs/scenarios.md`, and never `js/world.js`. Change no branch file, test, doc or configuration, make no commit and add or delete no test function.
**Gate level:** minimal - no branch file changes; confirmation is a clean-tree check, the fast gate at the unchanged head and reread of the named files against the shared design.
**Simplicity statement:** this phase writes no code, test, doc, config or migration and deletes no legacy or defensive code. It performs no merge, rebase or cherry-pick, no release merge-resolution work and no patch of another plan's branch. A conformance mismatch is reported to the orchestrator and never patched in D3r.

**Current state (verified):**
- The plan-d worktree is on branch `plan-d` at `6364eb6` with a clean working tree. `js/world.js` is 203 lines; `js/softbody.js`, `js/rope.js`, `js/clock.js`, `js/spatial-hash.js` and `js/narrowphase.js` are absent. `docs/` holds only `requirements.md`; `docs/scenarios.md` is absent.
- `js/world.js` - line 1 header is `// The DOM free fixed step world, its step loop and its plain-data serialization.`. `createWorld(seed, width, height)` sets `grab: null`, `recordedEvents: []` and settings `{ gravityY: 900, damping: 0.99, constraintIterations: 3 }` with no `kinds`, `windX` or `windY`. `clonePlain`, `serializeWorld(world)` and `deserializeWorld(data)` are the D2r serialization seam: `serializeWorld` copies seed, tick, width, height, `nextId`, settings whole, every plain particle, constraint and body field, writes constraint endpoints as particle ids, and omits `rng`, `grab` and `recordedEvents`. `deserializeWorld` returns a fresh world with `rng: createRng(data.seed)`, `grab: null`, `recordedEvents: []`, no opening scene, and constraint endpoints pointing at the new particle objects. `createOpeningState(world)` builds one cloth patch (`makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28)`) and three falling circles, so the branch opening is 3 bodies, 60 particles and 104 constraints, verified with `createWorld(SEED, 960, 540)`. `integrateParticles` uses the starting-tree world gravity and damping with no per-kind overrides and no wind. `stepWorld` runs two substeps of `integrateParticles`, `pullGrab`, `stepFallingBodies`, `solveClothConstraints`, `collideParticles` and `collideBodies`, then increments `world.tick`; `stepRigidBodies` is absent.
- `js/scenarios.js` - `PRESETS` holds six presets. `Opening` delegates to `createOpeningState`. The other five use `definePreset`, whose `build` calls `prepareWorld` to clear `particles`, `constraints` and `bodies`, reset `nextId = 0` and reseed `rng = createRng(world.seed)`, so their builds are independent of the opening scene. `assertScenarioShape(data)` validates the required version-1 fields and does not reject extra fields, and `deserializeWorld` copies every plain field, so `settings.kinds`, `windX`, `windY`, `kind` and soft-body or rope particles and constraints round trip unchanged with no save-format or validation change. No replay function exists.
- `index.html` - `section.panel-group[data-group="scenarios"]` holds the preset select, Reset, slot name, Save, saved slot select, Load, Export, Import, hidden `input#import-file` and `p#scenario-error`; `section.readout` holds the four counters. No replay button exists.
- `js/app.js` - `mountApp(document, hooks, initiallyPaused = false)` wires Pause, Reset, preset selection, Save, Load, Export and Import, shows hook errors in `#scenario-error`, and returns `{ update, setPaused }`. No replay listener or `onReplay` hook exists.
- `js/main.js` - owns `selectedPreset`, `createPresetWorld`, `world`, `paused`, `applyLoaded`, the frame loop and the hooks. It has no `runPreset` tracking and no replay hook; the frame loop uses the starting `createWorld` and `stepWorld` path.
- `check.mjs` - 181 lines, one script with inline assertions and the side-effect `import "./js/cloth.js";`. It covers starting determinism, ids, outlines, grab, `pin` and `unpin` events, D1 presets, `Stress`, exact reset and D2r serialization, slot, JSON and bad-input blocks. No replay block exists.
- `phases/D3-deterministic-replay-and-scenario-stats.md` - the retained D3 phase document, with the D3 row planned and its Phase file cleared while D3r is active. Its contract edits only `js/scenarios.js` (`replayRecord`, `replayScenario`), `index.html` (`button#replay-button`), `js/app.js` (`onReplay` wiring), `js/main.js` (`runPreset` and `onReplay`), `check.mjs` (one additive inline replay block) and `docs/scenarios.md` (new page). D3 leaves `js/events.js`, the serialization seam, the version-1 save format and `js/world.js` untouched. Replay rebuilds through `createWorld(record.seed, width, height)` plus the matching `PRESETS` `build`, steps through `stepWorld` and applies recorded events through `applyEvent`. Its replay block uses the plan-distinct locals `replayPreset`, `live`, `looseReplay`, `record` and `replayed`.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-d-coding-done.md` - sections 1 to 4: the `js/world.js` merge target, serialization-seam preservation, `assertScenarioShape` extra-field behavior, D3's edit fence, `check.mjs` merge ownership and D3r's scope.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md` - sections 1 and 4: the merged `js/world.js` substep order and the `check.mjs` merge rules cited by `plan-a-A2+plan-d-coding-done.md`.
- `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/D3-deterministic-replay-and-scenario-stats.md` - the D3 phase document's contract to confirm against shared design sections 1 and 2.
- `AGENT-INSTRUCTIONS/PLANS/plan-d/full-plan.md` - status table, binding design rules and scoped D3 entry.
- `AGENT-INSTRUCTIONS/PLANS/plan-d/scope.md` - branch `plan-d`, commit and shared-file fence.
- `phases/done/D1-seeded-presets-and-exact-reset.md` and `phases/done/D2r-save-load-export-and-import.md` - frozen `PRESETS`, reset and save-format contracts.
- `js/world.js`, `js/scenarios.js`, `js/app.js`, `js/main.js`, `index.html`, `check.mjs` - the files and symbols verified above.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` - the fast gate commands and conditional gates.

**Build plan:**
1. Confirm the branch and worktree state. In the plan-d worktree, confirm the branch is `plan-d`, `git rev-parse HEAD` is `6364eb6` and `git status --porcelain` prints nothing. Confirm no branch file is changed by this phase.
2. Confirm the branch files match plan-d's side of the shared design sections 1 and 2. Reread `js/world.js` and confirm the serialization seam is verbatim, `createWorld` has `grab: null` and `recordedEvents: []`, the opening is the one cloth patch plus three circles and holds 3 bodies, 60 particles and 104 constraints, `integrateParticles` has no per-kind override or wind, and `stepWorld` keeps `stepFallingBodies` with no `stepRigidBodies`. Reread `js/scenarios.js` and confirm `Opening` delegates to `createOpeningState`, the other five presets call `prepareWorld` through `definePreset` and `assertScenarioShape` accepts extra fields. Confirm `js/softbody.js`, `js/rope.js`, `js/clock.js`, `js/spatial-hash.js` and `js/narrowphase.js` are absent.
3. Confirm the D3 phase contract matches plan-d's side of the shared design. Reread `phases/D3-deterministic-replay-and-scenario-stats.md` and confirm D3 edits only `js/scenarios.js`, `index.html`, `js/app.js`, `js/main.js`, `check.mjs` and `docs/scenarios.md`, never `js/world.js`, the serialization seam, the save format or validation. Confirm replay rebuilds through `createWorld` plus the matching preset `build`, steps through `stepWorld`, applies events through `applyEvent`, and inherits wind, soft bodies and ropes deterministically at the release merge with no `js/scenarios.js` change for A2. Confirm the replay block stays additive with locals `replayPreset`, `live`, `looseReplay`, `record` and `replayed` and assumes no other plan's opening counts.
4. Confirm release merge-resolution ownership is recorded in this phase and unchanged on the branch. The release merge-resolution pass owns the combined `check.mjs`, including plan-d's D1, D2r and D3 blocks kept additively, dropping the side-effect `import "./js/cloth.js";` and resolving shared starting-base local names, and owns the `js/world.js` target shape in shared design section 1 and `plan-a-A2+plan-b-B2.md` section 1, including the `stepRigidBodies` call. D3r performs neither.
5. On any conformance mismatch, stop and report the exact mismatch to the orchestrator. Do not edit a branch file, test, doc or configuration and do not create a commit.

**Callers / wiring to update:**
- None. D3r changes no branch file, wiring, import or export.

**Config / schema / migrations:**
- None. The version-1 scenario format and `assertScenarioShape` stay unchanged. No new retained record. The D2r localStorage slots (`physics-playground:save:<name>`) remain the only stored scenario records, owned by `js/scenarios.js`.

**Touched files:**
<!-- touched-files:start -->
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not change a branch file, test, doc, config or migration and do not create a commit. The branch head stays `6364eb6` with a clean working tree.
- Do not merge, rebase or cherry-pick another plan's branch, and add no plan-a, plan-b, plan-c or plan-e file, import or assertion to plan-d.
- Do not perform the release merge-resolution work: do not combine `check.mjs` imports or assertion blocks, do not drop the side-effect `import "./js/cloth.js";`, do not rename or block-scope another plan's locals, do not edit `js/world.js` toward the merged target and do not add `stepRigidBodies`, soft bodies, ropes, wind, per-kind overrides or a second cloth patch.
- Keep the D3 edit fence: D3 edits only `js/scenarios.js`, `index.html`, `js/app.js`, `js/main.js`, `check.mjs` and `docs/scenarios.md`, never `js/world.js` and never the serialization seam or version-1 save format.
- Report any conformance mismatch to the orchestrator and never patch it in D3r. Do not edit another plan's plan file, status table or resolution phase.
- Plan documents live outside the project repository. Never stage or commit `AGENT-INSTRUCTIONS/` from the worktree.
- Do not add permanent docs, comments, history or plan ids to any product file.

**Tests:**
- New/changed/deleted: none. Zero test functions added and zero deleted, with no branch file change.
- Fast gate: at unchanged head `6364eb6`, run `node check.mjs` (expects `ok`), `node --check` once per `js/` file, `python3 -m py_compile serve.py` and `git diff --check`.
- Conditional gates: none, because no page, `js/` module, stylesheet or server file changes.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
1. Confirm branch `plan-d` at `6364eb6` with a clean working tree (`git branch --show-current`, `git rev-parse HEAD`, `git status --porcelain`).
2. Reread the files named in Current state and confirm each fact against plan-d's side of shared design sections 1, 2 and 3. Expect no mismatch.
3. Reread `phases/D3-deterministic-replay-and-scenario-stats.md` and confirm the D3 edit fence, replay path, additive check block, local names and release merge fence match shared design sections 1 to 3. Expect no mismatch.
4. Run the fast gate commands at unchanged head `6364eb6`. Expect `ok`, zero syntax or compile errors and an empty `git diff --check`.
5. Confirm this phase changed no branch file, created no commit and records release merge-resolution ownership of the combined `check.mjs` and the `js/world.js` target.

**Completion checklist (gate):**
- [ ] Gate level `minimal` requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] Branch `plan-d` stays at `6364eb6` with a clean working tree and no branch file, test, doc, config or commit changed by D3r.
- [ ] Branch baseline matches plan-d's side of the shared design: `js/world.js` keeps the serialization seam and module header verbatim, `grab: null`, `recordedEvents: []`, the one-patch plus three-circle opening, the starting integration and `stepFallingBodies`; `Opening` delegates to `createOpeningState`; the other presets call `prepareWorld`; `assertScenarioShape` accepts extra fields.
- [ ] Held D3 contract matches plan-d's side of the shared design: edits only `js/scenarios.js`, `index.html`, `js/app.js`, `js/main.js`, `check.mjs` and `docs/scenarios.md`; never edits `js/world.js`, the serialization seam or the save format; replay uses `createWorld` plus preset `build`, `stepWorld` and `applyEvent`; the check block stays additive with locals `replayPreset`, `live`, `looseReplay`, `record` and `replayed`.
- [ ] Release merge-resolution ownership of the combined `check.mjs` and the `js/world.js` target shape is recorded, and D3r performed none of that work.
- [ ] No conformance mismatch found. Fast gate passes at unchanged head `6364eb6`; no conditional or slow gate applies.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports zero test functions added and zero deleted.
- [ ] Revision-bound verification receipt names unchanged head `6364eb6`; no commit created.
- [ ] On passing evidence compress this file into `phases/done/D3r-shared-merge-conformance.md` (frozen contract only) and flip the D3r `full-plan.md` status row to `done`; `REVIEW AND ADVANCE` then details the planned D3 row fresh citing `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-d-coding-done.md`.

**Exit:** plan-d's branch at `6364eb6` and the D3 contract confirm plan-d's side of the shared design with no branch file change, the release merge-resolution pass owns the combined `check.mjs` and the `js/world.js` target, and the planned D3 row is ready for fresh detail citing the shared design.
