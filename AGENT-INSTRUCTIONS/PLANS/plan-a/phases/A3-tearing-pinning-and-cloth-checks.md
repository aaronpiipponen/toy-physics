## Phase A3 - Tearing, pinning and cloth checks

**Status:** active.
**Depends on:** A3r2 (`phases/done/A3r2-shared-world-settings-and-check-allocation-contract.md`), A3r (`phases/done/A3r-shared-world-settings-render-doc-and-check-split-contract.md`), A2 (`phases/done/A2-soft-bodies-and-ropes.md`) and the shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-b-B3.md`.
**Scope:** add `stretchLimit: 8` to `createWorld`'s `settings` literal and one doc sentence in `js/world.js`; tear overstretched constraints in place at the start of `solveClothConstraints` in `js/cloth.js` from `world.settings.stretchLimit` and update its doc comment; replace the line 4 doc comment in `js/render.js` only; update the `check.mjs` line 1 header and append four bare-scoped check blocks using existing imports only; create `docs/cloth.md`. Branch-local only. The merged `createBaseWorld`, `stepRigidBodies`, solver, contacts, spatial hash, narrowphase, `resizeWorld`, serialization and merged `check.mjs` union belong to the release merge-resolution pass recorded in A3r2.
**Gate level:** standard - runtime behavior in constraint solving and world settings changes, with a docs page and headless check blocks, bounded to one branch seam with no security, migration or external-service risk.
**Simplicity statement:** Tearing is one in-place removal rule, `distance > rest + stretchLimit`, applied before the existing solve passes. No fallback value or validation for a missing or non-numeric `stretchLimit` is added, because `createWorld` always sets it. No compression handling, no reconnection or restoration, no second constraint list, no defensive re-check and no legacy or speculative path is added. The pointer grab stays in `world.grab` and is never inspected by tearing.

**Current state (verified):**
- `js/world.js` - imports `createRng` from `./rng.js`, `makeClothPatch`, `makeRope`, `makeSoftBodyLoop`, `solveClothConstraints` from `./cloth.js`, and `makeFallingCircle`, `stepFallingBodies`, `wakeBody` from `./bodies.js`. `createWorld(seed, width, height)` builds the world literal directly with `settings: { gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: -200, y: 0 } }` and calls `createOpeningState(world)`. `stepWorld(world)` runs each substep through `integrateParticles`, `pullGrab`, `stepFallingBodies`, `solveClothConstraints(world, world.settings.constraintIterations)`, `collideParticles` and `collideBodies`. There is no `stretchLimit` key and no tearing.
- `js/cloth.js` - imports `distance` from `./vec2.js`. Exports `makeClothPatch(world, origin, columns, rows, spacing)`, `pinParticle(world, particle)`, `unpinParticle(world, particle)`, `solveClothConstraints(world, iterations)`, `makeSoftBodyLoop(world, center, radius, count, pinTop)` and `makeRope(world, origin, count, spacing, pinFirst, pinLast)`. `solveClothConstraints` iterates `world.constraints` and satisfies each rest length; it reads no stretch limit. `pinParticle` and `unpinParticle` set `particle.pinned`; `js/events.js` applies `pin` and `unpin` events through them.
- `js/render.js` - line 4 is `/** Draw the floor, cloth constraints, particles and falling circles. */`, which is stale: `drawWorld(ctx, world, width, height)` draws the floor, every constraint in `world.constraints`, every particle and every body. No drawing code changes.
- `check.mjs` - one top-level script with no test functions. Imports `createRng`, `createWorld`, `stepWorld`, `SEED`, `makeRope`, `bodyOutline`, `recordEvent`, `applyEvent` and `distance`. Existing top-level names are those frozen in A3r2. The existing pin and unpin event block at lines 187 to 201 stays unchanged. Line 1 names the current checks and does not name tearing, runtime pinning or cloth drape. `console.log("ok")` is the last statement.
- `docs/` - holds only `docs/requirements.md`; `docs/cloth.md` does not exist. `docs-pass.md` is `None.`. Requirements 8, 9 and 14 in `docs/requirements.md` already state the behaviors this phase implements; do not edit that file.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/plan-a/phases/done/A3r2-shared-world-settings-and-check-allocation-contract.md` - frozen A3 scope boundary, merged `js/world.js` contract, merged `check.mjs` import/header union and top-level name allocation; A3 must match it exactly.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/phases/done/A3r-shared-world-settings-render-doc-and-check-split-contract.md` - exact `js/render.js` line 4 replacement and the four A3 check subjects.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/phases/done/A2-soft-bodies-and-ropes.md` - loop and rope makers, seeded opening placement and the opening world's 225 constraints.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-b-B3.md` - shared design for A3's branch boundary and the merged world and check contracts.
- `js/world.js` - `createWorld(seed, width, height)` settings literal and doc comment; `stepWorld(world)` substep calls.
- `js/cloth.js` - `distance` import, `solveClothConstraints(world, iterations)`, `pinParticle`, `unpinParticle`, and the makers.
- `js/render.js` - line 4 doc comment and the `drawWorld` drawing loop over `world.constraints`.
- `check.mjs` - existing imports, existing blocks, the unchanged pin/unpin block at lines 187 to 201, line 1 header and the final `console.log("ok")`.
- `docs/requirements.md` - items 7 to 14 (cloth, loops, ropes, tearing, pinning, wind, walls, seeded placement and the drape check).
- `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` - binding text rules for `docs/cloth.md` and the changed doc comments.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - fast and browser-load gate requirements, port `8912` and the `toy-physics-serve` lock and server-PID rules.

