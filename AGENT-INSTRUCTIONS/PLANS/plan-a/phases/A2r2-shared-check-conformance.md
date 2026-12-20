## Phase A2r2 - Shared check conformance

**Status:** active.
**Depends on:** A1 (`phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md`) and A2r (`phases/done/A2r-shared-step-core-conformance.md`), which confirmed plan-a's A1 branch baseline and A2 scope against `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md`.
**Scope:** no-code conformance phase. Confirm that plan-a's branch files at A1 head `6767717` and plan-a's side of the A2 `check.mjs` assignment match `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md` sections 4 and 5 and `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-e-coding-done.md` sections 1 to 3, and confirm that the release merge-resolution pass owns the combined `check.mjs`. Write no branch file, test, doc or commit. Write no resolution phase for plan-e, which is coding-done with no held phase and keeps its status table and E4 detail untouched.
**Gate level:** minimal - no branch file or runtime behavior changes; confirming verified branch files and the A2 check assignment against the shared designs cannot affect runtime behavior.
**Simplicity statement:** this phase adds no code, no test, no doc and no check script. It reports a mismatch to the orchestrator instead of editing the branch or the shared design. It adds no new mechanism and deletes no legacy or defensive code.

**Current state (verified):**
- The plan-a worktree is on branch `plan-a` at `6767717` with a clean working tree. `js/softbody.js`, `js/rope.js`, `js/clock.js`, `js/spatial-hash.js` and `js/narrowphase.js` are absent.
- `js/world.js` - imports `{ makeClothPatch, solveClothConstraints }` from `./cloth.js` and `{ makeFallingCircle, stepFallingBodies, wakeBody }` from `./bodies.js`. `createWorld` settings are `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {} }` with no `windX` or `windY`. `createOpeningState` calls two `makeClothPatch` patches and three `makeFallingCircle` bodies and reads no `world.rng` value. `integrateParticles` skips pinned particles, reads per-kind `gravityY` and `damping` overrides with `??` fallbacks and has no wind. `stepWorld` keeps `stepFallingBodies(world, dt)` between `pullGrab` and `solveClothConstraints`. `stepRigidBodies` does not appear.
- `js/vec2.js` exports `add`, `sub`, `scale`, `dot`, `length` and `distance`. `js/bodies.js` exports `MATERIALS`, `makeFallingCircle`, `bodyOutline`, `wakeBody` and `stepFallingBodies`, with no `stepRigidBodies`.
- `check.mjs` - imports `createRng` from `./js/rng.js`, `createWorld, stepWorld, SEED` from `./js/world.js`, `distance` from `./js/vec2.js`, the unused side-effect `import "./js/cloth.js";`, `bodyOutline` from `./js/bodies.js` and `recordEvent, applyEvent` from `./js/events.js`. It carries the A1 assertions, checks a cloth gravity override with `settings.kinds.cloth = { gravityY: 0 }` without zeroing wind, and does not import `makeRope`, `readFileSync`, `js/clock.js`, plan-b modules or scenarios modules. The A1 opening world holds 3 bodies, 100 particles and 171 constraints.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md` section 4 and section 5 assign plan-a/A2 branch-local `check.mjs` edits with plan-distinct local names (`softParticles`, `ropeParticles`, `other`, `ropeCheck`, `windX`/`windY` variants), removal of the unused side-effect cloth import, and no combined bodies import on the branch. `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-e-coding-done.md` section 2 fixes plan-a/A2 branch-local edits with no `js/clock.js` imports and no clock or accessibility assertions, and section 1 defines the release merge target `check.mjs`.
- The plan-a status table marks A2r2 active directly after A2r, and A2 is `planned` with its `Phase file` cleared. A2 is re-detailed fresh after this conformance phase citing both shared designs.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-e-coding-done.md` - sections 1 to 3 define the combined `check.mjs` target, plan-a/A2 branch-local check assignment and release merge-resolution ownership.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md` - sections 4 and 5 define the plan-distinct assertion names, the plan-a/A2 branch assignment and the release merge ownership.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/full-plan.md` - status table, binding design rules, starting state and scoped phases.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/scope.md` - branch `plan-a`, commit and shared-file fence.
- `phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md` - frozen cloth, override and constraint-tolerance contracts and the unused cloth import carry-over.
- `phases/done/A2r-shared-step-core-conformance.md` - confirmed branch baseline and release merge-resolution ownership for the step core.
- `check.mjs` - current imports, A1 assertion blocks and local names.
- `js/world.js` - `createWorld`, `createOpeningState`, `integrateParticles`, `stepWorld`.
- `js/vec2.js`, `js/bodies.js`, `js/cloth.js`, `js/rng.js` - existing helpers, body step and makers.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` - fast phase gate commands and conditional gate table.

