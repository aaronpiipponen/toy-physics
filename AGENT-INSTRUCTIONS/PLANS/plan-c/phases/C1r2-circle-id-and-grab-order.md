## Phase C1r2 - Circle id and grab order

**Status:** active.
**Depends on:** `phases/done/C1-canvas-presentation-and-drag-interaction.md` (frozen contract, landed at `159c2c3`) and `PLANS/shared/plan-c-coding-done+plan-b-coding-done.md` (pair `plan-c-coding-done+plan-b-coding-done`).
**Scope:** Prove, with headless assertions in `check.mjs`, that the plan-c branch already carries the plan-c side of the shared design: ids assigned from `world.nextId` in `makeFallingCircle`, `nextId: 1` in the `createWorld` literal before the opening state runs, and `pullGrab(world)` first in each substep of `stepWorld`. This phase makes no production change. Rigid circle fields (`angle`, `angularVelocity`, `density`, `material`, `mass`, `inertia`) and `stepRigidBodies` are plan-b's landed work and arrive on this branch only at the release merge-resolution pass; this phase adds no placeholder version of them. Recording for the merge: `pullGrab` first in the substep supersedes the grab bracket in the earlier plan-a pair settlement (grab between particle integration and the body step), and the release merge must not restore that bracket.
**Gate level:** minimal - no production file changes; `check.mjs` gains assertions over behaviour the landed C1 code already implements, so the fast headless check is the whole proof and no browser gate is triggered (no page, `js/` module, stylesheet or server file changes).
**Simplicity statement:** The phase deliberately handles only the two plan-c-owned seams the shared design assigns to this branch (circle `id` assignment and the `pullGrab`-first substep order). It does not add rigid fields, a rigid body step, materials or a second circle maker, because the plan-b branch owns those and the release merge brings them in; an assertion failure here raises a clear error naming the value, and any production fix is confined to the root-cause line named below rather than a new mechanism.

**Current state (verified):**
- `js/bodies.js:4` - `makeFallingCircle(world, position, radius)` builds the literal with `id: world.nextId` as its first field (`js/bodies.js:5`), then runs `world.nextId += 1` (`js/bodies.js:6`) before `world.bodies.push(body)` (`js/bodies.js:7`). This matches the shared design's merged maker shape except for plan-b's rigid fields and its `density` and `material` parameters, which are merge-pass work.
- `js/world.js:16` - `createWorld(seed, width, height)` carries `grab: null`, `recordedEvents: []` and `nextId: 1` in the world literal (`js/world.js:27` to `js/world.js:29`), before `createOpeningState(world)` runs at `js/world.js:31`. The three opening `makeFallingCircle` calls (`js/world.js:38` to `js/world.js:40`) take three arguments and keep working under the merged five-argument signature.
- `js/world.js:108` - `stepWorld(world)` runs `pullGrab(world)` (`js/world.js:111`) before `integrateParticles(world, dt)` (`js/world.js:112`), then `stepFallingBodies(world, dt)` at the slot plan-b's `stepRigidBodies` occupies after the merge. `pullGrab` (`js/world.js:93`) moves a particle target partway to the grab point and clears its velocity through `previous` (`js/world.js:100`), and sets a body target's velocity toward the point (`js/world.js:102` to `js/world.js:103`).
- `check.mjs:68` to `check.mjs:89` - the C1 grab block proves a recorded grab, move and release pull a body toward the point without placing it there. No assertion covers that `pullGrab` runs before particle integration, and none asserts the id sequence from `makeFallingCircle` directly.
- `js/bodies.js` has no `stepRigidBodies`, `angle`, `mass` or `inertia` symbol on this branch (verified by grep). `stepFallingBodies` remains until the release merge replaces it.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-coding-done+plan-b-coding-done.md` - the merged maker signature, the merged substep order, and the statement that `pullGrab` first supersedes the plan-a pair bracket.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/phases/done/C1-canvas-presentation-and-drag-interaction.md` - the frozen C1 contract for ids, `world.grab`, `pullGrab` and `bodyOutline` this phase proves and must not rebuild.
- `js/bodies.js`, `js/world.js`, `check.mjs` - the verified lines above.