**Build plan:**
1. `js/cloth.js`, `solveClothConstraints(world, iterations)` - signature unchanged. At the start of the function, before the iteration loop, remove overstretched constraints in place from the existing `world.constraints` array using `distance(constraint.a.position, constraint.b.position) > constraint.rest + world.settings.stretchLimit`. Iterate with an index over `world.constraints`, call `world.constraints.splice(index, 1)` and keep the same index on removal, otherwise advance the index. This keeps the same array object and the order of surviving constraints, checks every constraint of every kind and pinned state, and tests extension only so compression never breaks a constraint. Then run the existing iteration passes over the remaining constraints. Do not add an import (`distance` is already imported) and do not touch `makeClothPatch`, `pinParticle`, `unpinParticle`, `makeSoftBodyLoop` or `makeRope`. Update the `solveClothConstraints` doc comment to describe both actions, for example: `/** Remove every constraint whose endpoint distance exceeds its rest length plus \`world.settings.stretchLimit\` in place, then satisfy the remaining distance constraints in the world the given number of times. */`
2. `js/world.js`, `createWorld(seed, width, height)` - add `stretchLimit: 8,` to the existing `settings` object literal directly after `wind: { x: -200, y: 0 },`, so the literal reads `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: -200, y: 0 }, stretchLimit: 8 }`. Append one sentence to the `createWorld` doc comment after the `settings.wind` sentence: "`settings.stretchLimit` is the extension in pixels beyond a constraint's rest length at which the constraint breaks." Do not change `createOpeningState`, `stepWorld`, its substep order or the imports; `stepWorld` keeps calling `stepFallingBodies(world, dt)` on `plan-a`.
3. `js/render.js` - replace line 4 with exactly `/** Draw the floor, every constraint, every particle and every body. */`. Do not change `drawWorld` code, its four arguments or any other line.
4. `check.mjs` - set line 1 to `// Headless deterministic check for the opening world state, ids, outlines, the grab pull, recorded events, cloth constraints, per-kind overrides, wind, soft-body loops, ropes, seeded placement, constraint tearing, runtime pinning and cloth drape.` Append exactly four bare `{ ... }` blocks at top level, before the final `console.log("ok");`, leaving all existing code including lines 187 to 201 unchanged. The four blocks add zero top-level declarations, no imports and no functions; every name below stays inside its block. Use these blocks and assertions:
   - Default opening limit:
     ```js
     {
       const defaultWorld = createWorld(SEED, 960, 540);
       if (defaultWorld.settings.stretchLimit !== 8) throw new Error("default stretch limit is not 8");
       if (defaultWorld.constraints.length !== 225) throw new Error("opening world does not hold 225 constraints");
       for (let tick = 0; tick < 600; tick += 1) stepWorld(defaultWorld);
       if (defaultWorld.constraints.length !== 225) throw new Error("opening constraints tore under the default stretch limit");
     }
     ```
   - Runtime pin and unpin for every particle kind, through recorded events and `stepWorld`:
     ```js
     {
       for (const kind of ["cloth", "softbody", "rope"]) {
         const pinWorld = createWorld(SEED, 960, 540);
         const target = pinWorld.particles.find((particle) => particle.kind === kind && !particle.pinned);
         if (target === undefined) throw new Error(`opening state has no unpinned ${kind} particle`);
         const pinnedPosition = { ...target.position };
         recordEvent(pinWorld, { type: "pin", targetId: target.id });
         if (!target.pinned) throw new Error(`runtime pin did not pin a ${kind} particle`);
         stepWorld(pinWorld);
         if (target.position.x !== pinnedPosition.x || target.position.y !== pinnedPosition.y) {
           throw new Error(`pinned ${kind} particle moved`);
         }
         recordEvent(pinWorld, { type: "unpin", targetId: target.id });
         if (target.pinned) throw new Error(`runtime unpin did not unpin a ${kind} particle`);
         const releasedPosition = { ...target.position };
         stepWorld(pinWorld);
         if (target.position.x === releasedPosition.x && target.position.y === releasedPosition.y) {
           throw new Error(`unpinned ${kind} particle did not move`);
         }
       }
     }
     ```
   - Tearing on every constraint kind at a 200 px stretch under the default limit, and survival of a 200 px stretch under a raised limit:
     ```js
     {
       const tearWorld = createWorld(SEED, 960, 540);
       const tearList = tearWorld.constraints;
       const chosen = [];
       for (const kind of ["cloth", "softbody", "rope"]) {
         const constraint = tearWorld.constraints.find(
           (candidate) => candidate.a.kind === kind && candidate.b.kind === kind,
         );
         if (constraint === undefined) throw new Error(`opening world has no ${kind} constraint`);
         constraint.b.position.x = constraint.a.position.x + constraint.rest + 200;
         constraint.b.position.y = constraint.a.position.y;
         constraint.b.previous.x = constraint.b.position.x;
         constraint.b.previous.y = constraint.b.position.y;
         chosen.push(constraint);
       }
       stepWorld(tearWorld);
       if (tearWorld.constraints !== tearList) throw new Error("tearing replaced the constraint list");
       for (const constraint of chosen) {
         if (tearWorld.constraints.includes(constraint)) {
           throw new Error(`${constraint.a.kind} constraint did not tear at a 200 px stretch`);
         }
       }
       const raisedWorld = createWorld(SEED, 960, 540);
       raisedWorld.settings.stretchLimit = 250;
       const raisedList = raisedWorld.constraints;
       const raisedConstraint = raisedList.find(
         (candidate) => candidate.a.kind === "cloth" && candidate.b.kind === "cloth",
       );
       if (raisedConstraint === undefined) throw new Error("opening world has no cloth constraint");
       raisedConstraint.b.position.x = raisedConstraint.a.position.x + raisedConstraint.rest + 200;
       raisedConstraint.b.position.y = raisedConstraint.a.position.y;
       raisedConstraint.b.previous.x = raisedConstraint.b.position.x;
       raisedConstraint.b.previous.y = raisedConstraint.b.position.y;
       stepWorld(raisedWorld);
       if (raisedWorld.constraints !== raisedList) throw new Error("tearing replaced the constraint list");
       if (raisedWorld.constraints.length !== 225 || !raisedWorld.constraints.includes(raisedConstraint)) {
         throw new Error("a 200 px stretch tore under a raised stretch limit");
       }
     }
     ```
     The first chosen cloth constraint is the top-row edge, so both its endpoints are pinned and the block also proves pinned constraints tear.
   - Wind-free cloth drape and settle:
     ```js
     {
       const drapeWorld = createWorld(SEED, 960, 540);
       drapeWorld.settings.wind = { x: 0, y: 0 };
       for (let tick = 0; tick < 600; tick += 1) stepWorld(drapeWorld);
       const clothParticles = drapeWorld.particles.filter((particle) => particle.kind === "cloth");
       const clothConstraints = drapeWorld.constraints.filter(
         (constraint) => constraint.a.kind === "cloth" && constraint.b.kind === "cloth",
       );
       if (clothConstraints.length !== 208) throw new Error("opening cloth constraints are missing");
       for (const constraint of clothConstraints) {
         const length = distance(constraint.a.position, constraint.b.position);
         if (Math.abs(length - constraint.rest) > 0.1) {
           throw new Error("draped cloth constraint did not settle at its rest length");
         }
       }
       const settledPositions = clothParticles.map((particle) => ({ ...particle.position }));
       stepWorld(drapeWorld);
       for (let index = 0; index < clothParticles.length; index += 1) {
         const movedX = Math.abs(clothParticles[index].position.x - settledPositions[index].x);
         const movedY = Math.abs(clothParticles[index].position.y - settledPositions[index].y);
         if (movedX > 0.1 || movedY > 0.1) throw new Error("draped cloth did not settle");
       }
     }
     ```
     The stated drape tolerance is `0.1` px for both constraint length and movement over the following tick.
