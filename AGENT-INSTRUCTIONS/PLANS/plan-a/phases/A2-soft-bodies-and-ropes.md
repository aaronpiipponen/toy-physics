## Phase A2 - Soft bodies and ropes

**Status:** active.
**Depends on:** A1 (frozen contract in `phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md`: `kind` on particles, `settings.kinds` overrides, unchanged step order).
**Scope:** add a closed soft-body loop maker and a chain rope maker to `js/cloth.js`; add a wind force driven by `settings.wind` to particle integration; seed the opening soft body and rope placement from `world.rng`; assert soft-body, rope, seeded placement and wind behavior in `check.mjs`.
**Gate level:** standard - bounded simulation behavior in the DOM-free core, no durable state, config seam or security boundary; targeted headless checks plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase adds one loop maker, one chain maker and one world-level wind force. It does not handle tearing, runtime pin and unpin tools, soft-body pressure, particle-to-body collision, per-kind wind, cloth presets or rendering changes. Those belong to later phases and plans. Soft bodies are ring loops braced with next-but-one constraints; no second constraint list is added because every constraint is a plain `{ a, b, rest }` entry in `world.constraints`.

**Current state (verified):**
- `js/world.js` - `createWorld(seed, width, height)` builds `settings: { gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {} }`, then calls `createOpeningState(world)`. `createOpeningState(world)` calls `makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28)`, `makeClothPatch(world, { x: 120, y: 260 }, 8, 6, 28)` and three `makeFallingCircle` calls. `integrateParticles(world, dt)` skips pinned particles, reads `settings.kinds[particle.kind]` overrides for `gravityY` and `damping` with `??` fallbacks to the world values, and integrates verlet particles. `stepWorld` runs two substeps of `integrateParticles`, `pullGrab`, `stepFallingBodies`, `solveClothConstraints(world, world.settings.constraintIterations)`, `collideParticles` and `collideBodies`.
- `js/cloth.js` - `makeClothPatch(world, origin, columns, rows, spacing)` creates `kind: "cloth"` particles with `id`, `position`, `previous` and `pinned`, and pushes `{ a, b, rest }` constraints; `pinParticle(world, particle)` sets `particle.pinned = true`; `solveClothConstraints(world, iterations)` satisfies every constraint in `world.constraints`. Imports `distance` from `js/vec2.js`.
- `js/rng.js` - `createRng(seed)` returns `{ next() }` yielding values in `[0, 1)`; the world's generator is `world.rng`. No `rng.next()` call exists yet in `js/world.js`.
- `check.mjs` - builds the opening state twice at 960 by 540, steps 600 ticks, checks ids, determinism, outline, pinned particles, constraint lengths within 2 pixels of rest, the cloth gravity override with `settings.wind` absent, the grab pull and recorded events. Script-level assertions, no test functions.

**Read first (do not invent):**
- `docs/requirements.md` items 6, 7, 10 and 12, plus items 1 to 5 and 11 for the step context.
- `js/world.js`, `js/cloth.js`, `js/vec2.js`, `js/rng.js`, `js/render.js` and `check.mjs` - signatures and behavior above.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**
1. `js/cloth.js` - update the header line to cover soft-body loops and ropes, for example: `// Cloth patches, soft-body loops, ropes and distance constraint solving for the world.`
2. `js/cloth.js`, add `makeSoftBody(world, center, radius, count)`:
   - Create `count` particles at angle `(index / count) * Math.PI * 2`, `position: { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius }`, each `{ id: world.nextId++, kind: "soft", position, previous: { ...position }, pinned: false }`, pushed to `world.particles` and returned as an ordered array.
   - Push ring constraints between `particles[index]` and `particles[(index + 1) % count]`, and brace constraints between `particles[index]` and `particles[(index + 2) % count]`, for every index, each `{ a, b, rest: distance(a.position, b.position) }` into `world.constraints`. For `count` 8 that is 16 constraints.
   - Doc comment: append a closed soft-body loop of `count` particles around `center` with ring and brace constraints and return its particles.
3. `js/cloth.js`, add `makeRope(world, origin, count, spacing, pinnedStart = false, pinnedEnd = false)`:
   - Create `count` particles at `position: { x: origin.x, y: origin.y + index * spacing }`, each `{ id: world.nextId++, kind: "rope", position, previous: { ...position }, pinned: (index === 0 && pinnedStart) || (index === count - 1 && pinnedEnd) }`, pushed to `world.particles` and returned in index order.
   - Push chain constraints between `particles[index]` and `particles[index + 1]` for each consecutive pair, each `{ a, b, rest: distance(a.position, b.position) }` into `world.constraints`. For `count` 8 that is 7 constraints.
   - Doc comment: append a chain of `count` rope particles spaced downward from `origin`, pinning the start and end only when `pinnedStart` or `pinnedEnd` is true, and return its particles.
