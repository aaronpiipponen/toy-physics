## Phase B1r3 - Snapshot body angle

**Status:** active.
**Depends on:** `phases/done/B1r-rigid-body-step.md` and `phases/done/B1r2-rigid-circle-id.md` (frozen rigid maker, one body step and floor contact) and the held phase B1 (`phases/B1-rigid-bodies-in-the-step-core.md`). Resolution for pair `plan-b-coding-done+plan-d-D3`, shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-d-D3.md`.
**Scope:** extend `snapshot(world)` in `check.mjs` only, so each body entry also carries `angle` and `angularVelocity` beside `position`. This one shape is the merged snapshot plan-d D3 replay adopts at the release merge. No production file changes, no serializer, and no saved-shape change on this branch.
**Gate level:** minimal - `check.mjs` is a Node only deterministic check script and no `js/` module, page, stylesheet or server file changes, so runtime behavior is unaffected. The changed check script must pass.
**Simplicity statement:** one snapshot mapping changes and the existing equality loops cover angle without a new assertion block, helper or test function. This phase does not handle the version 2 serializer extension, the `createWorld` literal union or the merged `stepWorld`. The shared design assigns those to the release merge resolution pass. It does not add `recordedEvents`, `grab`, `nextId` handling or any plan-d field to this branch.

**Current state (verified):**
- `check.mjs:7-12` - `snapshot(world)` returns particle positions from `{ ...particle.position }` and body positions from `{ ...body.position }` only. Angle is outside every snapshot comparison.
- `check.mjs:18-36` - two opening worlds step 600 ticks through `stepWorld`, and the per-particle and per-body loops at `check.mjs:27-36` compare snapshot entries with `JSON.stringify`. A body field added to the mapping enters that equality with no loop change.
- `check.mjs:42-61` - the script already asserts the first body carries `angle` and `angularVelocity` and the opening bodies carry the id sequence from `world.nextId`. This phase changes only what the snapshot copies.
- `js/bodies.js` - `makeFallingCircle(world, position, radius, density = 1, material = "default")` builds each rigid circle with `angle` and `angularVelocity`, and `stepRigidBodies(world, dt)` advances angle by `angularVelocity * dt`, as frozen in B1r and proven in the held B1 phase file.
- This branch has no `serializeWorld` or `deserializeWorld`. Plan-b touches no saved shape, per the shared design.
- `js/world.js:17-31` - `createWorld(seed, width, height)` carries `nextId: 1` at `js/world.js:27` and the opening scene. This phase adds no `recordedEvents` or `grab` field to that literal.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-d-D3.md` sections "check.mjs snapshot(world)" and "Resolution phases" - the merged snapshot shape and the B1r3 scope.
- `check.mjs` - `snapshot(world)` at lines 7 to 12 and its only callers at lines 22 and 23, plus the equality loops at lines 27 to 36.
- `phases/B1-rigid-bodies-in-the-step-core.md` build step 4 - the held B1 phase already specifies this same snapshot extension. After B1r3 lands, held B1 proceeds proof-only as already re-detailed, with its snapshot step already satisfied by this shape.
- `phases/done/B1r-rigid-body-step.md` and `phases/done/B1r2-rigid-circle-id.md` - the frozen maker and step this check script reads.

**Build plan:**
1. `check.mjs`, `snapshot(world)` at lines 7 to 12 - change the body mapping only, from `world.bodies.map((body) => ({ ...body.position }))` to `world.bodies.map((body) => ({ ...body.position, angle: body.angle, angularVelocity: body.angularVelocity }))`. Particle mapping, field order for particles and the function signature stay unchanged.
2. `check.mjs`, equality loops at lines 27 to 36 - change nothing. The body loop comparing `JSON.stringify(a.bodies[index])` with `JSON.stringify(b.bodies[index])` now covers position, `angle` and `angularVelocity` for the 600 tick determinism check at lines 18 to 23.
3. Production code - change nothing in `js/bodies.js`, `js/world.js` or any other `js/` file. If `node check.mjs` fails, stop and report the failing line and value in the receipt. Do not repair production code inside this phase, because the frozen maker and step in B1r already carry both fields.
4. Docs - no `docs/` page changes. The snapshot is check tooling internals, `docs/requirements.md` already states deterministic replay by tick, and `docs/bodies.md` belongs to B3. No permanent file names a plan or a phase.