**Build plan:**
1. Confirm the plan-a branch baseline. In the plan-a worktree run `git rev-parse --short HEAD` and confirm `6767717`, and run `git status --porcelain` and confirm an empty result. Confirm `js/softbody.js`, `js/rope.js`, `js/clock.js`, `js/spatial-hash.js` and `js/narrowphase.js` are absent and that `js/world.js`, `js/vec2.js`, `js/bodies.js` and `check.mjs` match the Current state bullets. On any mismatch, stop and report the mismatch to the orchestrator without changing the branch.
2. Confirm plan-a's side of the A2 `check.mjs` assignment from shared design `plan-a-A2+plan-b-B2.md` sections 4 and 5 and `plan-a-A2+plan-e-coding-done.md` section 2:
   - A2 on branch `plan-a` removes `import "./js/cloth.js";` and adds `import { makeRope } from "./js/rope.js";` while keeping `import { bodyOutline } from "./js/bodies.js";` rather than the combined bodies import.
   - A2 adds opening-structure, seeded-placement, rope-end and wind-direction assertions using the plan-distinct local names `softParticles`, `ropeParticles`, `other`, `ropeCheck` and the `windX`/`windY` variants, and zeroes `settings.windX` and `settings.windY` in the existing A1 override check.
   - Plan-a's `check.mjs` imports no `js/clock.js`, `node:fs`, `readFileSync`, `MAX_CATCHUP_TICKS`, `advanceClock`, `recordStepMs`, plan-b module or scenarios module. Plan-a's `check.mjs` adds no clock, accessibility or accessible-name assertion, and no plan-e or plan-b local names.
   - The branch-local check asserts the plan-a opening totals of 3 bodies, 120 particles and 190 constraints at A2 completion, matching the merged opening totals.
   If the branch files or the recorded A2 assignment disagree with any of these points, stop and report the mismatch to the orchestrator without editing files.
3. Confirm the release merge-resolution ownership from `plan-a-A2+plan-e-coding-done.md` sections 1 and 2 and `plan-a-A2+plan-b-B2.md` section 4:
   - The release merge-resolution pass combines `check.mjs` imports into `readFileSync` from `node:fs`, `createRng` from `./js/rng.js`, `{ createWorld, stepWorld, SEED, FIXED_DT }` from `./js/world.js`, `distance` from `./js/vec2.js`, `{ MAX_CATCHUP_TICKS, advanceClock, recordStepMs }` from `./js/clock.js`, `makeRope` from `./js/rope.js`, `{ bodyOutline, makeFallingCircle, makePolygonBody }` from `./js/bodies.js`, the events exports and the scenarios exports, and drops the unused side-effect `import "./js/cloth.js";`.
   - The merged script keeps plan-e's landed E1/E2 blocks fixed, keeps plan-a's A1/A2 blocks, keeps plan-b's B2 and plan-d's D1/D2 blocks additive, preserves the merged opening totals of 3 bodies, 120 particles and 190 constraints for plan-a's opening, seeded-placement and constraint-tolerance assertions, and passes the accessible-name check over `index.html` including plan-d D2's controls.
   - Neither branch imports the other plan's missing modules, and plan-e's E4 detail and status table stay unaffected.
