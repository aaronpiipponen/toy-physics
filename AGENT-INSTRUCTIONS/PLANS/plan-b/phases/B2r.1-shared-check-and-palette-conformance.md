## Phase B2r.1 - Shared check and palette conformance

**Status:** active.
**Depends on:** B1 (`phases/done/B1-rigid-bodies-in-the-step-core.md`) and B2r (`phases/done/B2r-shared-step-core-conformance.md`).
**Scope:** no-code conformance phase. Confirm that plan-b's branch files at B1 head `1d14570` and plan-b's side of the B2 assignment match `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-B2+plan-c-coding-done.md` sections 1 to 5 and `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md` sections 1 to 6, and confirm that the release merge-resolution pass owns the combined `check.mjs`, plan-b B3's palette entries checked against plan-c's colors, plan-b B3's generalized `collideBodies` and its combination with plan-c's `resizeWorld`. Write no branch file, test, doc or commit. Do not write plan-c's resolution phase or edit plan-c plan files or status table; plan-c writes its own `C3r` phase.
**Gate level:** minimal - no branch file or runtime behavior changes; confirming verified branch files and the B2 assignment against the shared designs cannot affect runtime behavior.
**Simplicity statement:** this phase adds no code, no test, no doc and no check script. It reports a mismatch to the orchestrator instead of editing the branch or the shared designs. It adds no new mechanism and deletes no legacy or defensive code.