**Callers / wiring to update:**
- `check.mjs:22-23` - the only `snapshot` callers (`snapshot(first)` and `snapshot(second)`). Both receive the extended body entries with no call change.
- No other file defines or calls `snapshot`. `js/main.js`, `js/app.js` and `js/render.js` keep their current calls and reads.

**Config / schema / migrations:**
- None. No settings key, configuration key, migration or schema changes.
- Retained records: none. The snapshot entries are transient values inside one check run, owned by `check.mjs`, and no field is stored, exported or hashed.

**Touched files:**
<!-- touched-files:start -->
- `check.mjs` - changed: body entries in `snapshot(world)` also carry `angle` and `angularVelocity`, zero new test functions
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not add a second snapshot function, a second equality loop or a per-field comparison matrix. Extend the one mapping at `check.mjs:10` and reuse the loops at `check.mjs:27-36`.
- Do not change any production file, the rigid maker, `stepRigidBodies`, `createWorld` or the step order. This phase is the snapshot extension only.
- Do not add a serializer, a scenario version, `recordedEvents`, `grab` or any plan-d field on this branch. The version 2 serializer extension and the `createWorld` literal union are release merge work in the shared design.
- Do not wrap the new fields in fallback values. Copy `body.angle` and `body.angularVelocity` exactly as the merged shape states.
- No build step, backend, dependency, external asset or absolute path. All randomness stays in `js/rng.js` through the seeded worlds this script builds.

**Tests:**
- New/changed/deleted: `check.mjs` only, adapted in place as in build steps 1 and 2. Zero new test functions (the script has none and this phase uses 0 of the 3 allowed). No existing check is deleted or weakened.
- Fast gate: `node check.mjs`, `python3 -m py_compile serve.py`, `git diff --check`. The `node --check` per `js/` file runs from the full fast gate in `AGENT-INSTRUCTIONS/LOCAL/gates.md` are not needed because no `js/` file changes, and the receipt states that.
- Conditional gates: none. Browser load covers a changed page, `js/` module, stylesheet or server, and none of those changes here. Agent generation: not run, no agent files change.
- Slow gate (over two minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`, with the 600 tick equality loops covering body angle and angular velocity through the extended snapshot.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` section 3a are satisfied.
- [ ] `snapshot(world)` in `check.mjs` carries `angle` and `angularVelocity` on each body entry beside `position`, with the particle mapping and equality loops unchanged.
- [ ] No production file, serializer, saved shape, settings key, `createWorld` field or step order changed on this branch.
- [ ] `node check.mjs` prints `ok`. Conditional gates: none, with the reason stated in the receipt.
- [ ] Test budget respected (REPO-RULES section 3a), zero new test functions. The receipt reports functions added and deleted. Any line counts are observations, not gates.
- [ ] Fast phase gate passes for the checks this phase runs, with the skipped `node --check` runs named and reasoned.
- [ ] No `docs/` page changes in this phase, and no permanent file refers to a plan.
- [ ] Safety commit on branch `plan-b`, and a revision-bound verification receipt exists.
- [ ] On passing evidence: compress this file into `phases/done/B1r3-snapshot-body-angle.md` (frozen contract only) and flip the `full-plan.md` status row to `done`. Held B1 returns to `planned` handling through its own re-detail after this resolution, per the shared design.

**Exit:** the headless snapshot in `check.mjs` carries body position, `angle` and `angularVelocity`, so the existing 600 tick replay equality covers angle on this branch and matches the merged snapshot shape plan-d D3 adopts.
