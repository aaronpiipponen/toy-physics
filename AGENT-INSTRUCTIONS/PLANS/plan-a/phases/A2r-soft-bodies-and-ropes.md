## Phase A2r - Soft bodies and ropes

**Status:** active.
**Depends on:** A1 (`settings.kinds` per-kind overrides, the `kind` field on particles and `settings.constraintIterations` in the step core).
**Scope:** on branch `plan-a`, add soft-body loop and rope particle makers to `js/cloth.js`, add a wind acceleration vector to `js/world.js` `createWorld` settings, apply wind to every unpinned particle in `integrateParticles`, and place one seeded soft-body loop and one seeded rope in `createOpeningState` ahead of the three existing `makeFallingCircle` calls. Extend `check.mjs` with loop, rope and wind assertions. The branch keeps its `stepWorld` order, its `stepFallingBodies` import and its `js/vec2.js` unchanged. This phase does not add rigid-body behavior, body collision or the merged step order.
**Gate level:** standard - bounded simulation behavior in the DOM-free core with no durable state, configuration loader or security seam. Targeted headless checks plus the fast phase gate and the browser load gate bound the risk.
**Simplicity statement:** this phase adds two particle makers, one wind vector and the opening placement. It reuses the existing constraint list, `solveClothConstraints`, the `kind` field and the `settings.kinds` fallback, and adds no second solver, no new module and no validation. It does not handle soft-body or rope presets, runtime pinning controls, tearing, particle-particle collision, per-kind wind, debug drawing or scenarios. Particle-particle collision, cloth self-collision and fluid simulation stay out of the playground.

**Current state (verified):**
- `js/cloth.js` - `makeClothPatch(world, origin, columns, rows, spacing)` creates `{ id, kind: "cloth", position, previous, pinned }` particles, pins the top row and appends structural `{ a, b, rest }` constraints to `world.constraints`. `pinParticle(world, particle)`, `unpinParticle(world, particle)` and `solveClothConstraints(world, iterations)` operate on any particle and constraint in the world. The file header names cloth patches and distance constraint solving.
- `js/world.js` - the import from `./bodies.js` is `makeFallingCircle, stepFallingBodies, wakeBody`. `createWorld(seed, width, height)` builds `world` with `rng: createRng(seed)` and `settings: { gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {} }`, then calls `createOpeningState(world)`. `createOpeningState(world)` calls `makeClothPatch` twice and `makeFallingCircle` three times and does not consume `world.rng`. `integrateParticles(world, dt)` reads per-kind overrides and adds velocity and gravity to every unpinned particle. `stepWorld(world)` runs two substeps of `integrateParticles`, `pullGrab`, `stepFallingBodies`, `solveClothConstraints(world, world.settings.constraintIterations)`, `collideParticles` and `collideBodies`, then increments `tick`. The `createWorld` doc comment names `settings.kinds` but not `settings.constraintIterations` or `settings.wind`.
- `js/rng.js` - `createRng(seed)` returns `{ next() }`, a seeded generator in `[0, 1)`.
- `js/vec2.js` - `distance(a, b)` returns the Euclidean distance between two `{ x, y }` values. No other helper is needed.
- `js/render.js` - `drawWorld(ctx, world, width, height)` draws every constraint in `world.constraints` and every particle in `world.particles` generically.
- `js/app.js` - `update(world)` prints `world.tick`, `world.bodies.length`, `world.particles.length` and `world.constraints.length` in the counters.
- `js/main.js` - calls `createWorld(SEED, canvas.width, canvas.height)` and `stepWorld(world)`.
- `js/events.js` - `recordEvent` and `applyEvent` act on particles by id through `pinParticle` and `unpinParticle`.
- `check.mjs` - builds two opening worlds, asserts unique ids and identical ids across two builds, steps them 600 ticks, asserts particle and body positions are identical across the two runs, pinned particles hold their tick zero positions, every constraint length sits within 2 px of rest, and checks the circle outline, the grab pull, the pin and unpin events and the cloth gravity override. Its header names the opening world state, ids, cloth settle, per-kind overrides, outlines, the grab pull and recorded events.
- `docs/requirements.md` - items 6, 7, 10 and 12 already state soft-body loops, ropes, wind and seeded placement. `docs/cloth.md` does not exist yet and belongs to A3.