4. `js/world.js` - import `makeSoftBody`, `makeRope` and `pinParticle` from `./cloth.js` beside `makeClothPatch` and `solveClothConstraints`.
5. `js/world.js`, `createWorld` - add `wind: { direction: 0, strength: 60 }` to `settings`. `direction` is an angle in radians from +x in screen coordinates, so 0 blows right and `Math.PI / 2` blows down; `strength` is an acceleration in px/s² applied to every unpinned particle. Extend the `createWorld` doc comment to describe `settings.wind` this way.
6. `js/world.js`, `integrateParticles(world, dt)` - compute once per call `windX = Math.cos(world.settings.wind.direction) * world.settings.wind.strength * dt * dt` and `windY = Math.sin(world.settings.wind.direction) * world.settings.wind.strength * dt * dt`. In each particle's position update add `windX` to the x increment and `windY` to the y increment alongside the existing `gravityStep`. Pinned particles stay skipped. Extend the doc comment to mention the wind acceleration from `settings.wind`.
7. `js/world.js`, `createOpeningState(world)` - keep the two `makeClothPatch` calls in order and insert the seeded soft body and rope between them and the three `makeFallingCircle` calls, consuming `world.rng.next()` in this exact order:
   - `const soft = makeSoftBody(world, { x: 700 + world.rng.next() * 40, y: 120 + world.rng.next() * 40 }, 34, 8);`
   - `pinParticle(world, soft.reduce((top, particle) => (particle.position.y < top.position.y ? particle : top)));` so the top particle holds the loop in place.
   - `makeRope(world, { x: 560 + world.rng.next() * 40, y: 70 + world.rng.next() * 20 }, 8, 20, true, false);` so the rope hangs from its pinned start end and the bottom end is free.
   - Update the `createOpeningState` doc comment to name the opening cloth patches, soft body, rope and falling circles.
8. `check.mjs` - keep the existing assertions and add the soft-body, rope, seeded-placement and wind assertions below (extend the script only; add no test function).
9. `js/render.js` - update only the doc comment at the `drawWorld` declaration to cover every constraint and body kind it now draws, for example: `/** Draw the floor, constraints, particles and bodies. */` Keep the drawing code unchanged.
10. No `docs/` page changes: `docs/requirements.md` items 6, 7, 10 and 12 already state this behavior and `docs/cloth.md` belongs to A3.

**Callers / wiring to update:**
- `js/world.js` imports from `./cloth.js` gain `makeSoftBody`, `makeRope` and `pinParticle`.
- `js/render.js` iterates `world.constraints` and `world.particles`, so soft-body and rope particles and constraints draw with no change. Only its `drawWorld` doc comment changes; the drawing code stays untouched.
- `js/main.js` calls `createWorld` and `stepWorld`; no signature changes.
- `check.mjs` extends its assertions after the existing constraint settle block and updates the per-kind override block as specified below.

