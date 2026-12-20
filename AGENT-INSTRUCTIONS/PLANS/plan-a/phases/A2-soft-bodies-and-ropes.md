## Phase A2 - Soft bodies and ropes

**Status:** active.
**Depends on:** A1 (`settings.kinds` per-kind overrides and the `kind` field on particles in the step core).
**Scope:** add a soft-body loop maker and a rope maker to `js/cloth.js` that build particles with internal distance constraints; add a wind vector in world settings that particle integration applies to every particle; place one soft-body loop and one rope in the opening state at positions derived from the world seed through `world.rng`; extend `check.mjs` with loop, rope and wind assertions.
**Gate level:** standard - bounded simulation behavior in the DOM-free core with no durable state, configuration loader or security seam; targeted headless checks plus the fast phase gate and the browser load gate bound the risk.
**Simplicity statement:** this phase adds two particle makers, a wind vector and the opening placement. It reuses the existing constraint list, `solveClothConstraints`, the `kind` field and the `settings.kinds` fallback, and adds no second solver, no new module and no validation. It does not handle soft-body or rope presets, runtime pinning controls, tearing, collision between particles, per-kind wind, debug drawing or scenarios. Particle-particle collision and fluid simulation stay out of the playground.

**Current state (verified):**
- `js/cloth.js` - `makeClothPatch(world, origin, columns, rows, spacing)` creates `{ id, kind: "cloth", position, previous, pinned }` particles, pins the top row and appends structural `{ a, b, rest }` constraints to `world.constraints`. `pinParticle(world, particle)`, `unpinParticle(world, particle)` and `solveClothConstraints(world, iterations)` operate on any particle and constraint in the world.
- `js/world.js` - `createWorld(seed, width, height)` builds `world` with `rng: createRng(seed)` and `settings: { gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {} }`, then calls `createOpeningState(world)`. `createOpeningState(world)` calls `makeClothPatch` twice and `makeFallingCircle` three times and does not consume `world.rng`. `integrateParticles(world, dt)` reads per-kind overrides and adds velocity and gravity to every unpinned particle. `stepWorld(world)` runs two substeps of integration, grab pull, falling bodies, constraints and clamps.
- `js/rng.js` - `createRng(seed)` returns `{ next() }`, a seeded generator in `[0, 1)`.
- `js/vec2.js` - `distance(a, b)` returns the Euclidean distance between two `{ x, y }` values.
- `js/render.js` - `drawWorld(ctx, world, width, height)` draws every constraint in `world.constraints` and every particle in `world.particles` generically.
- `js/app.js` - `update(world)` prints `world.particles.length` and `world.constraints.length` in the particle and constraint counters.
- `check.mjs` - builds two opening worlds, steps them 600 ticks, asserts identical positions, pinned positions, constraint lengths within 2 px of rest, the outline, the grab pull, the pin and unpin events, and the cloth gravity override.

