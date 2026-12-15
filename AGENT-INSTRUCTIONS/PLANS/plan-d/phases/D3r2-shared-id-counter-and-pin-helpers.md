## Phase D3r2 - Shared id counter and pin helpers

**Status:** active.
**Depends on:** D1, D2, D2r and D3r (all in `phases/done/` on this branch). Shared design: `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-d-D3.md`. This phase runs before D3, which is re-detailed fresh after it lands.
**Scope:** on this branch only: rename the `tickZero` snapshot in `check.mjs` to `drapeTickZero`; add `nextId: 1` to the `createWorld` literal; stamp `id: world.nextId` (and increment immediately after, before pushing) in `makeClothPatch` and `makeFallingCircle`, the only two makers on this branch; add `pinParticle` and `unpinParticle` to `js/cloth.js` with the plan-a semantics. No `js/events.js`, no event identity change, no serializer change, and no change to preset builds, stepping, rendering, or the saved scenario shape.
**Gate level:** standard - live particles and bodies gain an `id` field and `js/cloth.js` gains two exported helpers, all bounded to the makers and the world literal. The headless check proves the counter and pin semantics; no durable state, backend, or security boundary changes.
**Simplicity statement:** one counter in the `createWorld` literal serves particles and bodies, and the two makers stamp it in the same literal-then-increment shape. This phase does not handle body ids at any other maker (none exists on this branch), ids on particles that `deserializeWorld` builds (they carry none on this branch, and the version 1 shape stays as D2 froze it), recorded-event identity (D3, re-detailed fresh after this phase, creates `js/events.js` delegating to these helpers), or the version 2 saved shape (release merge work per the shared design). No alias, fallback, or second pin path is added.

