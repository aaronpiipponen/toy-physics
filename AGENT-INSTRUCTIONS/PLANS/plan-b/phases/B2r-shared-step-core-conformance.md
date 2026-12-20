## Phase B2r - Shared step-core conformance

**Status:** active.
**Depends on:** B1 (`phases/done/B1-rigid-bodies-in-the-step-core.md`).
**Scope:** no-code conformance check before B2. Confirm that plan-b's current branch files match plan-b's side of the shared design in `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md` (sections 1, 2, 4, 5 and 6), and record that the release merge-resolution pass owns the `js/world.js` target shape and the `check.mjs` assertion-block merge. This phase edits no branch file, adds no test, adds no doc and creates no commit. B2 is re-detailed fresh after this phase cites the shared design.
**Gate level:** minimal - the phase changes no branch file and no runtime behavior. Its evidence is a conformance read against the shared design, a clean worktree and `git diff --check`. No code, config, schema, UI or test changes occur, so no higher gate applies.
**Simplicity statement:** this phase writes no code and performs a read-only confirmation against the shared design. It does not implement B2's polygon maker, broadphase, SAT narrowphase or contact rebuild, plan-a's soft-body, rope, wind or seeded-opening work, the `js/world.js` combination or the `check.mjs` assertion-block merge. Those belong to re-detailed B2 and the release merge-resolution pass. A mismatch against the shared design is reported to the orchestrator rather than patched. No legacy or defensive code is deleted by this phase.

**Current state (verified):**
- `js/world.js` - imports `makeClothPatch` and `solveClothConstraints` from `./cloth.js` and `makeFallingCircle`, `stepRigidBodies` and `wakeBody` from `./bodies.js`. `settings` is `{ gravityY: 900, damping: 0.99, constraintIterations: 3 }` with no `kinds`, `windX` or `windY`. `createOpeningState(world)` calls `makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28)` and `makeFallingCircle` three times and reads no `world.rng` value. `integrateParticles(world, dt)` skips pinned particles and applies `world.settings.gravityY` and `world.settings.damping`. `stepWorld(world)` runs the substeps in the order `integrateParticles`, `pullGrab`, `stepRigidBodies(world, dt)`, `solveClothConstraints`, `collideParticles`, `collideBodies`, then increments `tick`. `collideBodies(world)` clamps circle bodies by `body.radius`.
- `js/vec2.js` - exports `add`, `sub`, `scale`, `dot`, `length` and `distance` on plain `{ x, y }` values. No cross-product helper exists.
- `js/bodies.js` - B1's rigid circle module: `MATERIALS = { default: { color: "#ececf2" } }`, `FLOOR_FRICTION = 0.4`, `FLOOR_RESTITUTION = 0.2`, `REST_SPEED = 1`; `makeFallingCircle(world, position, radius, density = 1, material = "default")` appends `{ id, kind: "circle", position, velocity, angle, angularVelocity, radius, density, material, mass, inertia, sleeping: false }`; `bodyOutline(body)` returns `{ kind: "circle", center, radius }` and throws for any other kind; `wakeBody(body)` sets `sleeping = false`; private `resolveFloorContact(world, body)` clamps by `body.radius` and applies floor friction and restitution; `stepRigidBodies(world, dt)` integrates under `world.settings.gravityY` and `world.settings.damping`, updating position, angle and angular velocity, then calls `resolveFloorContact`. No `makePolygonBody`, no polygon outline branch and no `world.contacts`.
- `check.mjs` - one script importing `createRng`, `createWorld`, `stepWorld`, `SEED`, the side-effect `import "./js/cloth.js";` on line 4, `{ bodyOutline, makeFallingCircle }` and `{ recordEvent, applyEvent }`. The branch-local opening holds 3 bodies and 60 cloth particles from one patch. Assertions cover unique repeatable ids, the seeded generator value, 600-tick determinism, the circle outline, circle mass and inertia, a dropped circle settling one radius above the floor, the grab pull and the pin/unpin events.
- `js/spatial-hash.js`, `js/narrowphase.js`, `js/softbody.js` and `js/rope.js` do not exist. `world.contacts` does not exist.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md` - sections 1, 2, 4, 5 and 6 define the target `js/world.js`, the `js/vec2.js` rule, the `check.mjs` merge, plan-b's branch work and the release merge-resolution ownership confirmed here.
- `AGENT-INSTRUCTIONS/PLANS/plan-b/full-plan.md` - the status table, the binding design rules and the scoped B2 entry.
- `AGENT-INSTRUCTIONS/PLANS/plan-b/scope.md` - the branch, commit and shared-file fence.
- `phases/done/B1-rigid-bodies-in-the-step-core.md` - the frozen rigid-circle contract B2 extends.
- `js/world.js`, `js/vec2.js`, `js/bodies.js` and `check.mjs` - the current plan-b branch files checked in the conformance steps.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` - gate commands, the shared-file rule and the hard invariants.

