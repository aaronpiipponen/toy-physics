## Phase A2 - Soft bodies and ropes

**Status:** active.
**Depends on:** A1 (`phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md`).
**Scope:** add `makeSoftBodyLoop(world, center, count, radius)` and `makeRope(world, origin, count, spacing, pinnedStart = false, pinnedEnd = false)` to `js/cloth.js` with particle kinds `"softBody"` and `"rope"`; add `settings.wind = { x: -200, y: 0 }` to `createWorld` and apply it as acceleration to every unpinned particle in `integrateParticles`; place one pinned soft-body loop and one rope pinned at its origin in `createOpeningState` from `world.rng`, clear of the cloth patches at desktop and phone widths; adapt `check.mjs` to the default wind and prove the new members, seeded placement and wind.
**Gate level:** standard - bounded simulation behavior in the DOM-free core, no durable state, config or security seam; targeted headless checks plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase adds the two particle makers, the closed-loop and chain constraints, the wind acceleration and the opening placements. It adds no per-kind wind, no rope bending stiffness or sag model, no soft-body shape matching beyond pair constraints and no argument validation; an unsupported count or radius simply produces a malformed shape. Tearing, runtime pinning, presets and the cloth documentation belong to later phases. `solveClothConstraints` remains the one constraint pass for every constraint in `world.constraints`.

**Current state (verified):**
- `js/cloth.js` - `makeClothPatch(world, origin, columns, rows, spacing)` stamps `{ id: world.nextId++, kind: "cloth", position, previous: { ...position }, pinned: row === 0 }` on each particle, appends structural constraints `{ a, b, rest }` to `world.constraints` and returns the particles. `pinParticle(world, particle)` and `unpinParticle(world, particle)` set `particle.pinned`. `solveClothConstraints(world, iterations)` satisfies every constraint in `world.constraints`.
- `js/world.js` - `createWorld(seed, width, height)` builds `settings: { gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {} }` and calls `createOpeningState(world)` before returning. `createOpeningState(world)` adds two cloth patches at `{ x: 120, y: 60 }` and `{ x: 120, y: 260 }`, each 10 columns by 6 rows at spacing 28, and three falling circles. `integrateParticles(world, dt)` skips pinned particles and reads `settings.kinds[particle.kind]` overrides for `gravityY` and `damping` over the world values. `stepWorld(world)` runs two substeps of `integrateParticles`, `pullGrab`, `stepFallingBodies`, `solveClothConstraints(world, world.settings.constraintIterations)`, `collideParticles` and `collideBodies`, then increments `tick`.
- `js/rng.js` - `createRng(seed)` returns `{ next() }` with deterministic floats in [0, 1); `world.rng` is built in `createWorld` before `createOpeningState` runs.
- `js/render.js` - `drawWorld(ctx, world, width, height)` draws every constraint in `world.constraints` and every particle in `world.particles`, so new particle kinds render without a change.
- `check.mjs` - builds the opening state twice at 960 by 540, checks ids, steps 600 ticks and asserts identical positions, then checks the body outline, the pinned particle, every constraint within 2 px of rest, a zero-gravity `cloth` override leaving cloth particles in place while world gravity stays 900, and the grab and recorded-event behavior.