**Read first (do not invent):**
- `docs/requirements.md` items 6, 7, 10 and 12.
- `js/cloth.js` - the makers, `pinParticle`, `solveClothConstraints` and the constraint shape `{ a, b, rest }`.
- `js/world.js` - `createWorld` settings and doc comment, `createOpeningState`, `integrateParticles`, `stepWorld` and the `./bodies.js` and `./cloth.js` imports.
- `js/rng.js` - `createRng(seed)` and `world.rng.next()`.
- `js/vec2.js` - `distance(a, b)`.
- `check.mjs` - the existing assertion style and its header line.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**
1. `js/cloth.js`, file header - change the header comment to name all three makers and the solver: `// Cloth patches, soft-body loops, ropes and distance constraint solving for the world.`
2. `js/cloth.js`, add `makeSoftBodyLoop(world, center, radius, segments)`: for index `0` to `segments - 1`, compute `angle = (index / segments) * Math.PI * 2` and `position = { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius }`, create a particle `{ id: world.nextId++, kind: "soft", position, previous: { ...position }, pinned: false }`, push it to `world.particles` and collect it. Then, for every index `0` to `segments - 1`, push `{ a: particles[index], b: particles[(index + 1) % segments], rest: distance(particles[index].position, particles[(index + 1) % segments].position) }` to `world.constraints`, closing the loop from the last particle back to the first. Return the particle array. Give the maker a one-sentence doc comment naming its kind and that it returns the loop's particles.
3. `js/cloth.js`, add `makeRope(world, start, end, segments, pinStart, pinEnd)`: for index `0` to `segments`, compute `position = { x: start.x + (end.x - start.x) * index / segments, y: start.y + (end.y - start.y) * index / segments }`, create a particle `{ id: world.nextId++, kind: "rope", position, previous: { ...position }, pinned: (index === 0 && pinStart === true) || (index === segments && pinEnd === true) }`, push it to `world.particles` and collect it. Then, for every index `0` to `segments - 1`, push `{ a: particles[index], b: particles[index + 1], rest: distance(particles[index].position, particles[index + 1].position) }` to `world.constraints`. Return the particle array. Give the maker a one-sentence doc comment naming its kind, its pinned or free ends and that it returns the chain's particles.
4. `js/world.js`, `createWorld` settings and doc comment - change the `settings` object literal to `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: 120, y: 0 } }`. Extend the `createWorld` doc comment so it names `settings.constraintIterations` (the number of constraint solver passes per substep), `settings.kinds` (the existing per-kind `{ gravityY, damping }` override mapping and fallback) and `settings.wind` (a wind acceleration in pixels per second squared applied to every piece).
5. `js/world.js`, `integrateParticles(world, dt)` - read `const wind = world.settings.wind;` and add `wind.x * dt * dt` to the x position increment and `wind.y * dt * dt` to the y position increment of every unpinned particle, next to the existing velocity and gravity increments. Keep the skipped pinned branch and the per-kind gravity and damping override logic unchanged. Update its doc comment to mention wind.
6. `js/world.js`, `./cloth.js` import and `createOpeningState(world)` - extend the cloth import to `import { makeClothPatch, makeSoftBodyLoop, makeRope, solveClothConstraints } from "./cloth.js";`. Leave the `./bodies.js` import line unchanged. In `createOpeningState(world)`, after the two `makeClothPatch` calls and before the three `makeFallingCircle` calls, derive placement from `world.rng` and append one soft-body loop and one rope:
   - `const softCenter = { x: 560 + world.rng.next() * 80, y: 120 + world.rng.next() * 40 };` then `makeSoftBodyLoop(world, softCenter, 46, 12);`
   - `const ropeStart = { x: 760 + world.rng.next() * 60, y: 40 + world.rng.next() * 20 };`
   - `const ropeEnd = { x: ropeStart.x + (world.rng.next() - 0.5) * 40, y: ropeStart.y + 180 };`
   - `makeRope(world, ropeStart, ropeEnd, 12, true, false);`
   Leave the three `makeFallingCircle` calls unchanged. Update the `createOpeningState` doc comment to name the opening cloth patches, soft-body loop, rope and falling circles.