**Current state (verified):**
- The plan-b worktree is on branch `plan-b` at `1d14570` with a clean working tree. `js/spatial-hash.js`, `js/narrowphase.js`, `js/trails.js`, `js/softbody.js` and `js/rope.js` are absent, and `docs/` holds no `bodies.md` yet.
- `js/bodies.js` - `MATERIALS = { default: { color: "#ececf2" } }`. `makeFallingCircle(world, position, radius, density = 1, material = "default")` throws on an unknown material and appends a rigid circle with `{ id, kind: "circle", position, velocity, angle: 0, angularVelocity: 0, radius, density, material, mass, inertia, sleeping: false }`, mass `density * π * radius²` and inertia `0.5 * mass * radius²`. `bodyOutline(body)` returns `{ kind: "circle", center, radius }` and throws on any other kind. `wakeBody(body)` sets `sleeping = false`. Private `resolveFloorContact(world, body)` clamps the center one radius above `world.height` with `FLOOR_FRICTION = 0.4`, `FLOOR_RESTITUTION = 0.2` and `REST_SPEED = 1`. `stepRigidBodies(world, dt)` integrates every body under `world.settings.gravityY` and `world.settings.damping` and calls `resolveFloorContact`. No `makePolygonBody`, no polygon outline branch, no `world.contacts`, no hash or narrowphase import, no B3 solver, material entries or sleeping logic exists.
- `js/world.js` - imports `{ makeClothPatch, solveClothConstraints }` from `./cloth.js` and `{ makeFallingCircle, stepRigidBodies, wakeBody }` from `./bodies.js`. `createWorld` settings are `{ gravityY: 900, damping: 0.99, constraintIterations: 3 }` with no `kinds`, `windX` or `windY`. `createOpeningState` builds one 10x6 cloth patch and three circles. `stepWorld` runs two substeps of `integrateParticles`, `pullGrab`, `stepRigidBodies`, `solveClothConstraints`, `collideParticles` and `collideBodies`, then increments `tick`. `collideBodies` is circle-only and clamps with `body.radius`. No `resizeWorld` exists.
- `js/vec2.js` - exports `add`, `sub`, `scale`, `dot`, `length` and `distance`; no cross-product helper. The file is not edited by this plan.
- `js/render.js` - the starting renderer; B2 does not edit it and no drawing-color contract is added by plan-b B2. The released drawing palette is plan-c's `js/render.js` contract in shared design section 2: `BACKGROUND_COLOR = "#232434"`, `KIND_COLORS = { constraint: "#f4d35e", pinnedParticle: "#ff5c8a", freeParticle: "#5cc8ff" }`, `GRABBED_MARK_COLOR = "#a98ae0"`, plus plan-c C3's `TRAIL_COLOR = "#7ee787"` and `COLLISION_SHAPE_COLOR = "#ff9f43"`. Plan-b B3 later adds its `MATERIALS` entries in `js/bodies.js` with colors distinct from all of these; the starting `default` color is `#ececf2`.
- `check.mjs` - one script importing `createRng` from `./js/rng.js`, `{ createWorld, stepWorld, SEED }` from `./js/world.js`, the side-effect `import "./js/cloth.js";`, `{ bodyOutline, makeFallingCircle }` from `./js/bodies.js` and `{ recordEvent, applyEvent }` from `./js/events.js`. Its assertions cover unique repeatable ids, the seeded generator value, 600-tick determinism, the circle outline, circle mass and inertia, a dropped circle settling one radius above the floor, the grab pull and the pin/unpin events. It imports no `makePolygonBody`, `candidatePairs`, `contactBetween`, plan-a or plan-c module, camera, interaction or trail export.
- Plan-b's held B2 phase `phases/B2-spatial-hash-and-sat-contacts.md` assigns: edit `js/bodies.js`, create `js/spatial-hash.js` with `candidatePairs` and `js/narrowphase.js` with `contactBetween`, and edit `check.mjs` with B2 assertions only. It leaves `js/world.js`, `js/vec2.js` and `js/render.js` untouched, adds no palette entry, keeps the side-effect cloth import, and requires assertion-local names, fresh worlds or derived counts, no opening particle or constraint totals and an independent `createRng(SEED)` spread for `candidatePairs`.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-B2+plan-c-coding-done.md` sections 1 to 5 assign plan-b's side of the code and check work and the release merge-resolution ownership. `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md` sections 1, 2, 4, 5 and 6 remain in force for the step core, `js/vec2.js`, new modules and the `check.mjs` merge.
- The plan-b status table marks B2r.1 active directly before B2, and B2 is `planned` with its `Phase file` cleared. B2 is re-detailed fresh after this conformance phase citing both shared designs.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-B2+plan-c-coding-done.md` - sections 1 to 5 define the `check.mjs` merge, drawing palette and `MATERIALS` rules, `resizeWorld` and `collideBodies` ownership, branch assignments and resolution phases.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md` - sections 1 to 6 define the shared step-core target shape, the untouched `js/vec2.js`, new modules, `check.mjs` merge rules, branch assignments and resolution phases.
- `AGENT-INSTRUCTIONS/PLANS/plan-b/full-plan.md` - status table, binding design rules, starting state and scoped phases.
- `AGENT-INSTRUCTIONS/PLANS/plan-b/scope.md` - branch `plan-b`, commit and shared-file fence.
- `AGENT-INSTRUCTIONS/PLANS/plan-b/phases/B2-spatial-hash-and-sat-contacts.md` - the held B2 phase contract being confirmed.
- `phases/done/B1-rigid-bodies-in-the-step-core.md` and `phases/done/B2r-shared-step-core-conformance.md` - frozen rigid-circle contract and shared step-core settlement.
- `js/bodies.js`, `js/world.js`, `js/vec2.js`, `js/render.js` - current branch state.
- `check.mjs` - current imports, assertion blocks and local names.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` - fast phase gate commands and conditional gate table.

**Build plan:**
1. Confirm the plan-b branch baseline. In the plan-b worktree run `git rev-parse --short HEAD` and confirm `1d14570`, and run `git status --porcelain` and confirm an empty result. Confirm `js/spatial-hash.js`, `js/narrowphase.js`, `js/trails.js`, `js/softbody.js` and `js/rope.js` are absent and that `js/bodies.js`, `js/world.js`, `js/vec2.js`, `js/render.js` and `check.mjs` match the Current state bullets. On any mismatch, stop and report the mismatch to the orchestrator without changing the branch.
2. Confirm plan-b's side of the shared designs from `plan-b-B2+plan-c-coding-done.md` sections 1, 2, 4 and 5, `plan-a-A2+plan-b-B2.md` sections 2 to 6 and the held B2 phase contract:
   - B2 edits `js/bodies.js`, creates `js/spatial-hash.js` (`candidatePairs`) and `js/narrowphase.js` (`contactBetween`), and edits `check.mjs` with B2 assertions only. It does not edit `js/world.js`, `js/vec2.js`, `js/render.js` or the palette, does not create `js/trails.js`, `js/softbody.js` or `js/rope.js`, and does not add plan-a's or plan-c's modules or assertions.
   - `js/bodies.js` gains only `makePolygonBody`, the polygon `bodyOutline` branch, outline-based floor contact, `HASH_CELL_SIZE = 64` and the rebuilt `world.contacts` array from `candidatePairs` and `contactBetween`. It adds no impulse solver, contact resolution, material-pair friction or restitution, sleeping change, polygon side-wall clamp or B3 `MATERIALS` entry. `MATERIALS` stays `{ default: { color: "#ececf2" } }`.
   - `check.mjs` keeps plan-b's side-effect `import "./js/cloth.js";` and existing assertions until the release merge, adds imports of `makePolygonBody`, `candidatePairs` and `contactBetween`, and uses assertion-local names of plan-b's own that are not shared with plan-c's C3 block (`trails` and trail check variables) or plan-a's names (`softParticles`, `ropeParticles`, `other`, `ropeCheck`, `windX`, `windY`). Its assertions build fresh worlds or derive counts from the bodies they add, assume no opening particle, constraint or body totals from either branch, and build the `candidatePairs` spread with its own `createRng(SEED)` independent of opening-state rng draws. No timing assertion is added.
   - `js/world.js` stays at B1's shape with `stepRigidBodies` in the substep slot, circle-only `collideBodies` using `body.radius`, one cloth patch and three circles in the opening, and no `resizeWorld`, `kinds`, `windX` or `windY`. `js/vec2.js` keeps its existing helpers.
   If the held B2 contract or the branch files disagree with any of these points, stop and report the mismatch to the orchestrator without editing files.
3. Confirm the release merge-resolution ownership from `plan-b-B2+plan-c-coding-done.md` sections 1 to 4 and `plan-a-A2+plan-b-B2.md` sections 1, 2, 4 and 5:
   - `check.mjs` merge: the release merge-resolution pass keeps every assertion block from plan-b B2 and B3 (polygon bodies, spatial hash, SAT contacts, impulse solving, stacks and sleeping) and from plan-c C3 (trails and the extended drawing-color check) with unique top-level local names, and builds one merged import list as the de-duplicated union of live imports: one bodies import `{ bodyOutline, makeFallingCircle, makePolygonBody }`, one import from each of `js/world.js`, `js/events.js`, `js/rng.js`, `js/interaction.js`, `js/camera.js`, `js/render.js`, `js/trails.js`, `js/spatial-hash.js` and `js/narrowphase.js`, and no side-effect `import "./js/cloth.js";`. Neither branch edits the other's assertions, merges the script or drops the other's assertions before the release merge. Plan-b branches keep their own assertions and side-effect cloth import as their phases state.
   - Palette and `MATERIALS`: plan-c owns the drawing-color contract in `js/render.js` with the released palette listed in Current state. Plan-b B2 adds no materials. Plan-b B3 adds its `MATERIALS` entries in `js/bodies.js`, each a six-digit hex value distinct from the background, every `KIND_COLORS` value, `GRABBED_MARK_COLOR`, `TRAIL_COLOR`, `COLLISION_SHAPE_COLOR` and every other material color, with the starting `default` color `#ececf2`. Plan-c's merged `check.mjs` remains authoritative for the whole `MATERIALS` table and checks every material against all listed plan-c colors dynamically, so a new plan-b B3 material needs no new plan-c renderer check. Plan-b's own branch check verifies its branch materials against the background and each other.
   - `js/world.js`: plan-c C2 owns `resizeWorld(world, width, height)`, which sets `world.width` and `world.height` in CSS pixels without scaling positions and then clamps particles and bodies through `collideParticles` and `collideBodies`. Plan-b B2 does not edit `js/world.js`. Plan-b B3 owns generalizing `collideBodies(world)` so it clamps both circle and polygon bodies inside `world.width` and `world.height` through `bodyOutline`, keeping the same no-argument helper shape, using `world.width` and `world.height` directly, not depending on `body.radius` for polygons and adding no second resize path. The release merge combines plan-c's `resizeWorld` with plan-b B3's generalized `collideBodies`, so `resizeWorld` then works for polygon bodies without a branch-local copy. Neither branch edits the other's side before the release merge. The step order and all other plan-a+plan-b shared step-core rules stay as settled in `plan-a-A2+plan-b-B2.md`; this pair changes none of them.
   - The release merge-resolution pass resolves `check.mjs` to section 1 and `js/world.js` to section 3 with the step-core target shape from `plan-a-A2+plan-b-B2.md`. Plan-b B2 implements neither, and B3 implements only its own side in its later phase.
