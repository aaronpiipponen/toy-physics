## Phase A2 - Soft bodies and ropes

**Status:** active.
**Depends on:** A1 (`phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md`) - `kind: "cloth"` on cloth particles, `settings.kinds` overrides, the second opening cloth patch and `check.mjs` assertions.
**Scope:** add one soft-body loop maker (closed particle ring with internal distance constraints), one rope maker (particle chain with pinned or free ends) and a constant wind acceleration in world settings applied to particles during integration; extend `createOpeningState` with one soft-body loop and one rope placed from `world.rng`; extend `check.mjs` with loop, rope, seeded-placement and wind assertions and adapt its A1 override check for wind.
**Gate level:** standard - bounded DOM-free simulation behavior with no durable state, security seam or configuration loader; targeted headless assertions, the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase handles one ring maker, one chain maker, wind acceleration already in world settings and deterministic opening placement. It adds no self-collision, particle-particle collision between patches or bodies, tearing, runtime pin tools, wind controls, render changes or validation of maker arguments. A soft body and rope are ordinary particles with `{ a, b, rest }` constraints solved by the existing `solveClothConstraints`; wind is added inside the existing `integrateParticles`, so no second integration loop or constraint path is added. No legacy or defensive code is deleted by this phase.

**Current state (verified):**
- `js/world.js` - `createWorld(seed, width, height)` builds `{ seed, rng, tick, width, height, nextId, grab: null, recordedEvents: [], settings: { gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {} }, particles, constraints, bodies }` and calls `createOpeningState(world)`. `integrateParticles(world, dt)` skips pinned particles, reads `settings.kinds[particle.kind]?.gravityY ?? settings.gravityY` and `?.damping ?? settings.damping`, and applies verlet velocity plus `gravityStep = gravityY * dt * dt`. `stepWorld(world)` runs two substeps in the order `integrateParticles`, `pullGrab`, `stepFallingBodies`, `solveClothConstraints(world, world.settings.constraintIterations)`, `collideParticles`, `collideBodies`, then increments `tick`. `createOpeningState(world)` calls `makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28)`, `makeClothPatch(world, { x: 120, y: 280 }, 8, 5, 28)` and three `makeFallingCircle` calls; it reads no rng values.
- `js/cloth.js` - `makeClothPatch(world, origin, columns, rows, spacing)` adds particles `{ id: world.nextId++, kind: "cloth", position, previous, pinned }` and structural constraints `{ a, b, rest }`; `pinParticle(world, particle)` sets `particle.pinned = true`; `solveClothConstraints(world, iterations)` solves every `{ a, b, rest }` in `world.constraints`.
- `js/vec2.js` - `distance(a, b)` returns Euclidean distance between plain `{ x, y }` values.
- `js/rng.js` - `createRng(seed)` returns `{ next() }`, and `world.rng` is the world's generator. No opening maker calls `next()`.
- `js/softbody.js` and `js/rope.js` do not exist.
- `js/render.js` - `drawWorld` strokes every `world.constraints` entry and fills every `world.particles` entry by position, so new particles and constraints draw without render changes; `js/app.js` and `js/main.js` read counter lengths from the world arrays, so signatures stay unchanged.
- `check.mjs` - builds two opening worlds at 960 by 540, checks unique repeatable ids and a seeded rng value, steps 600 ticks and compares positions, asserts the first pinned particle holds its position, asserts every constraint is within 2 px of its rest length, checks a `cloth` gravity override of 0 leaves cloth positions at tick zero while `settings.gravityY` stays 900, and checks outlines, grab pull and `pin`/`unpin` events. Line 6 is an unused side-effect `import "./js/cloth.js";`.

