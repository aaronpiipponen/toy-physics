## Phase C2r - Cloth kind and grab order

**Status:** active.
**Depends on:** C1 (done, `phases/done/C1-canvas-presentation-and-drag-interaction.md`) and C1r2 (done, `phases/done/C1r2-circle-id-and-grab-order.md`). Shared design: `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-c-coding-done.md`.
**Scope:** give this branch's cloth particles the merged `kind: "cloth"` field, and isolate plan-c's grab-order check from the wind term plan-a's `integrateParticles` adds at the release merge, on plan-c alone. No other behaviour change.
**Gate level:** standard - a production particle literal changes and a headless assertion changes, so the deterministic check must prove both and prove nothing else moved.
**Simplicity statement:** no per-kind behaviour is added on this branch. `kind` is a stamped label the merged tree's per-kind gravity, damping, and wind overrides read. Nothing handles a missing kind, an unknown kind, or a particle made by another maker. No soft-body or rope maker is invented here, and no legacy particle shape is supported.

**Current state (verified):**
- `js/cloth.js:5`, `makeClothPatch(world, origin, columns, rows, spacing)` - the particle literal at line 11 is `{ id: world.nextId, position, previous: { ...position }, pinned: row === 0 }`, with `world.nextId += 1;` at line 12 before the push at line 13. The literal carries no `kind`.
- `js/world.js:16`, `createWorld(seed, width, height)` - the literal already carries `nextId: 1` at line 29, `grab: null` at line 27, and `recordedEvents: []` at line 28. `settings` at line 23 is `{ gravityY: 900, damping: 0.99, constraintIterations: 3 }` with no `windX`.
- `js/world.js:45`, `integrateParticles(world, dt)` - reads only `settings.gravityY` and `settings.damping` on this branch. It reads no `windX` and no `particle.kind`, so setting `world.settings.windX = 0` in a check world is inert here and isolates the pull in the merged tree.
- `js/world.js:93`, `pullGrab(world)`, and `stepWorld` at line 108 - `pullGrab(world)` runs first in each substep at line 111, before `integrateParticles`.
- `check.mjs:117` to line 130 - the grab-order block. It finds the first unpinned particle, clears its constraints, sets `position` to `{ x: 100, y: 100 }` and `previous` to `{ x: 90, y: 100 }`, records the grab at line 125, steps once, and asserts `Math.abs(particle.position.x - 143.75) > 0.001` fails at line 127. The block sets no wind value.
- `check.mjs` whole file - a grep for `kind` and particle key enumeration finds no assertion on a particle's `kind`, no `Object.keys` shape check on particles, and no assertion that fails when a particle gains a field. The only `kind` hits are the outline square at line 43 and `KIND_COLORS` at lines 93 to 98, which enumerates the render colour table, not particles. `js/render.js:5`, `KIND_COLORS`, keys are `pinnedParticle`, `freeParticle`, and `constraint`, and `drawWorld` reads `particle.pinned` only, never `particle.kind`.
- `js/bodies.js:4`, `makeFallingCircle(world, position, radius)` - already stamps `id: world.nextId` at line 5 with the increment at line 6. Bodies keep that landed id. This phase changes no body shape.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-c-coding-done.md` - the merged particle shape `{ id, kind, position, previous, pinned }`, the grab-order assertion section at lines 48 to 57, and the C2r bullet at lines 67 to 70.
- `js/cloth.js`, `makeClothPatch` at line 5 - the literal at line 11 and the increment at line 12 that the new field joins.
- `js/world.js`, `integrateParticles` at line 45 and the `createWorld` settings literal at line 23 - proof that no wind consumer exists on this branch, which is why the check-side `windX = 0` is inert here.
- `check.mjs:100` to line 130 - the circle-id block and the grab-order block, the two blocks this phase touches, with the exact `143.75` value and `0.001` tolerance that must not change.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/phases/done/C1r2-circle-id-and-grab-order.md` - the frozen contract for the id counter and the `pullGrab`-first order this phase preserves.

**Build plan:**
1. `js/cloth.js`, `makeClothPatch` - change the line 11 literal from `{ id: world.nextId, position, previous: { ...position }, pinned: row === 0 }` to `{ id: world.nextId, kind: "cloth", position, previous: { ...position }, pinned: row === 0 }`. Keep `world.nextId += 1;` at line 12 and the push at line 13 unchanged. Field order matches the merged shape in the shared design.
2. `check.mjs`, grab-order block at lines 117 to 130 - insert `world.settings.windX = 0;` immediately after line 124 (`particle.previous = { x: 90, y: 100 };`) and before line 125 (`recordEvent(...)`). This zeroes the wind term in the merged tree, where `integrateParticles` adds `windX * dt * dt` to every non-pinned particle. On this branch no code reads `windX`, so the line changes no result here. Keep the expected value `143.75` at line 127 and the tolerance `0.001` byte-identical. Change no other line in the block.
3. `check.mjs`, same grab-order block - add one assertion proving step 1, directly after the `particle.previous` assignment and before the `recordEvent` call, or directly after the position assertion at line 129. Use exactly:

   ```js
   if (particle.kind !== "cloth") throw new Error(`grabbed particle kind ${particle.kind} differs from expected cloth`);
   ```

   The particle is a cloth particle from the opening patch, the only particle maker on this branch, so the assertion holds here and proves the stamped field. No other assertion in the file needs a shape update: the verified current state shows no particle-shape assertion exists that a new `kind` field would break, so none is edited. If the implementer finds a particle key-enumeration assertion added by a caller workstream on this branch at implementation time, stop and report it instead of editing beyond this step.