5. `docs/cloth.md` - create this one technical page to `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md`, covering the simulation as built with no plan or history references, no diagrams and no assets:
   - One H1 in sentence case, for example `# Cloth and soft bodies`, and a first paragraph that is one self-contained sentence of at most 30 words with no links or formatting, for example "The playground simulates particles connected by distance constraints as cloth patches, soft-body loops and ropes."
   - Fixed-step simulation: verlet particles advance in fixed ticks of 1/120 second with 2 substeps per tick. Each particle has a unique integer id, a kind, a position, a previous position and a pinned flag.
   - Settings defaults and effects: `settings.gravityY` is 900 pixels per second squared and `settings.damping` is 0.99 for unpinned particles. `settings.kinds` maps a particle kind to optional `gravityY` and `damping` values that replace the world values for that kind. `settings.constraintIterations` is 3 and sets the number of constraint solve passes per substep. `settings.wind` is `{ x: -200, y: 0 }` in pixels per second squared and accelerates every unpinned particle of every kind, with no per-kind wind override. Unpinned particles clamp to the floor and side walls; pinned particles skip integration and wall clamps.
   - Cloth: a cloth patch is a grid of `cloth` particles at a spacing with distance constraints between horizontal and vertical neighbors, each at its initial neighbor distance, and the top row pinned. The opening world holds two cloth patches of 10 columns by 6 rows at spacing 28 with origins `{ x: 120, y: 60 }` and `{ x: 120, y: 260 }`. Cloth placement is the same for every seed.
   - Soft-body loops: a soft-body loop is a closed ring of `softbody` particles around a center at a radius with particle 0 at the top, one constraint between each consecutive pair including the last to the first, rest lengths equal to the initial chord lengths, and an optional pinned top particle. The opening world holds one loop of 10 particles at radius 24 with its top particle pinned.
   - Ropes: a rope is a vertical chain of `rope` particles downward from an origin at a spacing with one constraint between each consecutive pair at a rest length equal to the spacing, with optional first-end and last-end pins. The opening world holds one rope of 8 particles at spacing 10 with the first particle pinned and the last free.
   - Seeded placement: the world seed seeds the one generator. The opening loop center is drawn from `world.rng.next()` over x 36 to 52 and y 432 to 448, and the opening rope origin is drawn over x 90 to 110 and y 420 to 440. Their placements vary with the seed, while the cloth patches and the three falling circles sit at fixed positions. The same seed reproduces tick-zero ids and positions.
   - Pinning: a particle pin sets the particle's pinned flag so it holds its current position, acts as a fixed anchor in constraints and skips integration and wall clamps. Unpinning clears the flag so the particle integrates again. Runtime pin and unpin are recorded events of types `pin` and `unpin` carrying the target particle id and apply at their recorded tick; this is the one pin path.
   - Tearing: every constraint in `world.constraints` breaks when its endpoint distance exceeds its rest length plus `settings.stretchLimit`, which defaults to 8 pixels. Tearing checks extension only, never compression, and runs at the start of every constraint solve before the solve passes. It applies to every constraint of every kind and to constraints with pinned endpoints. A broken constraint is removed from `world.constraints` in place, surviving constraints keep their order and the removed constraint is not restored or reconnected; the particles remain. The pointer grab lives in `world.grab` and is not a constraint, so tearing never touches it.
   - Do not edit `docs/requirements.md`, `README.md` or any other docs file; leave `docs-pass.md` as `None.`.

