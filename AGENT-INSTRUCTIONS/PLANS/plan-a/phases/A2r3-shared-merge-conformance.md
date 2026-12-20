## Phase A2r3 - Shared merge conformance

**Status:** active.
**Depends on:** A1 (`phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md`), A2r (`phases/done/A2r-shared-step-core-conformance.md`) and A2r2 (`phases/done/A2r2-shared-check-conformance.md`). A1 froze the particle `kind`, per-kind overrides and two opening cloth patches. A2r and A2r2 froze the shared step-core and shared check settlements for plan-a.
**Scope:** no-code conformance phase. Confirm plan-a's branch at `6767717` and the A2 phase document's contract match plan-a's side of `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-d-coding-done.md`, with `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md` and `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-e-coding-done.md` remaining in force, and record that the release merge-resolution pass owns the combined `check.mjs` and the `js/world.js` target shape. Change no branch file, test, doc or configuration, make no commit and add or delete no test function.
**Gate level:** minimal - no branch file changes; confirmation is a clean-tree check, the fast gate at the unchanged head and reread of the named files against the shared designs.
**Simplicity statement:** this phase writes no code, test, doc, config or migration and deletes no legacy or defensive code. It performs no merge, rebase or cherry-pick, no release merge-resolution work and no patch of another plan's branch. A conformance mismatch is reported to the orchestrator and never patched in A2r3.