**Config / schema / migrations:**
- Adds `settings.wind = { direction, strength }` to the world settings; the scenarios side saves `settings` whole.
- Particle kinds `"soft"` and `"rope"` join `"cloth"` as keys `settings.kinds` can address.
- No migrations. Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/cloth.js` - changed: header, `makeSoftBody`, `makeRope`.
- `js/world.js` - changed: imports, `settings.wind`, wind in `integrateParticles`, seeded soft body and rope in `createOpeningState`, doc comments.
- `check.mjs` - changed: soft-body, rope, seeded-placement and wind assertions; zero wind in the override block; header comment.
- `js/render.js` - changed: `drawWorld` doc comment only.
- Adds: configuration key `settings.wind` and particle kinds `"soft"` and `"rope"`.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not change the step order inside `stepWorld`; wind joins the existing `integrateParticles` pass, and the `solveClothConstraints(world, world.settings.constraintIterations)` call stays in each substep.
- Soft-body and rope constraints are plain `{ a, b, rest }` entries in `world.constraints`; do not add a second constraint list.
- Pin the opening soft body's top particle through `pinParticle`; add no second pin path and have no particle path write `world.grab`.
- All randomness comes from `world.rng`; no `Math.random` in the core. Keep the opening placement formulas and rng call order above so the opening state stays deterministic.
- Do not change `js/render.js` drawing code, `style.css`, `index.html` or `js/main.js`; no build step, backend, dependency, external asset or absolute path.
- Do not implement A3 work: no tearing, no runtime pin/unpin actions, no cloth presets, no `docs/cloth.md`.
- Permanent comments never name a plan or a phase.
- No new test functions: extend `check.mjs` only.

**Tests:**
- Changed: `check.mjs` (no new test functions; REPO-RULES §3a budget 0 of 3 used):
  - Header comment names the soft body, rope, seeded placement and wind checks.
  - After the existing constraint settle block, with `soft = first.particles.filter((particle) => particle.kind === "soft")` and `rope = first.particles.filter((particle) => particle.kind === "rope")`:
    - `soft.length === 8` and `rope.length === 8`.
    - A `hasConstraint(a, b)` helper over `first.constraints` matching either endpoint order; for every `index` from 0 to 7 assert `hasConstraint(soft[index], soft[(index + 1) % 8])` (closed loop) and `hasConstraint(soft[index], soft[(index + 2) % 8])` (brace).
    - For every `index` from 0 to 6 assert `hasConstraint(rope[index], rope[index + 1])` (chain).
    - Exactly one soft-body particle is pinned; `rope[0].pinned` is true and every later rope particle is unpinned.
  - Seeded placement: build `otherSeed = createWorld(SEED + 1, 960, 540)`, collect the indices of `first.particles` whose kind is `"soft"` or `"rope"`, and assert at least one of those particles' tick zero position in `start.particles` differs from `otherSeed.particles[index].position`. (`start` already holds `first`'s tick zero positions captured before the 600-tick loop.)
  - Wind: in each iteration of `[[0, "x", "y"], [Math.PI / 2, "y", "x"]]`, measure wind on free particles with `settings.gravityY = 0` and `world.constraints = []` so the constraint solver does not mix its projections into the measurement. A small helper builds `createWorld(SEED, 960, 540)`, sets those settings and `settings.wind = { direction, strength }`, takes `before = snapshot(world)`, calls `stepWorld(world)` and returns each unpinned particle's `position` delta. For each direction, compare a world at `strength` 1000 with one at 2000: every unpinned particle moved along `axis` by the same positive delta within 1e-9 (the two worlds' per-particle deltas; the 2000 world's delta is twice the 1000 world's within 1e-9) and its `position[otherAxis]` delta stays below 1e-9. Pinned particles are skipped. (Verified on a scratch build: all particles share one axis delta, the 2000 delta doubles the 1000 delta, and the cross-axis delta is 0.)
  - Existing per-kind override block: after setting `overridden.settings.kinds.cloth = { gravityY: 0 }`, add `overridden.settings.wind = { direction: 0, strength: 0 }` so the zero-gravity cloth assertion holds with the opening world's wind; the rest of that block stays unchanged.
  - The existing 600-tick determinism and constraint settle assertions now also cover the soft-body and rope constraints; both hold with the opening wind of 60 (verified: maximum stretch stays well under 2 pixels).
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because the opening scene gains a soft body and rope.
- Slow gate: none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Take the `toy-physics-serve` lock, serve the root with `python3 serve.py --port <port>` using the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json`, open the page at desktop width and at phone width, and confirm: two cloth patches, one round soft-body loop and one hanging rope render; the `#counter-particles` readout shows 124 and the `#counter-constraints` readout shows 209; the tick counter advances; the console carries zero errors. Stop only the server process started in this session and confirm the port no longer listens before releasing the lock.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `makeSoftBody` builds a closed loop with ring and brace constraints, and `makeRope` builds a chain with configurable pinned or free ends.
- [ ] `settings.wind` applies its direction and strength to unpinned particles in `integrateParticles`; per-kind overrides and the step order are unchanged.
- [ ] The opening state carries one seeded soft body hanging from its pinned top particle and one seeded rope hanging from its pinned start end.
- [ ] Named tests pass, including the extended `check.mjs` assertions.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports 0 test functions added and 0 deleted.
- [ ] Fast phase gate and the browser load conditional gate pass; no docs page is stale (`docs/requirements.md` already states items 6, 7, 10 and 12).
- [ ] Safety commit on branch `plan-a` and a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/A2-soft-bodies-and-ropes.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote and detail the next phase.

**Exit:** soft-body loops and ropes simulate from seeded placement, wind from world settings pushes unpinned particles in its direction and strength, and the opening state shows a hanging soft body and rope settling and swinging.