**Callers / wiring to update:**
- `js/world.js`, `createWorld` - add `settings.stretchLimit` for `solveClothConstraints` to read; existing callers (`js/main.js`, `js/app.js`) need no edit.
- `js/world.js`, `stepWorld` - unchanged; it continues to call `solveClothConstraints(world, world.settings.constraintIterations)` each substep, so tearing runs on the existing live path.
- `js/cloth.js`, `solveClothConstraints` - reads `world.settings.stretchLimit`; its only product caller is `stepWorld` in `js/world.js` and its signature is unchanged.
- `js/events.js`, `applyEvent` - already calls `pinParticle` and `unpinParticle` from `js/cloth.js` for runtime pin and unpin; no edit and no second pin path.
- `js/app.js` and `js/render.js` - read `world.constraints.length` and iterate `world.constraints`; torn constraints disappear from counters and drawing with no code edit. `js/render.js` changes only its line 4 doc comment.
- `check.mjs` - existing imports and all existing assertions stay unchanged; add the four blocks in place before `console.log("ok")`.
- `docs/cloth.md` - create the page; `docs/requirements.md` already matches the behavior and stays unchanged.

**Config / schema / migrations:**
- Adds the world setting `settings.stretchLimit` with default `8` (pixels) inside `createWorld`'s existing `settings` object literal. It is part of `settings`, saved whole with the world later; no migration, schema or loader change.
- Retained records and their named consumer/owner: none added; no logs, receipts or telemetry.