**Read first (do not invent):**
- `docs/requirements.md` items 6, 7, 10 and 12.
- `js/cloth.js` - the makers, `pinParticle`, `solveClothConstraints` and the constraint shape `{ a, b, rest }`.
- `js/world.js` - `createWorld` settings, `createOpeningState`, `integrateParticles` and `stepWorld`.
- `js/rng.js` - `createRng(seed)` and `world.rng.next()`.
- `check.mjs` - the existing assertion style.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**
1. `js/cloth.js` - add `makeSoftBodyLoop(world, center, radius, segments)`: for index `0` to `segments - 1`, compute `angle = (index / segments) * Math.PI * 2` and `position = { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius }`, create a particle `{ id: world.nextId++, kind: "soft", position, previous: { ...position }, pinned: false }`, push it to `world.particles` and collect it. Then, for every index `0` to `segments - 1`, push `{ a: particles[index], b: particles[(index + 1) % segments], rest: distance(a.position, b.position) }` to `world.constraints`, closing the loop from the last particle back to the first. Return the particle array.
2. `js/cloth.js` - add `makeRope(world, start, end, segments, pinStart, pinEnd)`: for index `0` to `segments`, compute `position = { x: start.x + (end.x - start.x) * index / segments, y: start.y + (end.y - start.y) * index / segments }`, create a particle `{ id: world.nextId++, kind: "rope", position, previous: { ...position }, pinned: (index === 0 && pinStart === true) || (index === segments && pinEnd === true) }`, push it to `world.particles` and collect it. Then, for every index `0` to `segments - 1`, push `{ a: particles[index], b: particles[index + 1], rest: distance(a.position, b.position) }` to `world.constraints`. Return the particle array. Each maker gets a one-sentence doc comment naming its kind and what it returns.
3. `js/world.js` - in `createWorld`, add `wind: { x: 120, y: 0 }` to `settings`; extend the `createWorld` doc comment to state that `settings.wind` is a wind acceleration in pixels per second squared applied to every particle.
4. `js/world.js` - in `integrateParticles`, read `const wind = world.settings.wind;` and add `wind.x * dt * dt` to the position x increment and `wind.y * dt * dt` to the position y increment of every unpinned particle; update its doc comment to mention wind.
5. `js/world.js` - extend the import from `./cloth.js` with `makeSoftBodyLoop` and `makeRope`. In `createOpeningState(world)`, derive placement from `world.rng` and append one soft-body loop and one rope before the three falling circles:
   - `const softCenter = { x: 560 + world.rng.next() * 80, y: 120 + world.rng.next() * 40 };` then `makeSoftBodyLoop(world, softCenter, 46, 12);`
   - `const ropeStart = { x: 760 + world.rng.next() * 60, y: 40 + world.rng.next() * 20 };`
   - `const ropeEnd = { x: ropeStart.x + (world.rng.next() - 0.5) * 40, y: ropeStart.y + 180 };`
   - `makeRope(world, ropeStart, ropeEnd, 12, true, false);`
   Update the `createOpeningState` doc comment to name the opening cloth patches, soft-body loop, rope and falling circles.
6. `check.mjs` - after the existing 600-tick assertions, add:
   - Soft-body loop: collect `first.particles` with `kind === "soft"` and assert there are 12; collect constraints whose two endpoints both have kind `"soft"` and assert there are 12; assert every soft particle appears in exactly two of those constraints and no soft particle is pinned.
   - Rope: collect `first.particles` with `kind === "rope"` and assert there are 13; collect constraints whose two endpoints both have kind `"rope"` and assert there are 12; assert exactly one rope particle is pinned and it is the first one, and the last rope particle is not pinned.
   - Wind: build `const windWorld = createWorld(SEED, 960, 540)`, set `windWorld.settings.gravityY = 0` and `windWorld.settings.wind = { x: 200, y: 0 }`, record the first particle with `kind === "soft"` at its tick zero position, call `stepWorld(windWorld)`, and assert that particle's `position.x` is greater than its tick zero x and its `position.y` is within 0.01 of its tick zero y.
   - Adapt the existing assertion blocks that the new wind touches: in the existing cloth gravity override block, set `overridden.settings.wind = { x: 0, y: 0 }` before `stepWorld(overridden)` so the block still proves the gravity override alone keeps the cloth particles still. The existing tick-600 assertion that every constraint in `first.constraints` sits within 2 px of its rest length applies to every constraint in the world, including the new soft-body, rope and wind-loaded cloth constraints; keep the 2 px tolerance and do not loosen or exempt any constraint.
   - In the `Callers / wiring` note, leave the existing import lines in `check.mjs` unchanged (`createWorld`, `stepWorld`, `SEED`, `distance` and the rest are already imported).

**Callers / wiring to update:**
- `js/main.js` calls `createWorld(SEED, canvas.width, canvas.height)` and `stepWorld(world)`; no signature changes, no edit.
- `js/render.js` draws every particle and constraint in the world generically, so soft-body and rope particles and constraints render with no change.
- `js/app.js` reads `world.particles.length` and `world.constraints.length` generically; the counters include the new items with no change.
- `js/events.js` pin and unpin act on any particle by id; no change.
- `check.mjs` extends its assertions in the same script; no new import is needed because it already imports `createWorld`, `stepWorld` and `SEED` from `js/world.js` and `distance` from `js/vec2.js`. Leave the existing import lines as they are.

