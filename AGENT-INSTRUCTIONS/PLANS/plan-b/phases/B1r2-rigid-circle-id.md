## Phase B1r2 - Rigid circle id

**Status:** active.
**Depends on:** `phases/done/B1r-rigid-body-step.md` (frozen contract, landed at `5bb3c2e`) and `PLANS/shared/plan-c-coding-done+plan-b-coding-done.md` (pair `plan-c-coding-done+plan-b-coding-done`).
**Scope:** Give the plan-b rigid circle the same `id` assignment plan-c's maker carries, so ids assign identically whichever branch's maker a caller uses after the merge: add `nextId: 1` to the `createWorld` literal before `createOpeningState` runs, and add `id: world.nextId` to the `makeFallingCircle` literal with `world.nextId += 1` immediately after the literal and before `world.bodies.push(body)`. This phase adds no grab machinery: no `grab` or `recordedEvents` world fields, no `pullGrab`, no grab event cases and no `bodyOutline` are invented on this branch; plan-c's landed work arrives only at the release merge. Recording for the merge: the merged substep order runs `pullGrab(world)` first, before `integrateParticles`, and that order supersedes the grab bracket in the earlier plan-a pair settlement (grab between particle integration and the body step); the release merge must not restore that bracket. `stepRigidBodies` stays at slot 2 on this branch.
**Gate level:** standard - a bounded production change in the DOM-free core (`js/world.js`, `js/bodies.js`) with no security, data-access or config sensitivity; targeted headless checks, the fast gate and the browser load gate bound the risk.
**Simplicity statement:** The phase deliberately handles only the id counter and its one assignment site. It does not handle grab state, outlines, sleeping, materials tables or step reordering, because none of those seams exist on this branch and the shared design assigns them to plan-c's landed work and the release merge; unsupported input keeps raising the errors the current code raises, and no legacy or defensive branching is added.