**Touched files:**
<!-- touched-files:start -->
- `js/world.js` - changed: add `stretchLimit: 8` to `createWorld`'s settings literal and one doc sentence.
- `js/cloth.js` - changed: tear overstretched constraints in place at the start of `solveClothConstraints` and update its doc comment.
- `js/render.js` - changed: replace line 4 doc comment only.
- `check.mjs` - changed: line 1 header and four bare-scoped assertion blocks, with no new imports or top-level declarations.
- `docs/cloth.md` - created: technical page on particles, cloth, soft bodies, ropes, seeded placement, pinning and tearing.
- Adds: `settings.stretchLimit` default `8` in `createWorld`; no migrations, generated files or other configuration keys.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not change `stepWorld`'s substep order or calls, and do not add solver, `contacts`, `candidatePairs`, spatial-hash or narrowphase imports or calls, `resizeWorld`, `createBaseWorld`, serialization or presets; branch `plan-a` keeps `stepFallingBodies(world, dt)` until the release merge.
- Do not change `js/vec2.js`, `js/bodies.js`, `js/events.js`, `js/app.js`, `js/main.js`, `index.html`, `style.css` or `serve.py`, and do not edit `docs/requirements.md` or `README.md`.
- Do not add imports or top-level declarations to `check.mjs`, do not add test functions, and do not alter or delete any existing assertion including the pin and unpin event block at lines 187 to 201. Keep exactly the four bare-scoped blocks.
- Do not add a second pin or unpin path: runtime pin and unpin go through `pinParticle` and `unpinParticle` by recorded event.
- Tearing removes only from `world.constraints` in place, checks extension only (`distance > rest + stretchLimit`) and never touches `world.grab`. Do not restore, reconnect or repair torn constraints, and do not add a fallback when `stretchLimit` is absent.
- No defensive edge-case machinery, no history or plan identifiers in `docs/cloth.md` or code comments, and no change to `drawWorld` code.
- Commit only the phase's repository files on branch `plan-a`; never commit plan files with Git, never squash, never commit to `main`, and never stage another agent's work.