**Config / schema:**
- `settings.wind` joins the world settings object as `{ x: 120, y: 0 }`, a wind acceleration in pixels per second squared. It is stored in the world's `settings`, which scenarios save whole.
- Particle kinds `"soft"` and `"rope"` join `"cloth"` and can key `settings.kinds` like any particle kind.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/cloth.js` - changed: `makeSoftBodyLoop` and `makeRope` makers with kinds `"soft"` and `"rope"`.
- `js/world.js` - changed: `settings.wind`, wind in `integrateParticles`, seeded soft-body loop and rope in `createOpeningState`.
- `check.mjs` - changed: soft-body loop, rope and wind assertions.
- Adds: `settings.wind` configuration key; particle kinds `"soft"` and `"rope"`.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not change the step order in `stepWorld` and do not edit `js/vec2.js`. The edits to `js/world.js` stay inside `createWorld` settings, `integrateParticles` and `createOpeningState`, the seams A1 established.
- Apply wind only through `integrateParticles`, to every unpinned particle, with no second force pass and no per-kind wind override.
- All seeded placement reads `world.rng.next()`; no `Math.random` anywhere in the core.
- `world.grab` stays read-only input state in the step; no particle path writes it.
- No build step, backend, dependency, external asset or absolute path.
- No particle-particle collision, cloth self-collision or fluid simulation.
- No duplicate constraint solver or second particle integration path; reuse `solveClothConstraints` and the existing `world.particles` and `world.constraints` lists.
- Permanent comments never name a plan, phase or history.

**Tests:**
- New/changed/deleted: `check.mjs` - extend the one headless script with the soft-body loop (closed loop, 12 particles and 12 loop constraints, no pins), rope (13 particles, 12 chain constraints, one pinned first particle and a free last particle) and wind assertions (a `{ x: 200, y: 0 }` wind moves a free soft-body particle along x without moving it along y within 0.01), adapt the existing cloth gravity override block to zero `settings.wind` there, and keep the existing tick-600 constraint tolerance of 2 px over every constraint including the new ones. 0 new test functions; the script stays one file with inline `throw new Error` assertions (REPO-RULES §3a, maximum 3 new functions).
- Fast gate: `node check.mjs`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because `js/world.js`, `js/cloth.js` and the opening scene changed.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Serve the root with `python3 serve.py --port 8912` (the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json`) while holding the `toy-physics-serve` lock. At desktop width open the page and confirm the counters move, the console carries no error, and the scene shows the two cloth patches, the soft-body loop and the rope hanging from its pinned top and swinging sideways in the wind. At phone width confirm the page loads, the counters move and the console carries no error.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `makeSoftBodyLoop` creates a closed loop of particles with internal constraints, `makeRope` creates a pinned or free chain, and `settings.wind` applies to every particle through `integrateParticles`.
- [ ] The opening state places one soft-body loop and one rope from `world.rng`, clear of the two cloth patches and within the 960 by 540 opening world.
- [ ] `check.mjs` asserts loop, rope and wind behavior and passes.
- [ ] Test budget respected (REPO-RULES §3a): 0 new test functions; the receipt reports functions added and deleted.
- [ ] Fast phase gate and browser load gate from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` §1 pass.
- [ ] No `docs/` page is stale or wrong for this change; `docs/requirements.md` items 6, 7, 10 and 12 already state this behavior, and `docs/cloth.md` is created by A3.
- [ ] Safety commit on branch `plan-a` and a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/A2-soft-bodies-and-ropes.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` promotes A3 and details it in the same session.

**Exit:** soft-body loops, ropes and wind run from world settings and seeded placement, the opening state shows two cloth patches, one soft-body loop and one swinging rope, and `check.mjs` proves loop, rope and wind behavior.
