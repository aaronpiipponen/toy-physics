## Phase A2r - Shared step-core conformance

**Status:** active.
**Depends on:** A1 (`phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md`).
**Scope:** no-code conformance check before A2. Confirm that plan-a's current branch files match plan-a's side of the shared design in `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md` (sections 1, 2, 4, 5 and 6), and record that the release merge-resolution pass owns the `js/world.js` call-site combination and the `check.mjs` assertion-block merge. This phase edits no branch file, adds no test, adds no doc and creates no commit. A2 is re-detailed fresh after this phase cites the shared design.
**Gate level:** minimal - the phase changes no branch file and no runtime behavior. Its evidence is a conformance read against the shared design, a clean worktree and `git diff --check`. No code, config, schema, UI or test changes occur, so no higher gate applies.
**Simplicity statement:** this phase writes no code and performs a read-only confirmation against the shared design. It does not implement A2's soft-body and rope makers or wind changes, plan-b's modules, the `stepRigidBodies` call-site combination in `js/world.js` or the `check.mjs` assertion-block merge. Those belong to re-detailed A2 and the release merge-resolution pass. A mismatch against the shared design is reported to the orchestrator rather than patched. No legacy or defensive code is deleted by this phase.

**Current state (verified):**
- `js/world.js` - imports `makeClothPatch` and `solveClothConstraints` from `./cloth.js` and `makeFallingCircle`, `stepFallingBodies` and `wakeBody` from `./bodies.js`. `settings` is `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {} }` with no `windX` or `windY`. `createOpeningState(world)` calls `makeClothPatch` twice and `makeFallingCircle` three times and reads no `world.rng` value. `integrateParticles(world, dt)` skips pinned particles, applies the per-kind `gravityY` and `damping` overrides with `??` fallback to the world values and adds gravity, with no wind. `stepWorld(world)` runs the substeps in the order `integrateParticles`, `pullGrab`, `stepFallingBodies`, `solveClothConstraints`, `collideParticles`, `collideBodies`, then increments `tick`. `collideBodies(world)` clamps circle bodies by `body.radius`. `stepRigidBodies` does not appear.
- `js/vec2.js` - exports `add`, `sub`, `scale`, `dot`, `length` and `distance` on plain `{ x, y }` values. No cross-product helper exists.
- `js/cloth.js` - exports `makeClothPatch(world, origin, columns, rows, spacing)`, `pinParticle(world, particle)`, `unpinParticle(world, particle)` and `solveClothConstraints(world, iterations)`.
- `js/bodies.js` - plan-a's pre-B1 body module: `MATERIALS`, `makeFallingCircle`, `bodyOutline` (circle only), `wakeBody` and `stepFallingBodies`. No `stepRigidBodies`.
- `check.mjs` - one script with A1's assertions: unique repeatable ids, the seeded generator value, 600-tick determinism, the pinned particle, the 2 px constraint tolerance over all 171 cloth constraints, the cloth gravity override block after one tick, the circle outline, the grab pull and the pin/unpin events. Line 6 is the unused side-effect `import "./js/cloth.js";`.
- `js/softbody.js`, `js/rope.js`, `js/spatial-hash.js` and `js/narrowphase.js` do not exist.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md` - sections 1, 2, 4, 5 and 6 define the target `js/world.js`, the `js/vec2.js` rule, the `check.mjs` merge, plan-a's branch work and the release merge-resolution ownership confirmed here.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/full-plan.md` - the status table, the binding design rules and the scoped A2 entry.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/scope.md` - the branch, commit and shared-file fence.
- `js/world.js`, `js/vec2.js`, `js/cloth.js`, `js/bodies.js` and `check.mjs` - the current plan-a branch files checked in the conformance steps.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` - gate commands, the shared-file rule and the hard invariants.

**Build plan:**
1. Confirm the plan-a branch baseline against the shared design (read-only, no edit):
   - Design sections 5 and 6: plan-a's side adds `js/softbody.js` and `js/rope.js`, edits `js/world.js` for `settings.windX` and `settings.windY`, wind in `integrateParticles`, the seeded opening soft-body loop and rope, imports and doc comments while keeping its branch's `stepFallingBodies` call, and edits `check.mjs` for the A2 assertions, zero wind in the A1 override block and removal of the unused side-effect cloth import. `stepRigidBodies` from plan-a, the `js/world.js` call-site combination and the `check.mjs` assertion-block merge are not plan-a branch work.
   - `js/world.js` matches the current state above: `stepFallingBodies` in `stepWorld`, settings with `kinds` and no wind keys, per-kind overrides in `integrateParticles`, two cloth patches, three falling circles and no rng draw in `createOpeningState`, and circle clamping in `collideBodies`.
   - `js/vec2.js` exports the shared helpers from the starting tree and neither plan edits it (design section 2).
   - `js/softbody.js` and `js/rope.js` are absent, and plan-b's `js/spatial-hash.js` and `js/narrowphase.js` are absent.