**Read first (do not invent):**
- `docs/requirements.md` items 1 to 7, 10, 12 and 14.
- `js/world.js` - `createWorld`, `createOpeningState`, `integrateParticles`, `stepWorld` as listed above.
- `js/cloth.js` - `makeClothPatch`, `pinParticle`, `solveClothConstraints`.
- `js/vec2.js` - `distance`; `js/rng.js` - `createRng`.
- `js/render.js`, `js/app.js`, `js/main.js` - existing generic drawing, counters and frame loop.
- `check.mjs` - the existing assertions and import block.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**
1. Create `js/softbody.js` with file header `// Soft-body loops and their internal distance constraints.` and export `makeSoftBodyLoop(world, center, radius, count)`:
   - For `index` from 0 to `count - 1`, angle `const angle = -Math.PI / 2 + (2 * Math.PI * index) / count`; position `{ x: center.x + radius * Math.cos(angle), y: center.y + radius * Math.sin(angle) }`; particle `{ id: world.nextId++, kind: "soft", position, previous: { ...position }, pinned: false }`; push it to `world.particles` and to a local `particles` array. Index 0 is the top particle of the loop.
   - For `index` from 0 to `count - 1`, push `{ a: particles[index], b: particles[(index + 1) % count], rest: distance(a.position, b.position) }` to `world.constraints`; this closes the ring with `count` constraints. Import `distance` from `./vec2.js`.
   - Return `particles`.
2. Create `js/rope.js` with file header `// Rope chains and their distance constraints.` and export `makeRope(world, origin, count, spacing, pinStart, pinEnd)`:
   - For `index` from 0 to `count - 1`, position `{ x: origin.x, y: origin.y + index * spacing }` (the chain runs vertically downward from `origin`); particle `{ id: world.nextId++, kind: "rope", position, previous: { ...position }, pinned: (index === 0 && pinStart) || (index === count - 1 && pinEnd) }`; push it to `world.particles` and to a local `particles` array.
   - For `index` from 0 to `count - 2`, push `{ a: particles[index], b: particles[index + 1], rest: distance(a.position, b.position) }` to `world.constraints`. Import `distance` from `./vec2.js`.
   - Return `particles`. `pinStart` and `pinEnd` are explicit booleans, so both ends can be pinned, one end pinned or both free.
3. Edit `js/world.js`:
   - Change the cloth import to `import { makeClothPatch, pinParticle, solveClothConstraints } from "./cloth.js";` and add `import { makeSoftBodyLoop } from "./softbody.js";` and `import { makeRope } from "./rope.js";`.
   - In `createWorld`, change `settings` to `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, windX: 120, windY: 0 }`. Update the `createWorld` doc comment to state that `settings.windX` and `settings.windY` are the constant wind acceleration in px/s² applied to every unpinned particle alongside gravity, that `settings.kinds` keeps the per-kind `{ gravityY, damping }` overrides, that an absent kind or field uses the world values, and that `settings` is saved with a scenario.
   - In `createOpeningState`, after the three `makeFallingCircle` calls, add exactly these seeded calls in this rng draw order:
     ```js
     const softCenter = { x: 240 + world.rng.next() * 80, y: 460 + world.rng.next() * 40 };
     const softLoop = makeSoftBodyLoop(world, softCenter, 36, 12);
     pinParticle(world, softLoop[0]);
     const ropeOrigin = { x: 40 + world.rng.next() * 50, y: 240 + world.rng.next() * 40 };
     makeRope(world, ropeOrigin, 8, 24, true, false);
     ```
     The first particle of the soft loop is its top particle, pinned through the existing `pinParticle` seam; the rope has a pinned top end and a free bottom end. Update the `createOpeningState` doc comment to name the two cloth patches, the seeded soft-body loop pinned at its top particle, the seeded rope pinned at its top end and the falling circles.
   - In `integrateParticles`, before the particle loop compute `const windStepX = world.settings.windX * dt * dt;` and `const windStepY = world.settings.windY * dt * dt;`, and inside the loop change the position updates to `particle.position.x += vx + windStepX;` and `particle.position.y += vy + gravityStep + windStepY;`. Keep the pinned skip and the per-kind `gravityY` and `damping` lookups with `??` fallbacks. Update its doc comment to mention the wind acceleration added to unpinned particles. Do not change the substep order or any function signature in `stepWorld`.