4. Make no edit to any branch file, test, doc, config or commit. Report the conformance result and any mismatch to the orchestrator. On passing confirmation, proceed to the completion checklist compression.

**Callers / wiring to update:**
- None. This phase changes no branch file and updates no caller, import, wiring point or configuration key.

**Config / schema / migrations:**
- None. No configuration key, schema or migration is added or changed.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- No branch file in `plan-a` is created, changed or deleted by this phase.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Make no branch file edit, no test edit, no doc edit and no commit in the plan-a worktree. Keep branch `plan-a` at `6767717` with a clean status.
- Do not add `js/clock.js` imports, `node:fs` or `readFileSync`, clock assertions or accessibility assertions to plan-a files. Those belong to plan-e's branch blocks and the release merge.
- Do not create `js/softbody.js`, `js/rope.js`, `js/spatial-hash.js`, `js/narrowphase.js` or `js/clock.js` in this phase, and do not import or copy plan-b, plan-d or plan-e code.
- Do not resolve the combined `check.mjs`, do not merge assertion blocks into one script and do not drop the unused cloth side-effect import on plan-a. The release merge-resolution pass owns those changes.
- Do not create a plan-e resolution phase, edit plan-e plan files or alter plan-e's status table or E4 detail.
- Report any conformance mismatch to the orchestrator rather than patching files or widening this phase. Prose follows the repository documentation style and states current facts without history or plan references in permanent repository files.
- Plan documents live outside the project repository. Never stage or commit `AGENT-INSTRUCTIONS/` from the worktree.

**Tests:**
- New/changed/deleted: none. Zero test functions added and zero deleted. No check assertion changes in this phase.
- Fast gate: on the unchanged branch run `node check.mjs` and confirm it prints `ok`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, and `git diff --check`, plus confirm clean `git status --porcelain` and HEAD `6767717`.
- Conditional gates: none. No page, `js/` module, stylesheet, server or agent generation changes.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- In the plan-a worktree, run `git rev-parse --short HEAD` and confirm `6767717`, run `git status --porcelain` and confirm it prints nothing, and confirm the modules named absent in Current state remain absent.
- Read `check.mjs`, `js/world.js`, `js/vec2.js`, `js/bodies.js` and both shared designs and confirm the Current state bullets and the plan-a side and release merge ownership in Build plan steps 2 and 3.
- Run `node check.mjs` and confirm it prints `ok`. No browser step is required because no page, module, stylesheet or server changes.

**Completion checklist (gate):**
- [ ] Gate level `minimal` requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] Plan-a branch HEAD is `6767717`, the working tree is clean and no branch file was created, changed or deleted.
- [ ] Plan-a's A2 `check.mjs` assignment matches shared design `plan-a-A2+plan-b-B2.md` sections 4 and 5 and `plan-a-A2+plan-e-coding-done.md` sections 1 to 3, with no `js/clock.js`, clock or accessibility assertions, no plan-b or plan-e imports and no combined bodies import on the branch.
- [ ] Release merge-resolution ownership of the combined `check.mjs`, dropped cloth side-effect import and merged opening totals is confirmed and recorded in the frozen contract.
- [ ] Plan-e files, status table and E4 detail are untouched and no plan-e resolution phase exists.
- [ ] No test or doc edit is part of this phase; receipt reports 0 test functions added and 0 deleted.
- [ ] Fast phase gate passes on the unchanged branch; no conditional or slow gate applies.
- [ ] No safety commit is made because no branch file changed; this phase document and the plan-a status table are updated outside the project repository.
- [ ] Revision-bound verification receipt exists naming unchanged base and tested head `6767717` with the fast gate commands run.
- [ ] On passing evidence: compress this file into `phases/done/A2r2-shared-check-conformance.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote A2 and detail it fresh citing both shared designs, unless the next row is the user-test phase.

**Exit:** plan-a's branch baseline and its A2 `check.mjs` assignment are confirmed against its side of both shared designs with no branch file change, release merge-resolution ownership of the combined `check.mjs` is recorded, and the A2 row is ready for fresh detail citing both shared designs.