4. Make no edit to any branch file, test, doc, config or commit. Report the conformance result and any mismatch to the orchestrator. On passing confirmation, proceed to the completion checklist compression.

**Callers / wiring to update:**
- None. This phase changes no branch file and updates no caller, import, wiring point or configuration key.

**Config / schema / migrations:**
- None. No configuration key, schema or migration is added or changed.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- No branch file in `plan-b` is created, changed or deleted by this phase.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Make no branch file edit, no test edit, no doc edit and no commit in the plan-b worktree. Keep branch `plan-b` at `1d14570` with a clean status.
- Do not create `js/spatial-hash.js`, `js/narrowphase.js`, `js/trails.js`, `js/softbody.js` or `js/rope.js` in this phase, and do not edit `js/bodies.js`, `js/world.js`, `js/vec2.js`, `js/render.js` or `check.mjs`.
- Do not implement any part of B2 or B3 in this phase: no `makePolygonBody`, polygon outline, spatial hash, SAT narrowphase, impulse solver, material entry, sleeping change, generalized `collideBodies` or palette change.
- Do not merge plan-b, plan-a or plan-c assertion blocks into one `check.mjs`, do not add plan-c's trail or camera imports to plan-b's branch, and do not remove the side-effect `import "./js/cloth.js";` on plan-b.
- Do not create `js/resizeWorld` or edit `js/world.js` on plan-b's branch, and do not perform the release merge-resolution combination of `resizeWorld` with the generalized `collideBodies`. The release merge-resolution pass owns those changes and the `check.mjs` merge.
- Do not write plan-c's resolution phase, edit plan-c plan files or alter plan-c's status table. Do not reuse the done `B2r` row for this phase. Report any conformance mismatch to the orchestrator rather than patching files or widening this phase.
- Prose follows the repository documentation style and states current facts without history or plan references in permanent repository files. Plan documents live outside the project repository; never stage or commit `AGENT-INSTRUCTIONS/` from the worktree.