4. Edit `check.mjs`:
   - Remove the unused line `import "./js/cloth.js";` (A1 carry-over) and add `import { makeRope } from "./js/rope.js";`.
   - In the override block, after `overridden.settings.kinds.cloth = { gravityY: 0 };`, add `overridden.settings.windX = 0;` and `overridden.settings.windY = 0;`. The A1 assertion that cloth particles keep their tick zero positions after one tick then isolates the gravity override from the default wind; keep the `overridden.settings.gravityY !== 900` assertion.
   - Keep the existing pinned-particle assertion and the loop over `first.constraints` within 2 px of rest at tick 600; it now covers the 190 opening constraints (171 cloth, 12 soft-body ring, 7 rope chain).
   - Add opening structure assertions after the existing constraint tolerance loop: filter `first.particles` by `kind === "soft"` and by `kind === "rope"`; require 12 soft particles with `softParticles[0].pinned` true, and 8 rope particles with the first pinned and the last not pinned; filter `first.constraints` whose two endpoints both have kind `"soft"` and require 12 of them with every soft particle appearing as an endpoint of two, and filter those whose two endpoints both have kind `"rope"` and require 7. Throw descriptive errors naming the failed expectation.
   - Add seeded-placement assertion: build `const other = createWorld(SEED + 1, 960, 540);`, find the first `"soft"` particle and the first `"rope"` particle in `other` and in `first`, and throw if either position equals its counterpart in `first`. The existing same-seed comparisons already prove repeatability.
   - Add rope-end assertions using `makeRope` on a fresh `createWorld(SEED, 960, 540)`: call `makeRope(ropeCheck, { x: 500, y: 100 }, 4, 20, false, true)` and require 4 particles with the first unpinned and the last pinned; call `makeRope(ropeCheck, { x: 560, y: 100 }, 3, 20, false, false)` and require 3 particles with none pinned. Throw descriptive errors on mismatch.
   - Add wind direction assertions, each on a fresh world with `settings.gravityY = 0`, stepping 60 ticks and tracking the bottom soft-body particle (index 6 of the 12 soft particles, opposite the pinned top at index 0):
     - `windX = 200`, `windY = 0`: require the bottom particle's x is greater than at tick zero;
     - `windX = -200`, `windY = 0`: require its x is less than at tick zero;
     - `windX = 0`, `windY = 200`: require its y is greater than at tick zero and its x differs from tick zero by at most 0.01 px.
     Throw descriptive errors on failure.
5. Docs: no `docs/` page is created or updated in this phase. `docs/requirements.md` items 6, 7 and 10 already state the soft-body loop, rope ends and wind behavior, and `docs/cloth.md` is created in A3. No README change is required because the run command is unchanged.

**Callers / wiring to update:**
- `js/world.js` - imports `pinParticle`, `makeSoftBodyLoop` and `makeRope`; `createOpeningState` calls them; `integrateParticles` reads `settings.windX` and `settings.windY`. No other caller changes.
- `js/main.js`, `js/app.js`, `js/render.js` - no change; they already read `world.particles`, `world.constraints` and `settings` generically, and `js/main.js` passes `world` to `stepWorld` as before.
- `check.mjs` - remove the side-effect import, add the `makeRope` import and the assertions above.