**Build plan:**
1. `check.mjs`, id assignment - extend the import at `check.mjs:5` to `import { bodyOutline, makeFallingCircle } from "./js/bodies.js"`. In a new block before `console.log("ok")` (after the kind-colours block ending at `check.mjs:98`): build a fresh world with `createWorld(SEED, 960, 540)`; assert the three opening body ids are pairwise distinct and strictly increasing in array order, each below `world.nextId`; capture `const expectedId = world.nextId`, call `makeFallingCircle(world, { x: 100, y: 100 }, 10)`, and assert the returned body carries `id` equal to `expectedId` and `world.nextId` equals `expectedId + 1`. Throw a clear error naming the value otherwise.
2. `check.mjs`, `pullGrab`-first order - in the same added region: build a fresh world, take the first unpinned particle, and isolate it from the cloth constraint pass by replacing `world.constraints` with the constraints that reference neither endpoint of that particle (`world.constraints.filter((constraint) => constraint.a !== particle && constraint.b !== particle)`), so `solveClothConstraints` cannot move it. Set `position` to `{ x: 100, y: 100 }` and `previous` to `{ x: 90, y: 100 }` (an implicit horizontal velocity of 10 units per substep), record a grab on it at point `{ x: 200, y: 100 }` through `recordEvent(world, { type: "grab", targetId: particle.id, point })` (already imported at `check.mjs:7`), then call `stepWorld(world)` once. Assert `particle.position.x` is within `0.001` of `143.75`: substep one pulls the particle to 125 and clears its velocity through `previous`, substep two pulls it a quarter of the remaining 75 to 143.75, and `integrateParticles` adds no horizontal movement in either substep. Integration-first order with the world's 0.99 damping (`js/world.js:23`) would end at 149.31875, so this value separates the two orders. Throw a clear error naming the value otherwise.
3. Production code - change nothing in `js/bodies.js`, `js/world.js` or any other file. If a new assertion fails, stop and report the root cause line (`js/bodies.js:5` to `js/bodies.js:7`, `js/world.js:27` to `js/world.js:29`, or `js/world.js:111`) in the receipt instead of widening the fix; only the advancer may fold a one-line correction into remediation.
4. No `docs/` page changes: no behaviour changes, and `docs/interaction.md` belongs to C3.

**Callers / wiring to update:**
- None. The three 3-argument opening calls at `js/world.js:38` to `js/world.js:40` keep their shape and stay valid under the merged signature. No production caller changes.

**Config / schema / migrations:**
- None. No settings key, schema or migration changes.
- Retained records: none added. `world.nextId` is the existing counter `makeFallingCircle` consumes; its product consumer is the id assignment itself, already frozen in the C1 contract.

**Touched files:**
<!-- touched-files:start -->
- `check.mjs` - changed: id-assignment and `pullGrab`-first assertions added in place, zero new test functions
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT add rigid fields, `stepRigidBodies`, a materials seam or any placeholder version of plan-b machinery. That work belongs to the release merge-resolution pass (shared design, "What each plan changes and may rely on").
- MUST NOT move `pullGrab` from the first substep slot, and MUST NOT restore the plan-a pair bracket (grab between particle integration and the body step) at merge time; `pullGrab` first supersedes that bracket.
- MUST NOT change the `makeFallingCircle(world, position, radius)` signature, the `id: world.nextId` literal field, or the `world.nextId += 1` placement before `world.bodies.push(body)`, because the merged maker keeps exactly that assignment.
- MUST NOT add `grab` or `recordedEvents` anywhere new (both already exist on this branch) or invent a second circle maker or body step.
- No build step, backend, dependency or external asset; all randomness from `js/rng.js`. Permanent comments never name a plan or a phase.

**Tests:**
- New/changed/deleted: `check.mjs` only, adapted in place as in build steps 1 and 2. Zero new test functions (the script has none and this phase uses 0 of the 3 allowed). No existing check is deleted or weakened.
- Fast gate: `node check.mjs`, `node --check js/main.js` plus one `node --check` per `js/` file changed (none are changed in this phase; run it on `check.mjs`), `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: none. Browser load does not apply because no page, `js/` module, stylesheet or server file changes.
- Slow gate (over two minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`, with the id-assignment assertions and the `143.75` `pullGrab`-first assertion passing.
- Confirm `git diff` against the phase base touches `check.mjs` only; any production diff means the phase exceeded its scope and the receipt must name it.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` section 3a are satisfied.
- [ ] `check.mjs` asserts distinct increasing opening body ids, the returned maker's id equals the pre-call `nextId` with `nextId` incremented by one, and a grabbed particle with implicit velocity ends one tick at `x` within `0.001` of `143.75`, with zero new test functions.
- [ ] No production change, no rigid field or placeholder machinery added, and `pullGrab` stays first in the substep.
- [ ] Named checks pass.
- [ ] Test budget respected (REPO-RULES section 3a); receipt reports functions added and deleted. Any line counts are observations, not gates.
- [ ] Fast phase gate from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` section 1 passes; slow gates ran once by named owner (none here).
- [ ] The named `docs/` pages are updated in this change, none is stale or wrong, and none refers to a plan. (No docs page changes in this phase.)
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence only when separate acceptance was required.
- [ ] On passing evidence: compress this file into `phases/done/C1r2-circle-id-and-grab-order.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** the headless check proves the plan-c side of the shared design (circle ids from `world.nextId` with the counter in the `createWorld` literal, `pullGrab` first in the substep) against the landed C1 code, with no production change; rigid fields and `stepRigidBodies` remain release merge-resolution work.
