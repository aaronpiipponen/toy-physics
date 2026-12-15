## Phase A3r - Particle ids

**Status:** active.
**Depends on:** A2 (done, `phases/done/A2-soft-bodies-and-ropes.md`). Shared design: `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-c-coding-done.md`.
**Scope:** stamp a world-counter `id` on every particle this branch makes, on plan-a alone. No other behaviour change.
**Gate level:** standard - the particle literal shape changes in the step core, so the headless deterministic check must prove the ids and prove the opening scene still replays identically.
**Simplicity statement:** no id lookup helper, registry, map, or erase/grab consumer is added. Ids are plain integers read from the world counter by the makers already in `js/cloth.js`. Nothing handles a missing counter, a duplicate id, or a world built by hand: a maker called on a world without `nextId` reads `undefined` and the check fails loudly at the assertion. No legacy particle shape is supported.

**Current state (verified):**
- `js/world.js:16`, `createWorld(seed, width, height)` - the world literal at lines 17 to 27 carries `seed`, `rng`, `tick`, `width`, `height`, `settings`, `particles`, `constraints`, `bodies`. No `nextId` and no `grab`. Line 28 runs `createOpeningState(world)` after the literal.
- `js/world.js:33`, `createOpeningState(world)` - opening order is two `makeClothPatch` calls, `makeSoftBody`, `makeRope`, then three `makeFallingCircle` calls.
- `js/cloth.js:5`, `makeClothPatch(world, origin, columns, rows, spacing)` - particle literal at line 11 is `{ kind: "cloth", position, previous: { ...position }, pinned: row === 0 }`, pushed at line 12 with no id and no increment.
- `js/cloth.js:34`, `makeSoftBody(world, center, radius, segments)` - particle literal at line 42 is `{ kind: "soft", position, previous: { ...position }, pinned: false }`, pushed at line 43.
- `js/cloth.js:55`, `makeRope(world, origin, segments, spacing, pinnedStart)` - particle literal at lines 59 to 64 carries `kind: "rope"`, pushed at line 65.
- `js/bodies.js:4`, `makeFallingCircle(world, position, radius)` on this branch carries no `id` and does not touch any counter. Plan-c's landed body id arrives only at the release merge. This phase does not edit `js/bodies.js`.
- `../plan-c/js/cloth.js:11` and `../plan-c/js/bodies.js:5` - the landed pattern this phase follows: the literal carries `id: world.nextId` first, then `world.nextId += 1;` runs immediately after the literal and before the push.
- `check.mjs:38` - the A2r comment declares the blocks after the replay loop independent and merge-ready. Lines 41 to 91 are those blocks. Line 4 is the side-effect import `import "./js/cloth.js";`. The file has no test functions and ends with one `console.log("ok");` at line 92.
- `js/world.js:95` - the `stepWorld` doc comment names the grab bracket slot between steps 1 and 2. `pullGrab` does not exist on this branch. This phase changes no grab comment.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-c-coding-done.md` - the one-counter design, the merged particle shape `{ id, kind, position, previous, pinned }`, and the A3r bullet at lines 61 to 66.
- `js/world.js`, `createWorld` at line 16 and `createOpeningState` at line 33 - where the counter goes and the opening creation order the ids must follow.
- `js/cloth.js`, `makeClothPatch` at line 5, `makeSoftBody` at line 34, `makeRope` at line 55 - the three literals to stamp.
- `../plan-c/js/cloth.js:11` and `../plan-c/js/bodies.js:5` - plan-c's landed stamping pattern, copied exactly: `id: world.nextId` in the literal, `world.nextId += 1;` immediately after, before the push.
- `check.mjs:38` to line 92 - the A2r region, its independence comment, and the single final `console.log("ok");`.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/phases/done/A2r-check-script-blocks-independent.md` - the frozen contract for the region the new assertions join.