**Config / schema / migrations:**
- Adds two keys to world settings: `windX` (default 120, acceleration px/s²) and `windY` (default 0, acceleration px/s²). World settings are saved whole by the scenarios side, so no separate save wiring is added.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/softbody.js` - created: `makeSoftBodyLoop` creates a closed ring of `"soft"` particles with internal distance constraints.
- `js/rope.js` - created: `makeRope` creates a vertical chain of `"rope"` particles with optional pinned ends and chain constraints.
- `js/world.js` - changed: wind settings and wind integration, opening soft-body loop and rope placed from `world.rng`, imports and doc comments.
- `check.mjs` - changed: unused cloth import removed, override check isolates wind, opening structure, seeded placement, rope-end and wind direction assertions added.
- Adds: world settings keys `windX` and `windY`.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Keep the substep order in `stepWorld` unchanged and add wind only inside `integrateParticles`. Do not edit `js/vec2.js`, `js/bodies.js`, `js/render.js`, `js/app.js`, `js/main.js`, `index.html` or `style.css`.
- Do not add a second constraint solver, particle integration loop or pin path: soft-body and rope constraints are `{ a, b, rest }` objects in `world.constraints` solved by `solveClothConstraints`; the opening soft-body pin calls `pinParticle`; `pullGrab` stays in the step and no particle path writes `world.grab`.
- All randomness comes from `world.rng` in `js/rng.js` in the stated draw order; no `Math.random` and no hardcoded opening positions for the new loop or rope.
- No build step, backend, dependency, external asset or absolute path.
- No soft-body or rope particle-particle collision, no cloth self-collision, no tearing, no wind controls, no new render colors and no `docs/cloth.md` in this phase; those belong to later phases or plans.
- No validation layer or speculative recovery for maker arguments; no second test suite and no new test function in `check.mjs`.
- Permanent comments never name a plan, a phase, history or a TODO.

**Tests:**
- Changed: `check.mjs` (one script, no new test functions; within REPO-RULES §3a) - adapts the cloth gravity-override block by zeroing wind, and adds assertions for the 12-particle soft-body ring and its 12 constraints, the 8-particle rope with pinned top/free bottom and its 7 constraints, constrained endpoints' rest tolerance over all 190 constraints at tick 600, differing opening loop/rope positions under a different seed, `makeRope` pinned-end and free-end variants, and wind direction for positive and negative `windX` and positive `windY` with zero gravity.
- Fast gate: `node check.mjs`; `node --check` on every `js/` file including the two new modules; `python3 -m py_compile serve.py`; `git diff --check`.
- Conditional gate: browser load, because `js/world.js` and new `js/` modules change the opening scene; run it once per tested revision per `AGENT-INSTRUCTIONS/LOCAL/gates.md` (own server process with captured PID on the configured port under the `toy-physics-serve` lock, desktop and phone screenshots, zero console/page errors, advanced tick, counters).
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Run the browser load gate from `AGENT-INSTRUCTIONS/LOCAL/gates.md` against the root served by `python3 serve.py --port 8912` (the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json`) while holding the `toy-physics-serve` lock, starting the server with its own captured PID and stopping only that PID after checking the port no longer listens. Open the page at desktop 1280x720 and at phone 390x844. Confirm zero console and page errors, the tick counter advances, the counters read 3 bodies, 120 particles and 190 constraints, and both cloth patches, the soft-body loop and the rope are visible on the canvas and move under wind.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `js/softbody.js` makes a closed `"soft"` particle ring with internal constraints and `js/rope.js` makes a `"rope"` chain whose ends pin or stay free according to `pinStart` and `pinEnd`.
- [ ] `settings.windX` and `settings.windY` apply as acceleration to unpinned particles in `integrateParticles`, and `createOpeningState` places one soft-body loop and one rope from `world.rng`.
- [ ] `check.mjs` passes with the adapted override check and the new structure, seeded-placement, rope-end and wind assertions, and the unused cloth side-effect import is removed.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports functions added/deleted: none added, none deleted.
- [ ] Fast phase gate and the browser load conditional gate pass; no slow gate exists.
- [ ] No `docs/` page is stale or wrong; `docs/cloth.md` is not created in this phase.
- [ ] Safety commit on branch `plan-a` and a verification receipt naming base and tested head.
- [ ] On passing evidence: compress this file into `phases/done/A2-soft-bodies-and-ropes.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** soft-body loops and ropes are made from particles with internal distance constraints, opening placement of one loop and one rope follows the world seed, wind acceleration from world settings moves unpinned particles, and the headless check and browser load gate pass with both new shapes visible in the opening scene.