**Current state (verified):**
- The plan-a worktree is on branch `plan-a` at `6767717` with a clean working tree. `js/softbody.js`, `js/rope.js`, `js/clock.js`, `js/spatial-hash.js` and `js/narrowphase.js` are absent. `docs/` holds only `requirements.md`; `docs/cloth.md` is absent.
- `js/world.js` - line 1 header is `// The DOM free fixed step world and its step loop.`. It imports `{ makeClothPatch, solveClothConstraints }` from `./cloth.js` and `{ makeFallingCircle, stepFallingBodies, wakeBody }` from `./bodies.js`. `createWorld(seed, width, height)` sets `grab: null`, `recordedEvents: []` and settings `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {} }` with no `windX` or `windY`. `createOpeningState(world)` builds the two cloth patches (`makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28)` and `makeClothPatch(world, { x: 120, y: 280 }, 8, 5, 28)`) and the three falling circles with no `world.rng` draw; `createWorld(SEED, 960, 540)` gives 3 bodies, 100 cloth particles and 171 constraints. `integrateParticles` reads per-kind `gravityY` and `damping` overrides with `??` fallbacks and has no wind. `stepWorld` runs two substeps of `integrateParticles`, `pullGrab`, `stepFallingBodies`, `solveClothConstraints`, `collideParticles` and `collideBodies`, then increments `world.tick`; `stepRigidBodies` is absent.
- `js/cloth.js` exports `makeClothPatch(world, origin, columns, rows, spacing)`, `pinParticle(world, particle)`, `unpinParticle(world, particle)` and `solveClothConstraints(world, iterations)`. `js/vec2.js` exports `add`, `sub`, `scale`, `dot`, `length` and `distance`. `js/bodies.js` exports `MATERIALS` with the single `default` entry `#ececf2`, `makeFallingCircle`, `bodyOutline`, `wakeBody` and `stepFallingBodies`. `stepRigidBodies` is absent.
- `check.mjs` - one script with inline assertions. It imports `createRng` from `./js/rng.js`, `createWorld, stepWorld, SEED` from `./js/world.js`, `distance` from `./js/vec2.js`, the side-effect `import "./js/cloth.js";`, `bodyOutline` from `./js/bodies.js` and `recordEvent, applyEvent` from `./js/events.js`. It asserts ids, 600-tick determinism, the pinned particle, the 2 px constraint-rest tolerance over the 171 opening constraints, the cloth override with `settings.kinds.cloth = { gravityY: 0 }` and no wind zeroing, the circle outline, grab pull, `pin` and `unpin` events and the unknown-event throw. It imports no `makeRope`, scenarios module, `node:fs`, `readFileSync` or `js/clock.js`, and has no opening-total, soft-body, rope, seeded-placement or wind assertion.
- `phases/A2-soft-bodies-and-ropes.md` - the retained A2 phase document, with the A2 row planned and its Phase file cleared while A2r3 is active. Its contract creates `js/softbody.js` (`makeSoftBodyLoop(world, center, radius, count)`) and `js/rope.js` (`makeRope(world, origin, count, spacing, pinnedStart, pinnedEnd)`). It edits `js/world.js` for the `pinParticle`, `makeSoftBodyLoop` and `makeRope` imports, settings `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, windX: 120, windY: 0 }`, the seeded soft-body loop at `{ x: 240 + world.rng.next() * 80, y: 460 + world.rng.next() * 40 }` with its top particle pinned through `pinParticle`, the seeded rope at `{ x: 40 + world.rng.next() * 50, y: 240 + world.rng.next() * 40 }` in that rng draw order after the three falling circles, wind terms `settings.windX * dt * dt` and `settings.windY * dt * dt` on unpinned particles in `integrateParticles` beside the per-kind overrides, and updated doc comments. It keeps `stepFallingBodies` in `stepWorld`, leaves `js/vec2.js`, `js/bodies.js` and `js/cloth.js` untouched, and adds no `stepRigidBodies`. It edits `check.mjs` with A2 assertions using plan-distinct locals `softParticles`, `ropeParticles`, `other`, `ropeCheck`, `windXWorld` and `windYWorld`, zeroes `settings.windX` and `settings.windY` in the A1 override block, drops the side-effect cloth import, imports `makeRope`, keeps `bodyOutline` as the single bodies import and asserts the opening totals 3 bodies, 120 particles and 190 constraints. A2 changes no docs page.
- No A2 branch edit has landed at the baseline. The A2 contract matches plan-a's side of the shared designs and keeps the release merge fence: `js/vec2.js` untouched, `stepFallingBodies` kept, no `stepRigidBodies`, no combined `check.mjs` imports or assertion blocks and no plan-b, plan-e or plan-d imports or assertions.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-d-coding-done.md` - sections 1 to 4: the `js/world.js` merge target, plan-d's serialization seam preserved verbatim, plan-a's A2 `js/world.js` edits, `check.mjs` merge rules, branch assignments and A2r3's scope.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md` - sections 1, 2, 3, 4, 5 and 6: the merged step-core target and substep order, untouched `js/vec2.js`, disjoint new modules, `check.mjs` merge rules and release merge ownership.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-e-coding-done.md` - sections 1 to 3: the combined `check.mjs` imports and assertion ownership and plan-e's fixed branch.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/phases/A2-soft-bodies-and-ropes.md` - the A2 phase document's contract to confirm against the shared designs.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/full-plan.md` - status table, binding design rules and scoped A2 entry.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/scope.md` - branch `plan-a`, commit and shared-file fence.
- `phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md`, `phases/done/A2r-shared-step-core-conformance.md` and `phases/done/A2r2-shared-check-conformance.md` - frozen cloth, override, step-core and check contracts.
- `js/world.js`, `js/cloth.js`, `js/bodies.js`, `js/vec2.js`, `check.mjs` - the files and symbols verified above.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` - the fast gate commands and conditional gates.

**Build plan:**
1. Confirm the branch and worktree state. In the plan-a worktree, confirm the branch is `plan-a`, `git rev-parse HEAD` is `6767717` and `git status --porcelain` prints nothing. Confirm no branch file is changed by this phase.
2. Confirm the branch baseline matches plan-a's side of the shared designs. Reread `js/world.js` and confirm the A1 step core: imports with no `pinParticle`, `makeSoftBodyLoop`, `makeRope` or `stepRigidBodies`; settings with `kinds` and no `windX` or `windY`; the two-patch plus three-circle opening with no `world.rng` draw; per-kind `gravityY` and `damping` overrides with `??` fallbacks and no wind; `stepFallingBodies` in `stepWorld`; 3 bodies, 100 particles and 171 constraints. Confirm `js/softbody.js`, `js/rope.js`, `js/clock.js`, `js/spatial-hash.js` and `js/narrowphase.js` are absent. Reread `js/vec2.js`, `js/cloth.js` and `js/bodies.js` and confirm the baseline exports above.
3. Confirm the A2 phase contract matches plan-a's side of the shared designs. Reread `phases/A2-soft-bodies-and-ropes.md` and confirm A2 edits only `js/softbody.js`, `js/rope.js`, `js/world.js` and `check.mjs`, adds the wind settings, seeded opening soft-body loop and rope in the A2 rng draw order with the loop top pinned through `pinParticle`, adds the wind terms beside the per-kind overrides, keeps `stepFallingBodies`, and leaves `js/vec2.js`, `js/bodies.js`, `js/cloth.js` and docs untouched. Confirm the A2 check edits use the plan-distinct locals `softParticles`, `ropeParticles`, `other`, `ropeCheck`, `windXWorld` and `windYWorld`, zero wind in the A1 override block, drop the side-effect cloth import and add no plan-b, plan-e, plan-d, clock, accessibility or scenario import or assertion.
4. Confirm release merge-resolution ownership is recorded in this phase and unchanged on the branch. The release merge-resolution pass owns the combined `check.mjs` keeping plan-a's A1 and A2 blocks, plan-d's D1, D2r and D3 blocks, plan-b's B2 blocks and plan-e's E1 and E2 blocks additively, dropping the side-effect `import "./js/cloth.js";`, combining imports and resolving shared starting-base locals. It owns the `js/world.js` target shape in `plan-a-A2+plan-d-coding-done.md` section 1 and `plan-a-A2+plan-b-B2.md` section 1: plan-a's A2 wind, opening and integration work, plan-d's serialization seam verbatim, and the `stepRigidBodies` call between `pullGrab` and `solveClothConstraints`. A2r3 performs neither.
5. On any conformance mismatch, stop and report the exact mismatch to the orchestrator. Do not edit a branch file, test, doc or configuration and do not create a commit.

**Callers / wiring to update:**
- None. A2r3 changes no branch file, wiring, import or export.

**Config / schema / migrations:**
- None. A2r3 adds no settings key, schema or migration and changes no retained record. Retained records stay none.

**Touched files:**
<!-- touched-files:start -->
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not change a branch file, test, doc, config or migration and do not create a commit. The branch head stays `6767717` with a clean working tree.
- Do not implement A2's edits in A2r3. A2r3 confirms plan-a's branch and A2's contract only.
- Do not merge, rebase or cherry-pick another plan's branch, and add no plan-b, plan-c, plan-d or plan-e file, import or assertion to plan-a.
- Do not perform the release merge-resolution work: do not add `stepRigidBodies` to `js/world.js`, do not edit `js/world.js` toward the merged target, do not combine `check.mjs` imports or assertion blocks, do not drop the side-effect `import "./js/cloth.js";` and do not rename or block-scope another plan's locals.
- Keep the shared-design fence: `js/vec2.js`, `js/bodies.js` and `js/cloth.js` stay untouched, no `js/clock.js`, `node:fs`, `readFileSync`, clock or accessibility assertion is added, and no plan-b, plan-d or plan-e assertion is added.
- Report any conformance mismatch to the orchestrator and never patch it in A2r3. Do not edit another plan's plan file, status table or resolution phase.
- Plan documents live outside the project repository. Never stage or commit `AGENT-INSTRUCTIONS/` from the worktree.
- Do not add permanent docs, comments, history or plan ids to any product file.

**Tests:**
- New/changed/deleted: none. Zero test functions added and zero deleted, with no branch file change.
- Fast gate: at unchanged head `6767717`, run `node check.mjs` (expects `ok`), `node --check` once per `js/` file, `python3 -m py_compile serve.py` and `git diff --check`.
- Conditional gates: none, because no page, `js/` module, stylesheet or server file changes.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
1. Confirm branch `plan-a` at `6767717` with a clean working tree (`git branch --show-current`, `git rev-parse HEAD`, `git status --porcelain`).
2. Reread the files named in Current state and confirm each fact against plan-a's side of shared design sections 1, 2 and 3 and the earlier two shared designs. Expect no mismatch.
3. Reread `phases/A2-soft-bodies-and-ropes.md` and confirm the A2 scope, edit list, settings, opening rng draw order, wind terms, check edits, local names and release merge fence match the shared designs. Expect no mismatch.
4. Run the fast gate commands at unchanged head `6767717`. Expect `ok`, zero syntax or compile errors and an empty `git diff --check`.
5. Confirm this phase changed no branch file, created no commit and records release merge-resolution ownership of the combined `check.mjs` and the `js/world.js` target.

**Completion checklist (gate):**
- [ ] Gate level `minimal` requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] Branch `plan-a` stays at `6767717` with a clean working tree and no branch file, test, doc, config or commit changed by A2r3.
- [ ] Branch baseline matches plan-a's side of the shared designs: `js/world.js` keeps the A1 step core, per-kind overrides with `??` fallbacks, the two-patch plus three-circle opening with no rng draw, `stepFallingBodies` and no wind or `stepRigidBodies`; the opening holds 3 bodies, 100 particles and 171 constraints; `js/softbody.js`, `js/rope.js`, `js/clock.js`, `js/spatial-hash.js` and `js/narrowphase.js` are absent; `js/vec2.js`, `js/cloth.js` and `js/bodies.js` hold their baseline exports.
- [ ] Held A2 contract matches plan-a's side of the shared designs: creates `js/softbody.js` and `js/rope.js`; edits `js/world.js` for the wind settings, seeded opening loop and rope in the A2 rng draw order with the loop top pinned through `pinParticle`, wind terms beside per-kind overrides and doc comments, keeping `stepFallingBodies`; edits `check.mjs` with plan-distinct locals, zeroed wind in the A1 override block, `makeRope` imported and the side-effect cloth import dropped; touches no docs and no `js/vec2.js`, `js/bodies.js` or `js/cloth.js`.
- [ ] Release merge-resolution ownership of the combined `check.mjs` and the `js/world.js` target shape, including plan-d's serialization seam verbatim and the `stepRigidBodies` call, is recorded and A2r3 performed none of that work.
- [ ] No conformance mismatch found. Fast gate passes at unchanged head `6767717`; no conditional or slow gate applies.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports zero test functions added and zero deleted.
- [ ] Revision-bound verification receipt names unchanged head `6767717`; no commit created.
- [ ] On passing evidence compress this file into `phases/done/A2r3-shared-merge-conformance.md` (frozen contract only) and flip the A2r3 `full-plan.md` status row to `done`; `REVIEW AND ADVANCE` then details the planned A2 row fresh citing `plan-a-A2+plan-d-coding-done.md`, `plan-a-A2+plan-b-B2.md` and `plan-a-A2+plan-e-coding-done.md`.

**Exit:** plan-a's branch baseline at `6767717` and the A2 contract confirm plan-a's side of the shared designs with no branch file change, the release merge-resolution pass owns the combined `check.mjs` and the `js/world.js` target, and the planned A2 row is ready for fresh detail citing all three shared designs.