7. `check.mjs`, header and assertions - change the header sentence to include the soft-body loop, rope and wind checks. After the existing 600-tick assertions, add:
   - Soft-body loop: collect `first.particles` with `kind === "soft"` and assert there are 12. Collect constraints in `first.constraints` whose two endpoints both have kind `"soft"` and assert there are 12. Assert every soft particle appears in exactly two of those constraints and no soft particle is pinned.
   - Rope: collect `first.particles` with `kind === "rope"` and assert there are 13. Collect constraints whose two endpoints both have kind `"rope"` and assert there are 12. Assert exactly one rope particle is pinned and it is the first rope particle, and the last rope particle is not pinned.
   - Wind: build `const windWorld = createWorld(SEED, 960, 540)`, set `windWorld.settings.gravityY = 0` and `windWorld.settings.wind = { x: 200, y: 0 }`, find the first particle with `kind === "soft"`, record its tick zero position as `{ x: soft.position.x, y: soft.position.y }`, call `stepWorld(windWorld)`, and assert `soft.position.x > zero.x` and `Math.abs(soft.position.y - zero.y) <= 0.01`.
   - Adapt the existing cloth gravity override block: set `overridden.settings.wind = { x: 0, y: 0 };` before `stepWorld(overridden)` so the block still proves the gravity override alone keeps the cloth particles still.
   - The existing tick-600 assertion that every constraint in `first.constraints` sits within 2 px of its rest length applies to every constraint in the world, including the new soft-body, rope and wind-loaded cloth constraints. Keep the 2 px tolerance and do not loosen or exempt any constraint.
   - Leave the existing import lines in `check.mjs` unchanged. It already imports `createWorld`, `stepWorld`, `SEED` and `distance`.
8. Documentation pages - no `docs/` page is created, updated or deleted. `docs/requirements.md` items 6, 7, 10 and 12 already state this behavior, and `docs/cloth.md` is created by A3.

**Callers / wiring to update:**
- `js/main.js` - calls `createWorld(SEED, canvas.width, canvas.height)` and `stepWorld(world)`; no signature changes, no edit.
- `js/render.js` - draws every particle and constraint in the world generically, so soft-body and rope particles and constraints render with no change.
- `js/app.js` - reads `world.particles.length` and `world.constraints.length` generically; the counters include the new items with no change.
- `js/events.js` - pin and unpin act on any particle by id; no change.
- `js/bodies.js` - no change. The branch keeps `makeFallingCircle`, `stepFallingBodies` and `wakeBody` as they are.
- `js/vec2.js` - no change. `makeSoftBodyLoop` and `makeRope` use `distance` only.
- `check.mjs` - extends its assertions in the same script. No new import is needed because it already imports `createWorld`, `stepWorld`, `SEED` and `distance`.