**Current state (verified):**
- `js/bodies.js:4` - `makeFallingCircle(world, position, radius, density = 1, material = "default")` computes `mass` (`js/bodies.js:5`) and `inertia` (`js/bodies.js:6`), builds the rigid literal (`js/bodies.js:7` to `js/bodies.js:18`) with no `id` field, and pushes it at `js/bodies.js:19`. Its only callers are the three opening calls at `js/world.js:35` to `js/world.js:37`, which pass three arguments.
- `js/world.js:16` - `createWorld(seed, width, height)` builds the world literal ending in `bodies: []` (`js/world.js:26`) with no `nextId` field, then runs `createOpeningState(world)` at `js/world.js:28`.
- `js/world.js:90` - `stepWorld(world)` runs `integrateParticles`, `stepRigidBodies`, `solveClothConstraints`, `collideParticles`, `collideBodies` per substep. No `pullGrab` call exists on this branch.
- `check.mjs:42` to `check.mjs:52` - asserts the rigid fields and disc formulas on `firstBody`, with no id assertion. The snapshot at `check.mjs:7` maps body `position` only.
- No `id`, `nextId`, `sleeping`, `bodyOutline`, `wakeBody`, `MATERIALS`, `pullGrab` or `world.grab` symbol exists in `js/` on this branch (verified by grep and by the B1r frozen contract).

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-coding-done+plan-b-coding-done.md` - the merged maker signature and literal, the `nextId` placement rule ("Plan-b's branch adds `nextId: 1` to its own `createWorld` literal in its resolution phase so ids assign identically on both branches; it does not add `grab` or `recordedEvents` there"), and the `pullGrab`-first supersession of the plan-a bracket.
- `AGENT-INSTRUCTIONS/PLANS/plan-b/phases/done/B1r-rigid-body-step.md` - the frozen rigid maker, step slot and floor contact this phase extends with one field.
- `js/bodies.js`, `js/world.js`, `check.mjs` - the verified lines above.

**Build plan:**
1. `js/world.js`, `createWorld` - add `nextId: 1,` to the world literal immediately after `bodies: [],` (`js/world.js:26`) and before the closing brace, so the counter exists before `createOpeningState(world)` runs at `js/world.js:28`. No other field is added: no `grab`, no `recordedEvents`.
2. `js/bodies.js`, `makeFallingCircle` - add `id: world.nextId,` as the first field of the body literal (before `kind: "circle",` at `js/bodies.js:8`), matching the field position in plan-c's landed maker. Add `world.nextId += 1;` immediately after the literal closes (`js/bodies.js:18`) and before `world.bodies.push(body);` (`js/bodies.js:19`). The signature `makeFallingCircle(world, position, radius, density = 1, material = "default")` and every other field (`angle`, `angularVelocity`, `density`, `material`, `mass`, `inertia` and their formulas) stay byte-identical.
3. `check.mjs` - extend the import at `check.mjs:5` to `import { makeFallingCircle, stepRigidBodies } from "./js/bodies.js"`. In the existing rigid-fields region (after the inertia assertion at `check.mjs:52`, before the floor contact block): assert the three opening body ids are pairwise distinct and increase by exactly one in array order, and assert `first.nextId` equals the last opening body id plus one. Then build a fresh world with `createWorld(SEED, 960, 540)`, capture `const expectedId = idWorld.nextId`, call `makeFallingCircle(idWorld, { x: 100, y: 100 }, 10)`, and assert the returned body carries `id` equal to `expectedId` and `idWorld.nextId` equals `expectedId + 1`. Throw a clear error naming the value otherwise. Adapt in place; add no new test function and do not change the snapshot shape (angle coverage in the replay snapshot stays with the re-detailed B1).
4. No `docs/` page changes: `docs/bodies.md` belongs to B3, and no published page states body ids. The B1r frozen contract sentence "No `id` ... seam exists on this branch" is superseded by this phase; the advancer compresses this phase into `phases/done/` with that supersession recorded in the frozen contract, not in permanent docs.

**Callers / wiring to update:**
- None. The three opening calls at `js/world.js:35` to `js/world.js:37` keep passing three arguments and now receive ids `1`, `2`, `3` in creation order from the counter. `js/main.js`, `js/app.js` and `js/render.js` read no body fields this phase changes.
- Future caller note, no edit here: plan-c's `addBody` event case (plan-c C2, on the plan-c branch) calls the same maker with three arguments at merge time and receives the same id assignment.

**Config / schema / migrations:**
- None. No settings key is added; `createWorld` settings stay `{ gravityY: 900, damping: 0.99, constraintIterations: 3 }` (`js/world.js:23`).
- Retained records: `world.nextId` is a counter the maker consumes at creation time, not a stored record. Its product consumer is the `id` field every body carries for deterministic contact ordering (plan-b full-plan binding rule) and for plan-c's grab and erase events after the merge. Owner: the world literal in `js/world.js`; sole writer: `makeFallingCircle` in `js/bodies.js`.

**Touched files:**
<!-- touched-files:start -->
- `js/world.js` - changed: `nextId: 1` added to the `createWorld` literal
- `js/bodies.js` - changed: `id: world.nextId` in the rigid literal and `world.nextId += 1` before the push
- `check.mjs` - changed: opening-body id sequence and fresh-maker id assertions added in place, zero new test functions
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT add `grab`, `recordedEvents`, a `pullGrab` call, grab event cases, `bodyOutline`, `sleeping`, `wakeBody` or a materials table. None exists on this branch; the shared design assigns plan-c's grab machinery to the release merge, and this phase invents no placeholder version of it.
- MUST NOT restore or pre-empt the plan-a pair bracket: no grab step is inserted between `integrateParticles` and `stepRigidBodies` here, and the merged order (`pullGrab` first, superseding that bracket) is recorded above for the release merge.
- MUST NOT change the `makeFallingCircle` signature, the rigid field set or formulas, the `stepRigidBodies` slot at substep position 2, or any settings key.
- MUST NOT add a second circle maker, a second id counter, or an id assigned anywhere other than the maker literal.
- No build step, backend, dependency or external asset; every path stays relative. All randomness from `js/rng.js`. Permanent comments never name a plan or a phase.

**Tests:**
- New/changed/deleted: `check.mjs` only, adapted in place as in build step 3. Zero new test functions (the script has none and this phase uses 0 of the 3 allowed). No existing check is deleted or weakened.
- Fast gate: `node check.mjs`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because `js/` modules change (serve under the `toy-physics-serve` lock per `AGENT-INSTRUCTIONS/LOCAL/gates.md`). Agent generation: not run, no agent files change.
- Slow gate (over two minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`, with the id sequence and fresh-maker assertions passing.
- Serve the root with `python3 serve.py --port <port>` on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` under the `toy-physics-serve` lock, and open the page at desktop width: confirm the opening rigid circles fall and rest on the floor, the tick and body counters move, and the console carries no error. At phone width confirm zero console errors and moving counters. Stop only the server process this session started, by its PID, while holding the lock.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` section 3a are satisfied.
- [ ] `createWorld` carries `nextId: 1` before `createOpeningState` runs; `makeFallingCircle` assigns `id: world.nextId` in its literal and increments `world.nextId` immediately after the literal and before the push, with the signature and all rigid fields unchanged.
- [ ] No grab, outline, sleeping or materials seam added, and the step order is untouched on this branch.
- [ ] Named tests pass and the browser load shows the rigid circles at rest with zero console errors.
- [ ] Test budget respected (REPO-RULES section 3a); receipt reports functions added and deleted. Any line counts are observations, not gates.
- [ ] Fast phase gate and justified affected conditional gates from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` section 1 pass; slow gates ran once by named owner (none here).
- [ ] The named `docs/` pages are updated in this change, none is stale or wrong, and none refers to a plan. (No docs page changes in this phase.)
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence only when separate acceptance was required.
- [ ] On passing evidence: compress this file into `phases/done/B1r2-rigid-circle-id.md` (frozen contract only, recording that it supersedes the B1r no-id sentence) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** every rigid circle from `makeFallingCircle` carries an `id` from `world.nextId` (counter initialised in `createWorld` before the opening state), assigned identically to plan-c's maker, with the rigid signature, fields, step slot and floor contact otherwise frozen by B1r; the held B1 then re-details against rigid fields plus `id` already landed.