2. Confirm plan-a's scoped A2 work against design sections 4 and 5: the scoped A2 entry in `full-plan.md` and design section 5 agree on the soft-body loop, rope and wind. Design section 4's naming rule for plan-a's assertions (`softParticles`, `ropeParticles`, `other`, `ropeCheck` and `windX`/`windY` variants) belongs in A2's fresh re-detail. A2 adds none of plan-b's modules and edits none of `js/vec2.js`, `js/bodies.js`, `js/render.js`, `js/app.js`, `js/main.js`, `index.html` or `style.css`.
3. Confirm the release merge-resolution pass ownership in design sections 1, 4 and 6:
   - `js/world.js` after the release merge has the target shape in section 1: cloth import `{ makeClothPatch, pinParticle, solveClothConstraints }`, soft-body import `{ makeSoftBodyLoop }`, rope import `{ makeRope }` and bodies import `{ makeFallingCircle, stepRigidBodies, wakeBody }`; settings `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, windX: 120, windY: 0 }`; `createOpeningState` with the two cloth patches, three falling circles, then the seeded soft-body loop with its top particle pinned through `pinParticle` and the seeded rope in the rng draw order in section 1; `integrateParticles` skipping pinned particles with per-kind `gravityY` and `damping` `??` overrides and adding `settings.windX * dt * dt` and `settings.windY * dt * dt`; `stepWorld` substeps `integrateParticles`, `pullGrab`, `stepRigidBodies`, `solveClothConstraints`, `collideParticles`, `collideBodies`, then `world.tick += 1`; `collideBodies` stays B1's circle clamp until B3.
   - `check.mjs` after the release merge is one script keeping both branches' assertion blocks, with one bodies import `{ bodyOutline, makeFallingCircle, makePolygonBody }` plus the new module imports and no unused side-effect `import "./js/cloth.js";`. The merged opening world holds 3 bodies, 120 particles and 190 constraints.
   Plan-a does not implement, import or call any of this in A2r or A2.
4. On any mismatch in steps 1 to 3, stop and report the file and mismatched item to the orchestrator. Do not edit branch files or plan files to make the tree match the design.
5. Make no file edit, create no test, doc or commit, and leave the worktree clean. The existing branch head remains the tested head.

**Callers / wiring to update:**
- None - the phase changes no file, caller, import or wiring.

**Config / schema / migrations:**
- None. The `settings.windX` and `settings.windY` keys named in design section 1 belong to A2, not this phase.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- None - no branch file is created, changed or deleted in this conformance phase.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not edit any branch file in A2r: `js/world.js`, `js/vec2.js`, `js/cloth.js`, `js/bodies.js`, `check.mjs`, `js/render.js`, `js/app.js`, `js/main.js`, `index.html`, `style.css` and `serve.py` stay as they are. Do not create `js/softbody.js`, `js/rope.js`, `js/spatial-hash.js` or `js/narrowphase.js`.
- Do not call `stepRigidBodies` in plan-a's `js/world.js`, do not import plan-b's modules or copy plan-b code, and do not merge, rebase or cherry-pick plan-b commits. Each plan reaches the shared design on its own branch.
- Do not perform the release merge-resolution work in this phase or in A2: no `stepRigidBodies` call-site combination in `js/world.js` and no combined `check.mjs` bodies import or assertion-block merge.
- `js/world.js` and `js/vec2.js` stay unchanged on plan-a in A2r. A2 changes `js/world.js` only as design section 5 states and never `js/vec2.js`.
- No build step, backend, dependency, external asset or absolute path. `js/rng.js` stays the only randomness source.
- No docs page, test, plan file or permanent comment changes. Permanent comments never name a plan, a phase or history.
- A mismatch is reported to the orchestrator, never patched here or written off.

**Tests:**
- New/changed/deleted: none. `check.mjs` is untouched; no test function is added, changed or deleted (0 added, 0 deleted; REPO-RULES §3a).
- Fast gate: the minimal gate applies. Re-read the files named in Current state against the design, and run `git status --porcelain` (empty) and `git diff --check` (no output). No test command runs because the phase changes no branch file; A1's passing evidence on the unchanged branch head is reused.
- Conditional gates: none. No `js/`, stylesheet, server, instructions or agent-generation file changes.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `git status --porcelain` and confirm empty output; run `git diff --check` and confirm no output.
- Read `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md` sections 1, 2, 4, 5 and 6 and confirm every item in Build plan steps 1 to 3 matches the current plan-a branch files and `full-plan.md`; record any mismatch instead of editing.
- Confirm HEAD is unchanged from before the phase and no file was created, changed or deleted. The phase passes with no commit because no branch file changed.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied (minimal: conformance reads complete; worktree clean and `git diff --check` clean; no tests required because no file changes).
- [ ] Plan-a branch files match plan-a's side of the shared design: `js/world.js` keeps `stepFallingBodies` with `kinds` and no wind keys, `js/vec2.js` is the shared helper module, B1's `stepRigidBodies` is absent and plan-b's modules are absent.
- [ ] Scoped A2 work matches plan-a's side of design section 5: `js/softbody.js`, `js/rope.js`, `js/world.js` wind and seeded opening with the `stepFallingBodies` call kept, and `check.mjs` A2 assertions with plan-distinct names, zero wind in the override block and removal of the unused side-effect cloth import.
- [ ] Confirmation records that the release merge-resolution pass owns the `js/world.js` target shape in design section 1 and the `check.mjs` assertion-block merge in design section 4.
- [ ] No branch file, test, doc or plan file changed; no commit was created; existing A1 evidence on the unchanged head applies.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports 0 test functions added and 0 deleted.
- [ ] No conditional gate is required because no `js/`, stylesheet, server, instructions or agent-generation file changes; no slow gate exists.
- [ ] No `docs/` page is stale or wrong; none changes in this phase.
- [ ] Revision-bound verification receipt names the unchanged branch head as both base and tested head.
- [ ] On passing evidence: compress this file into `phases/done/A2r-shared-step-core-conformance.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote A2 and detail it fresh citing the shared design.

**Exit:** plan-a's branch and A2 scope are confirmed against plan-a's side of the shared design with no branch file change. A2 is ready for fresh re-detailing citing the shared design, and the release merge-resolution pass owns the `js/world.js` call-site combination and the `check.mjs` assertion-block merge.