**Config / schema / migrations:**
- `settings.wind` joins the world settings object as `{ x: 120, y: 0 }`, a wind acceleration in pixels per second squared. It is stored in the world's `settings`, which scenarios save whole.
- Particle kinds `"soft"` and `"rope"` join `"cloth"` and can key `settings.kinds` like any particle kind.
- No migrations or generated files.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/cloth.js` - changed: file header, `makeSoftBodyLoop` and `makeRope` makers with kinds `"soft"` and `"rope"`.
- `js/world.js` - changed: `settings.wind` and doc comment in `createWorld`, wind in `integrateParticles`, cloth import, seeded soft-body loop and rope in `createOpeningState`.
- `check.mjs` - changed: header and soft-body loop, rope and wind assertions.
- Adds: `settings.wind` configuration key; particle kinds `"soft"` and `"rope"`.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not change `stepWorld(world)`, its step order or the `./bodies.js` import `{ makeFallingCircle, stepFallingBodies, wakeBody }`. Do not import or call `stepRigidBodies` and do not edit `js/bodies.js`. The edits to `js/world.js` stay inside the `createWorld` settings and doc comment, `integrateParticles`, the `./cloth.js` import and `createOpeningState`.
- Do not edit `js/vec2.js`. The makers call the existing `distance` helper and add no vector helper.
- Do not add or change body behavior, body geometry, body collision or body materials.
- Apply wind only through `integrateParticles`, to every unpinned particle, with no second force pass and no per-kind wind override.
- All seeded placement reads `world.rng.next()`; no `Math.random` anywhere in the core. Only `createOpeningState` consumes `world.rng`, in the order the build plan gives.
- `world.grab` stays read-only input state in the step; no particle path writes it.
- No build step, backend, dependency, external asset or absolute path.
- No particle-particle collision, cloth self-collision or fluid simulation.
- No duplicate constraint solver or second particle integration path; reuse `solveClothConstraints` and the existing `world.particles` and `world.constraints` lists.
- Permanent comments never name a plan, phase or history.

**Tests:**
- New/changed/deleted: `check.mjs` - extend the one headless script with the soft-body loop (closed loop, 12 particles and 12 loop constraints, no pins), rope (13 particles, 12 chain constraints, one pinned first particle and a free last particle) and wind assertions (a `{ x: 200, y: 0 }` wind moves a free soft-body particle along x without moving it along y within 0.01), adapt the existing cloth gravity override block to zero `settings.wind` there, and keep the existing tick-600 constraint tolerance of 2 px over every constraint including the new ones. Update the `check.mjs` header sentence. 0 new test functions; the script stays one file with inline `throw new Error` assertions (REPO-RULES §3a, maximum 3 new functions).
- Fast gate: `node check.mjs`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because `js/world.js`, `js/cloth.js` and the opening scene changed.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Serve the root with `python3 serve.py --port 8912` (the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json`) while holding the `toy-physics-serve` lock, and stop only the server process started for this check by its own PID. At desktop width open the page and confirm the counters move, the console carries no error, and the scene shows the two cloth patches, the soft-body loop and the rope hanging from its pinned top and swinging sideways in the wind. At phone width confirm the page loads, the counters move and the console carries no error.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `makeSoftBodyLoop` creates a closed loop of particles with internal constraints, `makeRope` creates a pinned or free chain, and `settings.wind` applies to every unpinned particle through `integrateParticles`.
- [ ] The opening state places one soft-body loop and one rope from `world.rng`, clear of the two cloth patches and within the 960 by 540 opening world, ahead of the three unchanged `makeFallingCircle` calls.
- [ ] `stepWorld` order, its `./bodies.js` import and `js/vec2.js` are unchanged.
- [ ] `check.mjs` asserts loop, rope and wind behavior and passes.
- [ ] Test budget respected (REPO-RULES §3a): 0 new test functions; the receipt reports functions added and deleted.
- [ ] Fast phase gate and browser load gate from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` §1 pass.
- [ ] No `docs/` page is stale or wrong for this change; `docs/requirements.md` items 6, 7, 10 and 12 already state this behavior, and `docs/cloth.md` is created by A3.
- [ ] Safety commit on branch `plan-a` and a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/A2r-soft-bodies-and-ropes.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session and handles the next row after A2r.

**Exit:** soft-body loops, ropes and wind run from world settings and seeded placement on branch `plan-a`, the opening state shows two cloth patches, one soft-body loop, one swinging rope and the three unchanged falling circles, and `check.mjs` proves loop, rope and wind behavior.