**Build plan:**
1. `js/world.js`, `createWorld` - add `nextId: 1,` as the last property of the world literal, after `bodies: [],` at line 26 and before the closing `};` at line 27. The counter exists before `createOpeningState(world)` runs at line 28. No other property changes.
2. `js/cloth.js`, `makeClothPatch` - change the line 11 literal from `{ kind: "cloth", position, previous: { ...position }, pinned: row === 0 }` to `{ id: world.nextId, kind: "cloth", position, previous: { ...position }, pinned: row === 0 }`. Insert `world.nextId += 1;` immediately after the literal, before `world.particles.push(particle);` at line 12.
3. `js/cloth.js`, `makeSoftBody` - change the line 42 literal from `{ kind: "soft", position, previous: { ...position }, pinned: false }` to `{ id: world.nextId, kind: "soft", position, previous: { ...position }, pinned: false }`. Insert `world.nextId += 1;` immediately after the literal, before `world.particles.push(particle);` at line 43.
4. `js/cloth.js`, `makeRope` - add `id: world.nextId,` as the first property of the literal at lines 59 to 64, ahead of `kind: "rope",`. Insert `world.nextId += 1;` immediately after the literal, before `world.particles.push(particle);` at line 65. Keep the multi-line literal shape.
5. `check.mjs` - change line 4 from `import "./js/cloth.js";` to `import { makeRope, makeSoftBody } from "./js/cloth.js";`. No other import changes. No `js/clock.js` import and no `node:fs` import.
6. `check.mjs` - insert one new braced assertion block inside the A2r region, directly after the three comment lines at lines 38 to 40 and before the `softParticles` block at line 41. The block builds its own world and mutates no shared world:

   ```js
   // Opening particle ids are distinct, increasing in creation order, and below nextId.
   {
     const world = createWorld(SEED, 960, 540);
     const ids = world.particles.map((particle) => particle.id);
     if (new Set(ids).size !== ids.length) throw new Error(`opening particle ids are not distinct: ${ids.join(", ")}`);
     for (let index = 1; index < ids.length; index += 1) {
       if (!(ids[index] > ids[index - 1])) throw new Error(`opening particle ids do not increase: ${ids.join(", ")}`);
     }
     for (const id of ids) {
       if (!(id < world.nextId)) throw new Error(`opening particle id ${id} is not below nextId ${world.nextId}`);
     }
     const softId = world.nextId;
     const soft = makeSoftBody(world, { x: 100, y: 100 }, 10, 3);
     if (soft[0].id !== softId) throw new Error(`made soft particle id ${soft[0].id} differs from expected id ${softId}`);
     const ropeId = world.nextId;
     const rope = makeRope(world, { x: 200, y: 100 }, 2, 10, true);
     if (rope[0].id !== ropeId) throw new Error(`made rope particle id ${rope[0].id} differs from expected id ${ropeId}`);
   }
   ```

   The soft and rope calls append particles to that block's own world only, after the opening assertions on that world. The existing blocks after it keep reading `first` unchanged.
7. No other file changes. `js/bodies.js`, `js/render.js`, `js/app.js`, `js/main.js`, and `index.html` stay untouched. The `stepWorld` doc comment at `js/world.js:95` stays byte-identical: on this branch there is no `pullGrab` to document, and the corrected final comment is release merge work.

Opening arithmetic on this branch alone: the two cloth patches stamp ids 1 to 60 and 61 to 100, the soft body stamps 101 to 110, and the rope stamps 111 to 118. `nextId` reads 119 after the opening state, because this branch's `makeFallingCircle` stamps nothing. The block in step 6 asserts relations (distinct, increasing, below `nextId`, next ids taken), never these counts as literals.

**Callers / wiring to update:**
- `js/world.js:28`, `createOpeningState(world)` - no edit. It runs after the literal carrying `nextId: 1`, so every maker it calls reads a live counter.
- `check.mjs:4` - the named cloth import in step 5 is the only wiring change. No production caller of the three makers exists outside `createOpeningState` in `js/world.js` on this branch, and `js/render.js` and `js/app.js` read particles by object reference, so they need no change.
- No event case, grab path, or erase path is added or edited. Ids have no consumer on this branch beyond the makers and the check. That is the shared design: grab and erase by id arrive at the release merge from plan-c.