**Tests:**
- New/changed/deleted: none. Zero test functions added and zero deleted. No check assertion changes in this phase.
- Fast gate: on the unchanged branch run `node check.mjs` and confirm it prints `ok`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, and `git diff --check`, plus confirm clean `git status --porcelain` and HEAD `1d14570`.
- Conditional gates: none. No page, `js/` module, stylesheet, server or agent generation changes.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- In the plan-b worktree, run `git rev-parse --short HEAD` and confirm `1d14570`, run `git status --porcelain` and confirm it prints nothing, and confirm the files and modules named absent in Current state remain absent.
- Read `check.mjs`, `js/bodies.js`, `js/world.js`, `js/vec2.js`, `js/render.js`, the held B2 phase and both shared designs, and confirm the Current state bullets and plan-b's side and release merge ownership in Build plan steps 2 and 3.
- Run `node check.mjs` and confirm it prints `ok`. No browser step is required because no page, module, stylesheet or server changes.

**Completion checklist (gate):**
- [ ] Gate level `minimal` requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] Plan-b branch HEAD is `1d14570`, the working tree is clean and no branch file was created, changed or deleted.
- [ ] Plan-b's B2 contract matches shared design `plan-b-B2+plan-c-coding-done.md` sections 1 to 5 and `plan-a-A2+plan-b-B2.md` sections 2 to 6: `js/bodies.js` edited for polygon and contact work, `js/spatial-hash.js` and `js/narrowphase.js` created, `check.mjs` edited with B2 assertions only using assertion-local names, `js/world.js`, `js/vec2.js` and `js/render.js` untouched, no palette or B3 material entry, side-effect cloth import kept, fresh worlds or derived counts, no opening totals and an independent `createRng(SEED)` spread.
- [ ] Release merge-resolution ownership of the `check.mjs` assertion-block and import merge (including the drop of the side-effect cloth import and the palette check over later plan-b B3 materials against all plan-c colors) is confirmed and recorded in the frozen contract.
- [ ] Release merge-resolution ownership of the `js/world.js` target shape combining plan-c's `resizeWorld` with plan-b B3's generalized `collideBodies` over `world.width` and `world.height` through `bodyOutline` (keeping the step-core shape from `plan-a-A2+plan-b-B2.md`) is confirmed and recorded in the frozen contract.
- [ ] Plan-b B3's later palette entries and `collideBodies` generalization remain assigned to B3, and B2 implements neither.
- [ ] No plan-c branch file, plan-c plan file, plan-c status table or plan-c resolution phase was written or edited.
- [ ] No test or doc edit is part of this phase; receipt reports 0 test functions added and 0 deleted.
- [ ] Fast phase gate passes on the unchanged branch; no conditional or slow gate applies.
- [ ] No safety commit is made because no branch file changed; this phase document and the plan-b status table are updated outside the project repository.
- [ ] Revision-bound verification receipt exists naming unchanged base and tested head `1d14570` with the fast gate commands run.
- [ ] On passing evidence: compress this file into `phases/done/B2r.1-shared-check-and-palette-conformance.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote B2 and detail it fresh citing `plan-b-B2+plan-c-coding-done.md` and `plan-a-A2+plan-b-B2.md`, unless the next row is the user-test phase.

**Exit:** plan-b's branch baseline and its B2 contract confirm plan-b's side of both shared designs with no branch file change, release merge-resolution ownership of the `check.mjs` merge, B3 palette conformance and the `resizeWorld` plus generalized `collideBodies` combination is recorded, and the B2 row is ready for fresh detail citing both shared designs.