**Read first (do not invent):**
- `docs/requirements.md` items 6, 7, 10, 12 and 14.
- `js/world.js`, `js/cloth.js`, `js/rng.js`, `js/vec2.js`, `js/render.js` and `check.mjs` - the symbols above.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**
1. `js/cloth.js` - update the file header to name soft-body loops and ropes. Add `export function makeSoftBodyLoop(world, center, count, radius)` below `unpinParticle`. For each `index` from 0 to `count - 1`, compute the angle `-Math.PI / 2 + (index * 2 * Math.PI) / count` and the position `{ x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius }`, append the particle `{ id: world.nextId++, kind: "softBody", position, previous: { ...position }, pinned: false }` and collect it. Append a constraint `{ a, b, rest: distance(a.position, b.position) }` for every pair of the loop's particles (each pair once), then return the particles array. Particle 0 sits at the top of the loop. Document that `count` is at least 3.
2. `js/cloth.js` - add `export function makeRope(world, origin, count, spacing, pinnedStart = false, pinnedEnd = false)` beside `makeSoftBodyLoop`. For each `index` from 0 to `count - 1`, place the particle at `{ x: origin.x + index * spacing, y: origin.y }` with `{ id: world.nextId++, kind: "rope", position, previous: { ...position }, pinned: (index === 0 && pinnedStart) || (index === count - 1 && pinnedEnd) }`, and append a constraint between each consecutive pair `index` and `index + 1` with `rest: distance(a.position, b.position)`. Return the particles array. Pinned ends use `particle.pinned`, the field `pinParticle`, `unpinParticle` and `solveClothConstraints` read. Document that `count` is at least 2 and that the first parameter pins the particle at `origin`.
3. `js/world.js` - import `makeSoftBodyLoop`, `makeRope` and `pinParticle` from `./cloth.js`. In `createWorld`, add `wind: { x: -200, y: 0 }` to `settings`; wind is an acceleration in pixels per second squared. In `integrateParticles`, keep the pinned skip and the per-kind override reads, then add `world.settings.wind.x * dt * dt` to the x position increment and `(gravityY + world.settings.wind.y) * dt * dt` to the y position increment. Wind therefore accelerates every unpinned particle of every kind; pinned particles stay still. Update the `createWorld` and `integrateParticles` doc comments to state `settings.wind`.
4. `js/world.js` - in `createOpeningState`, after the two `makeClothPatch` calls, add the soft-body loop: `const loop = makeSoftBodyLoop(world, { x: 60 + world.rng.next() * 16, y: 100 + world.rng.next() * 20 }, 10, 28);` then `pinParticle(world, loop[0]);`. Add the rope: `makeRope(world, { x: 130 + world.rng.next() * 110, y: 420 }, 6, 20, true, false);`. Keep the two patches and the three falling circles unchanged. Update the `createOpeningState` doc comment to name the soft-body loop and rope. The ranges keep the loop (center x 60 to 76, radius 28, center y 100 to 120) left of the patches at x 120, and the rope (origin x 130 to 240, length 100, origin y 420) below the second patch at y 400 and inside a 390 px wide world; both hang from one pinned particle.
5. `js/render.js` - update the `drawWorld` doc comment to `Draw the floor, constraints, particles and bodies.` because `world.constraints` now holds soft-body and rope constraints as well as cloth constraints. Drawing is unchanged.
6. `check.mjs` - update the header sentence and delete the unused side-effect import `import "./js/cloth.js";` (`js/world.js` imports that module and it has no top-level side effects). In the zero-gravity override block, add `overridden.settings.wind = { x: 0, y: 0 };` beside `overridden.settings.kinds.cloth = { gravityY: 0 };` so that block isolates gravity from the default wind, and keep the `overridden.settings.gravityY !== 900` assertion. Add these assertions to the same script:
   - the opening `first` world has at least one `softBody` particle and one `rope` particle, and the opening rope's first particle is pinned while its last particle is unpinned;
   - `createWorld(SEED + 1, 960, 540)` gives its `softBody` and `rope` particles tick-zero positions different from the `SEED` world's, proving placement comes from the seed;
   - on a `createWorld(SEED, 960, 540)` world with `settings.gravityY = 0`, an unpinned particle's x is smaller after one `stepWorld` call than at tick zero, proving the negative x wind moves unpinned particles along its direction. The existing 600-tick determinism, pinned-particle, constraint-within-2-px, grab and recorded-event assertions keep running against the enlarged opening state and the default wind.

**Callers / wiring to update:**
- `js/world.js` `createOpeningState` - the one caller of the two new makers; it pins the loop's top particle through `pinParticle`.
- `js/main.js` - calls `createWorld` and `stepWorld`; no signature change.
- `js/render.js` - `drawWorld` doc comment updated to name constraints and bodies; drawing code unchanged.
- `js/events.js` - continues to apply `pin` and `unpin` through `pinParticle` and `unpinParticle`; no change.
- `check.mjs` - removes the unused cloth side-effect import and imports `createWorld`, `stepWorld`, `SEED` from `./js/world.js`; the adapted assertions use the existing imports.