**Config / schema / migrations:**
- None. No config key, settings field, file format, or migration changes.
- Retained records: the `id` field on each particle and `nextId` on the world. Consumer: the merged tree's grab and erase event cases, which name a particle by `targetId`. Owner: the world that stamps them. No receipt, log, or hash is added.

**Touched files:**
<!-- touched-files:start -->
- `js/world.js` - changed: `nextId: 1` added to the `createWorld` literal
- `js/cloth.js` - changed: `id: world.nextId` stamping and immediate increment in `makeClothPatch`, `makeSoftBody`, and `makeRope`
- `check.mjs` - changed: named cloth import, plus one braced id assertion block inside the A2r region
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT edit `js/bodies.js` or stamp a body id. Plan-c's landed body id reaches this design at the release merge, and a second stamping here would collide with it.
- MUST NOT change the `stepWorld` doc comment, the substep order, or any integration, constraint, or collision behaviour. Positions at every tick stay identical to the pre-phase tree.
- MUST NOT add a `pullGrab` call, grab state, event case, id lookup helper, or idle placeholder for plan-c machinery. Work needing plan-c's landed code is release merge work.
- MUST NOT import `js/clock.js` or `node:fs` in `check.mjs`, and MUST NOT add a second `console.log` line. Exactly one final `console.log("ok");` stays last.
- MUST NOT place the new assertion block outside the A2r region, and MUST NOT make it read or mutate `first` or `second` in a way later blocks depend on. It builds its own world.
- MUST NOT hardcode the opening counts 100, 110, 118, or 119 in an assertion. Assert the relations named in step 6.
- No `docs/` page changes. No page in `docs/` states particle ids or a world counter, and `docs/cloth.md` is A3's page, written when A3 is re-detailed after this phase. No other doc is stale or wrong from this change.

**Tests:**
- New/changed/deleted: `check.mjs` - one new braced assertion block (step 6), zero new test functions because `check.mjs` is a script with inline assertions, and zero deletions. This adapts the existing headless check rather than adding a suite (REPO-RULES §3a).
- Fast gate: `node check.mjs` (the replay equality loop still passes byte-identical, and the new block passes), then `node --check js/main.js` plus `node --check` once per touched `js/` file (`js/world.js`, `js/cloth.js`), `python3 -m py_compile serve.py`, and `git diff --check`, per `AGENT-INSTRUCTIONS/LOCAL/gates.md`.
- Conditional gates: browser load, because a `js/` module changed. Serve the root on the configured port under the `toy-physics-serve` lock, open the page at desktop width and phone width, confirm the counters move and zero console errors. No screenshot obligation beyond the gate's look at both widths.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`. The replay loop passing proves no position changed. Run the browser load gate and confirm counters move with zero console errors at desktop and phone width.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `nextId: 1` sits in the `createWorld` literal before `createOpeningState` runs, and the three cloth makers stamp `id: world.nextId` with the increment immediately after the literal and before the push.
- [ ] `node check.mjs` prints `ok`, including the new block's distinct, increasing, below-`nextId`, and next-id assertions for a made soft and rope particle.
- [ ] `js/bodies.js` and the `stepWorld` doc comment are untouched (`git diff` shows neither file's body or comment changed beyond `js/world.js` line 26 area).
- [ ] Test budget respected (REPO-RULES §3a); receipt reports functions added and deleted (zero and zero). Any line counts are observations, not gates.
- [ ] Fast phase gate and the browser-load conditional gate pass; slow gates: none.
- [ ] The named `docs/` pages are updated in this change (none named, none stale), and none refers to a plan.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence.
- [ ] On passing evidence: compress this file into `phases/done/A3r-particle-ids.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** every particle made on plan-a carries a distinct integer `id` drawn from `world.nextId` in creation order, the opening scene replays byte-identical, and A3 is ready to be re-detailed on top of the stamped particle shape.