4. No other file changes. `js/world.js`, `js/bodies.js`, `js/render.js`, `js/interaction.js`, `js/events.js`, `index.html`, and `check.mjs` blocks other than the grab-order block stay untouched. In particular: no `makeSoftBody` or `makeRope` is created, no `settings.windX` default is added to the `createWorld` literal at `js/world.js:23`, and no wind term is added to `integrateParticles`. Plan-a's makers and wind arrive only at the release merge.

**Callers / wiring to update:**
- `js/world.js:37`, `createOpeningState(world)` - no edit. It calls `makeClothPatch` at line 37, and the stamped literal flows to every opening cloth particle with no wiring change.
- `check.mjs:125`, `recordEvent(world, { type: "grab", targetId: particle.id, ... })` - no edit. The particle already carries the `id` the grab names, and it now also carries `kind`.
- No caller reads `particle.kind` on this branch after the change. `js/render.js` draws by `pinned`, and `integrateParticles` applies one gravity and damping to all particles. Adding the field changes no drawing or motion.

**Config / schema / migrations:**
- None. No config key, settings field, file format, or migration changes. The check-side `world.settings.windX = 0` assignment writes a property no production code on this branch reads, and it is not added to the `createWorld` settings literal.
- Retained records: the `kind` field on each cloth particle. Consumer: the merged tree's per-kind gravity, damping, and wind overrides in `integrateParticles`, and plan-a's makers already stamp `kind` the same way. Owner: the particle literal in `makeClothPatch`. No receipt, log, or hash is added.

**Touched files:**
<!-- touched-files:start -->
- `js/cloth.js` - changed: `kind: "cloth"` added to the `makeClothPatch` particle literal
- `check.mjs` - changed: `world.settings.windX = 0` and one kind assertion inside the existing grab-order block, with `143.75` and `0.001` unchanged
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT invent `makeSoftBody`, `makeRope`, or any particle maker, and MUST NOT add a `kind` value other than `"cloth"` anywhere. Soft bodies and ropes arrive only at the release merge.
- MUST NOT add `windX` to the `createWorld` settings literal, MUST NOT add a wind term to `integrateParticles`, and MUST NOT change the substep order. The wind line lives only in the check's grab-order block.
- MUST NOT change the expected value `143.75`, the tolerance `0.001`, the grab point `{ x: 200, y: 100 }`, or the particle setup `{ x: 100, y: 100 }` and `{ x: 90, y: 100 }` in the grab-order block.
- MUST NOT edit any other `check.mjs` block, and MUST NOT add a new test function or a new block. The kind assertion joins the existing grab-order block.
- MUST NOT change the body shape in `js/bodies.js`. Bodies keep plan-c's landed `id` and `kind: "circle"` exactly as they are.
- No `docs/` page changes. `docs/requirements.md` states no cloth particle literal fields, and `docs/interaction.md` is created in C3 and names no particle shape. No doc is stale or wrong from this change.

**Tests:**
- New/changed/deleted: `check.mjs` - the existing grab-order block gains the `windX = 0` line and one kind assertion (steps 2 and 3), zero new test functions because `check.mjs` is a script with inline assertions, and zero deletions. No other block changes (REPO-RULES §3a).
- Fast gate: `node check.mjs` (the grab-order block still ends at `143.75` within `0.001`, and the new kind assertion passes), then `node --check` once per touched `js/` file (`js/cloth.js`), `node --check js/main.js`, `python3 -m py_compile serve.py`, and `git diff --check`, per `AGENT-INSTRUCTIONS/LOCAL/gates.md`.
- Conditional gates: browser load, because a `js/` module changed. Take the `toy-physics-serve` lock, serve the root on the configured port, open the page at desktop width and phone width, look at a screenshot at each width, confirm the counters move and zero console errors, and stop only the server process this session started, by its PID, while holding the lock.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`. Run the browser load gate under the `toy-physics-serve` lock: confirm counters move with zero console errors at desktop and phone width, look at a screenshot at each width, and stop only the server process this session started, by its PID, while holding the lock. The merged-tree wind isolation itself cannot be observed on this branch, because no wind consumer exists here. That is expected: the `windX = 0` line is inert locally and takes effect only where plan-a's `integrateParticles` lands at the release merge.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] The `makeClothPatch` literal reads `{ id: world.nextId, kind: "cloth", position, previous: { ...position }, pinned: row === 0 }` with the increment and push unchanged.
- [ ] The grab-order block sets `world.settings.windX = 0` before stepping, keeps `143.75` and `0.001` byte-identical, and asserts the grabbed particle's `kind` is `"cloth"`.
- [ ] `node check.mjs` prints `ok`. `git diff` shows no change to `js/world.js`, `js/bodies.js`, any other check block, or the `createWorld` settings literal.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports functions added and deleted (zero and zero). Any line counts are observations, not gates.
- [ ] Fast phase gate and the browser-load conditional gate pass; slow gates: none.
- [ ] The named `docs/` pages are updated in this change (none named, none stale), and none refers to a plan.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence.
- [ ] On passing evidence: compress this file into `phases/done/C2r-cloth-kind-and-grab-order.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase (then leave its `UT` row `ready` and report it, because it has no phase document) or the next row is C2, which a coordinator pair holds with plan-e (then do not promote or detail C2 past this phase; stop and report to the orchestrator).

**Exit:** every cloth particle on plan-c carries `kind: "cloth"` beside its landed `id`, the grab-order check still ends at exactly `143.75` within `0.001` on this branch and is wind-isolated for the merged tree, and C2 is ready to be re-detailed on top of the merged particle shape. No soft or rope maker exists on this branch.