**Build plan:**
1. Confirm the plan-b branch baseline against the shared design (read-only, no edit):
   - `js/world.js` matches the current state above: keeps B1's `stepRigidBodies` call and circle-only `collideBodies` clamp, has no `kinds`, `windX` or `windY` in settings, builds one cloth patch and three falling circles with no rng draw in `createOpeningState`, applies world gravity and damping only in `integrateParticles`, and imports no soft-body or rope module.
   - `js/vec2.js` exports the shared helpers from the starting tree and neither plan edits it (design section 2).
   - `js/bodies.js` matches B1's frozen contract and has no polygon maker, no polygon outline branch and no contacts list.
   - `check.mjs` carries plan-b's B1 assertions and the unused side-effect `import "./js/cloth.js";` on line 4. The branch-local opening holds 3 bodies and 60 cloth particles.
   - `js/spatial-hash.js`, `js/narrowphase.js`, `js/softbody.js` and `js/rope.js` are absent.
2. Confirm plan-b's scoped B2 work against design sections 4 and 5: the scoped B2 entry in `full-plan.md` and design section 5 agree that B2 edits `js/bodies.js`, creates `js/spatial-hash.js` with `candidatePairs` and `js/narrowphase.js` with `contactBetween`, and edits `check.mjs` with B2 assertions only. B2 does not edit `js/world.js` or `js/vec2.js`, keeps B1's `stepRigidBodies` call, adds none of plan-a's modules, `kinds`, wind or second cloth patch, and does not implement `js/world.js` call-site changes. Plan-b's `check.mjs` assertions use distinct local names of their own, build fresh worlds or derive counts from the bodies they add, do not assert opening particle or constraint totals from either branch, and build the `candidatePairs` seeded spread with `createRng(SEED)` independent of opening-state rng draws (design section 4). The 60-particle opening is branch-local acceptance only; the shared script does not assert it.
3. Confirm the release merge-resolution pass ownership in design sections 1, 4 and 6:
   - `js/world.js` after the release merge has the target shape in section 1: cloth import `{ makeClothPatch, pinParticle, solveClothConstraints }`, soft-body import `{ makeSoftBodyLoop }`, rope import `{ makeRope }` and bodies import `{ makeFallingCircle, stepRigidBodies, wakeBody }`; settings `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, windX: 120, windY: 0 }`; `createOpeningState` with the two cloth patches, three falling circles, then the seeded soft-body loop with its top particle pinned through `pinParticle` and the seeded rope in the rng draw order in section 1; `integrateParticles` skipping pinned particles with per-kind `gravityY` and `damping` `??` overrides and adding `settings.windX * dt * dt` and `settings.windY * dt * dt`; `stepWorld` substeps `integrateParticles`, `pullGrab`, `stepRigidBodies`, `solveClothConstraints`, `collideParticles`, `collideBodies`, then `world.tick += 1`; `collideBodies` stays B1's circle clamp until B3.
   - `check.mjs` after the release merge is one script keeping both branches' assertion blocks, with one bodies import `{ bodyOutline, makeFallingCircle, makePolygonBody }` plus the new module imports and no unused side-effect `import "./js/cloth.js";`. The merged opening world holds 3 bodies, 120 particles and 190 constraints.
   Plan-b does not implement, import or call any of this in B2r or B2.
4. On any mismatch in steps 1 to 3, stop and report the file and mismatched item to the orchestrator. Do not edit branch files or plan files to make the tree match the design.
5. Make no file edit, create no test, doc or commit, and leave the worktree clean. The existing branch head remains the tested head.

**Callers / wiring to update:**
- None - the phase changes no file, caller, import or wiring.