**Tests:**
- New/changed/deleted: `check.mjs` - no test function added or deleted; adds four bare-scoped inline assertion blocks for the default opening stretch limit, runtime pin and unpin for every particle kind, tearing on every constraint kind plus raised-limit survival, and wind-free cloth drape and settle. Existing assertions stay unchanged. Functions added: 0, deleted: 0 (REPO-RULES §3a).
- Fast gate: `node check.mjs` (prints `ok`), `for file in js/*.js check.mjs; do node --check "$file" || exit 1; done` (one `node --check` per `js/` file and `check.mjs`), `python3 -m py_compile serve.py`, `git diff --check`; re-read every changed file.
- Conditional gates: Browser load is required because `js/world.js`, `js/cloth.js` and `js/render.js` change. With the `toy-physics-serve` lock held, start the server from this worktree with its own PID captured on port `8912` from `AGENT-INSTRUCTIONS/LOCAL/user-test.json`, open `http://127.0.0.1:8912/` in available browser tooling (the `playwright` CLI is installed), confirm the counters move, confirm zero console errors, and inspect a desktop-width and a phone-width screenshot. Stop only the server PID started in this session, confirm the port no longer answers with `ss -ltn` or a failing `curl`, and release the lock. Never kill by port, process name or `pkill`. Agent generation gate is not triggered (no agent or instruction files change). No other conditional gate.
- Slow gate: none.

**Acceptance test:**
- **Executor:** not required.
- Not required - automated phase gates prove acceptance.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a for `standard` are satisfied.
- [ ] `createWorld`'s settings literal carries `stretchLimit: 8` and the new doc sentence; `solveClothConstraints` removes constraints past `rest + world.settings.stretchLimit` in place at the start, on extension only, for every constraint kind and pinned state; `solveClothConstraints` doc comment matches; `js/render.js` line 4 is exactly the specified comment and drawing code is unchanged.
- [ ] `check.mjs` has line 1 naming tearing, runtime pinning and cloth drape, the four bare-scoped blocks proving each specified behavior, zero new top-level declarations, imports or functions, and all existing assertions unchanged.
- [ ] `docs/cloth.md` exists, covers every listed behavior and setting, follows `DOCUMENTATION-STYLE-GUIDE.md`, names no plan or history, and `docs/requirements.md` is unchanged; `docs-pass.md` stays `None.`.
- [ ] Fast phase gate passes; browser-load conditional gate passes at desktop and phone widths with moving counters and zero console errors; lock and server-PID cleanup confirmed.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports 0 test functions added and 0 deleted and names the four check blocks.
- [ ] No out-of-scope file changed and no merge-only work performed; branch `plan-a` still carries `stepFallingBodies` and the A3r2 contract's world and check shapes.
- [ ] Safety commit exists on branch `plan-a`.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence only when separate acceptance was required (none is required).
- [ ] On passing evidence: compress this file into `phases/done/A3-tearing-pinning-and-cloth-checks.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: the next row is `SV`, the closing survey with no phase document, which stays `ready` and is reported rather than detailed.

**Exit:** `settings.stretchLimit` defaults to `8`; every constraint in `world.constraints` tears in place past `rest + stretchLimit` at the start of `solveClothConstraints` regardless of kind or pinned state; runtime pin and unpin work for every particle kind through recorded events; the four new headless checks pass; the render doc comment is accurate; and `docs/cloth.md` describes the particle core, cloth, soft bodies, ropes, seeded placement, pinning and tearing as built.