**Current state (verified):**
- `check.mjs:47` - `const tickZero = snapshot(drapeWorld);` and `check.mjs:51` - its one use in the Cloth Drape reset comparison. Those are the only two occurrences of the name in the file.
- `js/world.js:16-31` - `createWorld(seed, width, height)` returns `{ seed, rng, tick: 0, width, height, settings: { gravityY: 900, damping: 0.99, constraintIterations: 3 }, particles: [], constraints: [], bodies: [], recordedEvents: [] }` and calls `createOpeningState(world)` at line 29. There is no `nextId` field.
- `js/cloth.js:5-31` - `makeClothPatch(world, origin, columns, rows, spacing)` appends particles `{ position, previous: { ...position }, pinned: row === 0 }` at line 11 and pushes them at line 12. No `pinParticle` or `unpinParticle` exists in the file.
- `js/bodies.js:4-8` - `makeFallingCircle(world, position, radius)` builds `{ kind: "circle", position: {...}, velocity: { x: 0, y: 0 }, radius }` and pushes it at line 6. There is no other body maker on this branch.
- `js/world.js:57-81` - `serializeWorld(world, paused)` writes an explicit field list: particles as `{ position, previous, pinned }` and bodies as `{ kind, position, velocity, radius }`, with `SCENARIO_VERSION` 1 at line 34. Live `id` fields therefore stay out of the version 1 shape with no serializer change.
- `js/world.js:84-167` - `deserializeWorld(data, width, height)` builds through `createWorld` at line 136, clears the three arrays, and pushes particles and bodies from the saved fields. It is unchanged by this phase.
- `js/scenarios.js` - preset builds clear the arrays through the local `clearWorld` helper and then call `createOpeningState`, `makeClothPatch`, or `makeFallingCircle`. `clearWorld` does not touch the counter, and this phase does not change that.
- No `js/events.js` exists on this branch, and no file imports `recordEvent` or `applyEvent`.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-d-D3.md` - the whole design: one shared `nextId` counter starting at 1, stamp-then-increment in each maker, the pin semantics (value copy into `previous`, never the position object), and the D3r2 step list.
- `../plan-a/js/cloth.js:108-118` (the plan-a worktree) - the landed `pinParticle` and `unpinParticle` bodies this phase mirrors exactly.
- `js/world.js:16-31` - the `createWorld` literal this phase adds `nextId: 1` to, before `createOpeningState(world)` runs.
- `js/cloth.js:5-15` and `js/bodies.js:4-8` - the two maker literals and push sites.
- `js/world.js:57-81` - the explicit version 1 serializer field lists, confirming live `id` fields stay out of the saved shape.
- `check.mjs:44-53` - the Cloth Drape snapshot declaration and its one use.

**Build plan:**
1. `js/world.js`, `createWorld` literal - add `nextId: 1,` to the returned object, after `recordedEvents: [],` and before the closing brace. The literal still precedes the `createOpeningState(world)` call, so every maker stamps from a counter that starts at 1.
2. `js/cloth.js`, `makeClothPatch` - change the particle literal at line 11 to `{ id: world.nextId, position, previous: { ...position }, pinned: row === 0 }` and add `world.nextId += 1;` immediately after the literal and before `world.particles.push(particle);`. Field order in the literal beyond placing `id` first is not load-bearing; the increment position is.
3. `js/bodies.js`, `makeFallingCircle` - change the body literal at line 5 to `{ id: world.nextId, kind: "circle", position: { x: position.x, y: position.y }, velocity: { x: 0, y: 0 }, radius }` and add `world.nextId += 1;` immediately after the literal and before `world.bodies.push(body);`.
4. `js/cloth.js` - append the two helpers after `solveClothConstraints`, with doc comments in the file style:
   - `export function pinParticle(world, particle)` - set `particle.pinned = true;`, then copy the values: `particle.previous.x = particle.position.x;` and `particle.previous.y = particle.position.y;`. Never assign `particle.previous = particle.position` or any object reference.
   - `export function unpinParticle(world, particle)` - set `particle.pinned = false;` and touch nothing else.
   The `world` parameter is part of the signature for parity with the plan-a helpers and stays unused in the bodies, exactly as landed there.
5. `check.mjs` - rename `tickZero` to `drapeTickZero` at line 47 (declaration) and line 51 (the reset comparison). No value or order change.
6. `check.mjs` - add one assertion block (zero new test functions; the script stays one script with no test framework). Place it after the Cloth Drape reset comparison and before the `first`/`second` opening-game block at line 55, and import `pinParticle` and `unpinParticle` from `./js/cloth.js` beside the existing side-effect import (change `import "./js/cloth.js";` to a named import of the two helpers; the module has no side effects to preserve):
   - Build `const idWorld = createWorld(SEED, 960, 540);`. Collect `const liveIds = [...idWorld.particles.map((particle) => particle.id), ...idWorld.bodies.map((body) => body.id)];`. Throw a plain `Error` unless every entry is an integer, the values are distinct (`new Set(liveIds).size === liveIds.length`), and every value is below `idWorld.nextId`. Also throw unless particle ids increase in array order and body ids increase in array order (the makers append in creation order).
   - Pin semantics on the same world: take the first particle with `pinned === false`, offset its `previous` (`previous.x = position.x + 25; previous.y = position.y + 25;`) so it carries a nonzero verlet velocity, then call `pinParticle(idWorld, particle)`. Throw unless `particle.pinned === true`, `particle.previous.x === particle.position.x`, `particle.previous.y === particle.position.y`, and `particle.previous !== particle.position`. Then call `unpinParticle(idWorld, particle)` and throw unless `particle.pinned === false` and `particle.previous.x === particle.position.x` still holds (unpin touches nothing else).
   - The block is one coherent behavior (the shared counter stamps this branch's makers, and the one pin path copies values). It adds no per-maker sub-blocks and no serialization assertions: the existing D2 round trip block already proves the version 1 shape, and it must still pass with live `id` fields present because the serializer writes its explicit field list.

**Callers / wiring to update:**
- `js/world.js:171-174` - `createOpeningState` calls the two makers on a world whose literal now carries `nextId: 1`. No call-site change.
- `js/scenarios.js` - every preset build calls `createOpeningState`, `makeClothPatch`, or `makeFallingCircle` after `clearWorld`. Builds need no change; stamped ids simply continue from wherever the counter stands, which keeps them distinct within the built arrays.
- `js/render.js`, `js/app.js`, `js/main.js`, `index.html`, `style.css` - no change. Nothing reads particle or body `id` on this branch yet, and no caller of the new helpers exists until D3 is re-detailed.
- `serializeWorld` and `deserializeWorld` - no change. The version 1 round trip block in `check.mjs` (lines 81-152) keeps passing with live `id` fields present, because the serializer lists fields explicitly and writes none of them.

**Config / schema / migrations:**
- No config key, migration, or saved-schema change. `SCENARIO_VERSION` stays 1, and the saved shape stays exactly as D2 froze it.
- Retained records and their named consumer/owner: the live `id` on each particle and body, owned by the maker that stamps it, consumed by nothing on this branch yet. D3 (re-detailed fresh after this phase) is the named consumer through recorded pin events carrying particle `id`. No hash, receipt, or log is added.

**Touched files:**
<!-- touched-files:start -->
- `js/world.js` - changed: `createWorld` literal gains `nextId: 1` before `createOpeningState` runs.
- `js/cloth.js` - changed: `makeClothPatch` stamps `id: world.nextId` and increments before pushing; `pinParticle` and `unpinParticle` added with the plan-a semantics.
- `js/bodies.js` - changed: `makeFallingCircle` stamps `id: world.nextId` and increments before pushing.
- `check.mjs` - changed: `tickZero` renamed to `drapeTickZero`; named import of the pin helpers; one assertion block for the shared counter and the pin semantics.
- Adds: nothing. No `js/events.js` in this phase.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- One counter only: `nextId` starts at 1 in the `createWorld` literal, and each maker stamps `id: world.nextId` in its literal and increments immediately after, before pushing. No per-kind counter, no counter reset in `clearWorld` or in any preset build, and no id assigned after the push.
- `pinParticle` copies `position.x` and `position.y` values into `previous.x` and `previous.y`. It never assigns the position object to `previous`, and `unpinParticle` touches nothing besides `pinned`.
- Do not create `js/events.js`, do not add or change `recordEvent` or `applyEvent`, and do not change any recorded-event shape. Event identity lands in D3, re-detailed fresh after this phase.
- Do not change `serializeWorld`, `deserializeWorld`, `SCENARIO_VERSION`, or any saved field. Live `id` fields stay out of the version 1 shape because the serializer lists fields explicitly. Do not bump the version, and do not flip the wrong-version assertion in `check.mjs`.
- Do not set `pinned` directly anywhere as a substitute for the helpers, and do not add a second pin path.
- No hardcoded ids in `check.mjs`: the block reads ids off the built world. The opening counters (60 cloth particles from `createOpeningState`, then 3 bodies) may bound loop expectations but never literal id values.
- No build step, backend, dependency, external asset, or absolute path. Relative imports only. Permanent comments name no plan and no phase.

**Tests:**
- New/changed/deleted: `check.mjs` gains one assertion block and zero new test functions (the script has no test functions; REPO-RULES §3a). No test file is created or deleted. The existing preset, reset, and D2 round trip blocks serve as regression evidence unchanged apart from the rename.
- Fast gate: `node check.mjs`, `node --check` on every `js/` file and `check.mjs`, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because `js/` modules change. Run it under the `toy-physics-serve` lock on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json`, starting only a server this session owns and stopping only that PID.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`, with the new counter and pin block passing and the version 1 round trip block still passing.
- Take the `toy-physics-serve` lock, serve the root with `python3 serve.py --port <port from AGENT-INSTRUCTIONS/LOCAL/user-test.json>`, open the page at desktop width and at phone width, and confirm zero console errors and advancing counters. Stop only the server process this session started, by its own PID, while holding the lock.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `grep -n "tickZero" check.mjs` shows only `drapeTickZero` occurrences, at the declaration and the reset comparison.
- [ ] `createWorld` carries `nextId: 1` in its literal before `createOpeningState(world)` runs, and no other world field or setting changes.
- [ ] `makeClothPatch` and `makeFallingCircle` are the only makers changed; each stamps `id: world.nextId` in its literal and increments before pushing, and every live particle and body id is distinct and below `world.nextId`.
- [ ] `pinParticle` sets `pinned` and copies the position values into `previous` without assigning the object; `unpinParticle` sets only `pinned`. Both match the plan-a bodies at `../plan-a/js/cloth.js:108-118`.
- [ ] No `js/events.js` exists, `serializeWorld`, `deserializeWorld`, and `SCENARIO_VERSION` are unchanged, and the D2 round trip block passes with live `id` fields present.
- [ ] Test budget respected (REPO-RULES §3a): zero test functions added and zero deleted; the receipt reports both counts.
- [ ] Fast phase gate and the browser load conditional gate pass. Slow gates: none.
- [ ] No `docs/` page changes: no user-visible behavior, page, or ownership changes, so no page is created, updated, or deleted by this phase.
- [ ] Safety commit on branch `plan-d` with a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/D3r2-shared-id-counter-and-pin-helpers.md` (frozen contract only) and flip the `full-plan.md` status row to `done`. D3 returns to `planned` with its phase file cleared by this resolution; it is re-detailed fresh after D3r2 lands.

**Exit:** on this branch, `createWorld` starts one shared counter at 1, both makers stamp distinct live ids from it, `js/cloth.js` exports the one pin path with the plan-a semantics, and `check.mjs` calls its drape snapshot `drapeTickZero` and prints `ok` with the version 1 saved shape unchanged.