**Config / schema / migrations:**
- None. `HASH_CELL_SIZE` and `world.contacts` named in the shared design and in B2 belong to B2, not this phase.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- None - no branch file is created, changed or deleted in this conformance phase.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not edit any branch file in B2r: `js/world.js`, `js/vec2.js`, `js/bodies.js`, `js/cloth.js`, `check.mjs`, `js/render.js`, `js/app.js`, `js/main.js`, `index.html`, `style.css` and `serve.py` stay as they are. Do not create `js/spatial-hash.js`, `js/narrowphase.js`, `js/softbody.js` or `js/rope.js`.
- Do not edit `js/world.js` or `js/vec2.js` in B2r or B2. Keep B1's `stepRigidBodies` call and circle clamp on plan-b, and add none of plan-a's modules, `kinds`, wind or second cloth patch on this branch.
- Do not merge, rebase or cherry-pick plan-a commits. Each plan reaches the shared design on its own branch.
- Do not perform the release merge-resolution work in this phase or in B2: no `js/world.js` target-shape combination and no combined `check.mjs` bodies import or assertion-block merge.
- Do not assert opening particle or constraint totals from either branch in `check.mjs`; use fresh worlds or body-derived counts, with no timing assertion.
- No build step, backend, dependency, external asset or absolute path. All randomness comes from `js/rng.js` and the core has no `Math.random`.
- No docs page, test, plan file or permanent comment changes. Permanent comments never name a plan, a phase or history.
- A mismatch is reported to the orchestrator, never patched here or written off.

**Tests:**
- New/changed/deleted: none. `check.mjs` is untouched; no test function is added, changed or deleted (0 added, 0 deleted; REPO-RULES §3a).
- Fast gate: the minimal gate applies. Re-read the files named in Current state against the design, and run `git status --porcelain` (empty) and `git diff --check` (no output). No test command runs because the phase changes no branch file; B1's passing evidence on the unchanged branch head is reused.
- Conditional gates: none. No `js/`, stylesheet, server, instructions or agent-generation file changes.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `git status --porcelain` and confirm empty output; run `git diff --check` and confirm no output.
- Read `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md` sections 1, 2, 4, 5 and 6 and confirm every item in Build plan steps 1 to 3 matches the current plan-b branch files and `full-plan.md`; record any mismatch instead of editing.
- Confirm HEAD is unchanged from before the phase and no file was created, changed or deleted. The phase passes with no commit because no branch file changed.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied (minimal: conformance reads complete; worktree clean and `git diff --check` clean; no tests required because no file changes).
- [ ] Plan-b branch files match plan-b's side of the shared design: `js/world.js` keeps B1's `stepRigidBodies` call and circle clamp with no `kinds`, wind keys or second cloth patch, `js/vec2.js` is the shared helper module, `js/bodies.js` matches B1's circle contract, and plan-a's modules and soft-body, rope and wind opening work are absent.
- [ ] Scoped B2 work matches plan-b's side of design section 5: only `js/bodies.js`, `js/spatial-hash.js`, `js/narrowphase.js` and `check.mjs` change; `js/world.js` and `js/vec2.js` stay untouched; B2 assertions use fresh worlds or body-derived counts, distinct local names and an independent `createRng(SEED)` spread, with no opening particle or constraint totals asserted.
- [ ] Confirmation records that the release merge-resolution pass owns the `js/world.js` target shape in design section 1 and the `check.mjs` assertion-block merge in design section 4.
- [ ] No branch file, test, doc or plan file changed; no commit was created; existing B1 evidence on the unchanged head applies.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports 0 test functions added and 0 deleted.
- [ ] No conditional gate is required because no `js/`, stylesheet, server, instructions or agent-generation file changes; no slow gate exists.
- [ ] No `docs/` page is stale or wrong; none changes in this phase.
- [ ] Revision-bound verification receipt names the unchanged branch head as both base and tested head.
- [ ] On passing evidence: compress this file into `phases/done/B2r-shared-step-core-conformance.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote B2 and detail it fresh citing the shared design.

**Exit:** plan-b's branch and B2 scope are confirmed against plan-b's side of the shared design with no branch file change. B2 is ready for fresh re-detailing citing the shared design, and the release merge-resolution pass owns the `js/world.js` target shape and the `check.mjs` assertion-block merge.