**Config / schema / migrations:**
- `settings.wind` joins the world settings as `{ x, y }` in pixels per second squared, default `{ x: -200, y: 0 }`. The scenarios side saves `settings` whole. `settings.kinds` is unchanged.
- Retained records and their consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/cloth.js` - changed: file header, `makeSoftBodyLoop` and `makeRope`.
- `js/world.js` - changed: `settings.wind`, wind acceleration in `integrateParticles`, the opening soft-body loop and rope, doc comments.
- `js/render.js` - changed: `drawWorld` doc comment names constraints and bodies.
- `check.mjs` - changed: unused cloth import removed, wind-zeroed override block, soft-body and rope presence, rope pinned/free ends, seed-dependent placement and wind-direction assertions.
- Adds: configuration key `settings.wind` with `x` and `y`.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not change the substep call order in `stepWorld`, the `js/vec2.js` helpers or the A1 contract (`settings.constraintIterations` drives the one constraint pass, `settings.kinds` overrides per kind, and the two cloth patches stay at their origins). Step-order changes go through a coordinator resolution with the rigid-body plan.
- Every new particle carries `id: world.nextId++` and a `kind`; pinned ends use `particle.pinned` and the existing `pinParticle` seam; no second pin path.
- `solveClothConstraints` stays the one constraint pass over `world.constraints`; no separate solver for soft-body or rope constraints.
- `pullGrab` stays in the step and no particle path writes `world.grab`.
- Wind applies only to particles inside `integrateParticles`; `stepFallingBodies` and rigid bodies are unchanged.
- No build step, backend, dependency, external asset or absolute path. All randomness comes from `js/rng.js`; no `Math.random`.
- Permanent comments never name a plan or a phase. No `docs/` page is created or changed; `docs/cloth.md` belongs to A3.

**Tests:**
- New/changed/deleted: `check.mjs` (one script; no test functions): adapt the zero-gravity override block with `settings.wind = { x: 0, y: 0 }`; add the opening soft-body and rope presence and rope pinned/free end assertions, the seed-dependent placement assertion and the wind-direction assertion. No new test functions; the single script stays under the REPO-RULES §3a budget.
- Fast gate: `node check.mjs`, `node --check js/cloth.js`, `node --check js/world.js`, `node --check check.mjs`, `node --check` for the remaining `js/` files, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because `js/cloth.js`, `js/world.js` and the opening scene change. Run it at desktop 1280x720 and phone 390x844 from the local static server under the `toy-physics-serve` lock using `python3 serve.py --port 8912`.
- Slow gate: none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Serve the root on port 8912 under the `toy-physics-serve` lock, open the page at desktop 1280x720 and phone 390x844, and confirm the two cloth patches, one hanging soft-body loop and one hanging rope render inside the canvas, the readout shows 3 bodies, 136 particles and 258 constraints while the tick counter advances, the loop and rope sway in the wind without leaving the canvas, and the console carries zero errors.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `settings.wind` applies to every unpinned particle in `integrateParticles`; `makeSoftBodyLoop` adds a closed loop with a constraint between every pair of its particles and `makeRope` adds a chain with pinned or free ends selected by its arguments.
- [ ] `createOpeningState` adds one pinned soft-body loop and one rope pinned at its origin from `world.rng`, clear of both cloth patches at desktop and phone widths.
- [ ] `check.mjs` keeps its existing assertions with the override block's wind zeroed and proves soft-body and rope presence, the opening rope's pinned and free ends, seed-dependent placement and wind direction.
- [ ] Named tests pass. Test budget respected (REPO-RULES §3a); the receipt reports test functions added and deleted (0 new test functions). Any line counts are observations, not gates.
- [ ] Fast phase gate and the browser load conditional gate pass; no slow gate.
- [ ] No `docs/` page changes in this phase; `docs/requirements.md` items 6, 7, 10, 12 and 14 remain accurate and no permanent comment names a plan.
- [ ] Safety commit on branch `plan-a`.
- [ ] Revision-bound verification receipt exists; the acceptance test ran with agent evidence.
- [ ] On passing evidence: compress this file into `phases/done/A2-soft-bodies-and-ropes.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote A3 and detail it, unless the next row is the user-test phase.

**Exit:** the opening world holds two cloth patches, one hanging soft-body loop and one hanging rope; every particle integrates under gravity, wind and per-kind damping from world settings, and every constraint settles within 2 px of its rest length.
