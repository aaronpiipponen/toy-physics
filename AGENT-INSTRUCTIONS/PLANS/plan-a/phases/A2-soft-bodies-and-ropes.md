## Phase A2 - Soft bodies and ropes

**Status:** active.
**Depends on:** A1 (frozen contract at `phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md`).
**Scope:** add `makeSoftBodyLoop` and `makeRope` to `js/cloth.js` with particle kinds `"softBody"` and `"rope"`; add `windX` and `windY` to world settings and apply the wind acceleration to every unpinned particle in `integrateParticles`; in `createOpeningState` add one soft-body loop pinned at its top particle and one rope with a pinned start and free end, at positions drawn from `world.rng`; extend `check.mjs` with seeded placement, soft-body loop, rope ends and wind assertions, and adapt the A1 override assertions to zero wind.
**Gate level:** standard - bounded DOM-free particle core behavior with no durable state, config or security seam; targeted headless assertions, the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase adds two particle makers, a world wind acceleration and one opening loop and rope. It does not handle tearing, stretch limits, runtime pin/unpin events, per-kind wind overrides, particle-body collision, distinct render colors or `docs/cloth.md`. Those belong to later phases and plans. No validation layer and no second constraint path is added.

**Current state (verified):**
- `js/world.js` - `createWorld(seed, width, height)` builds `settings: { gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {} }` and calls `createOpeningState(world)`. `createOpeningState` calls `makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28)`, `makeClothPatch(world, { x: 20, y: 60 }, 4, 4, 24)` and three `makeFallingCircle` calls. `integrateParticles(world, dt)` skips pinned particles, looks up `world.settings.kinds[particle.kind] ?? {}`, uses `override.gravityY ?? world.settings.gravityY` and `override.damping ?? world.settings.damping`, and updates each position by `(position - previous) * damping` on each axis with `gravityY * dt * dt` added to y. `stepWorld` runs two substeps of `integrateParticles`, `pullGrab`, `stepFallingBodies`, `solveClothConstraints(world, world.settings.constraintIterations)`, `collideParticles` and `collideBodies`, then increments `tick`.
- `js/cloth.js` - `makeClothPatch(world, origin, columns, rows, spacing)` makes cloth particles `{ id, kind: "cloth", position, previous, pinned }` and constraints `{ a, b, rest }`. `pinParticle(world, particle)` and `unpinParticle(world, particle)` set `particle.pinned`. `solveClothConstraints(world, iterations)` satisfies every constraint in `world.constraints`.
- `js/rng.js` - `createRng(seed)` returns `{ next() }`, where `next()` returns a deterministic float in `[0, 1)`. `world.rng` is created from the world seed in `createWorld`.
- `js/vec2.js` - `distance(a, b)` returns the Euclidean distance between two `{ x, y }` values.
- `js/render.js` - `drawWorld(ctx, world, width, height)` draws every constraint and every particle in `world.particles`, so soft-body and rope particles and constraints draw without a renderer change.
- `js/app.js` - `mountApp` reads `world.bodies.length`, `world.particles.length` and `world.constraints.length` for the counters.
- `js/bodies.js` - `makeFallingCircle(world, position, radius, density = 1, material = "default")` appends to `world.bodies`, not `world.particles`, so bodies stay outside wind and particle kinds.
- `check.mjs` - builds two worlds at 960 by 540 from `SEED`, checks unique and repeatable ids, steps 600 ticks and asserts identical positions, then asserts the pinned particle, every constraint length within 2 pixels of rest, a `{ cloth: { gravityY: 0 } }` override holding every particle, a `{ cloth: { gravityY: 0, damping: 0.5 } }` override moving the first unpinned particle by 0.75 in x with y unchanged, the body outline, the grab pull and the `pin` and `unpin` events.

**Read first (do not invent):**
- `docs/requirements.md` items 6, 7, 10 and 12 for the soft-body loop, rope, wind and seeded placement behavior.
- `js/world.js`, `js/cloth.js`, `js/rng.js`, `js/vec2.js`, `js/render.js`, `js/app.js`, `js/bodies.js` and `check.mjs` for the exact signatures above.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md` for the A1 frozen contract.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md`, `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` (port 8911).

**Build plan:**
1. `js/cloth.js` - update the file header to describe cloth patches, soft-body loops, ropes and distance constraint solving. Add two exported makers, keeping each particle shape `{ id, kind, position, previous, pinned }` with `id: world.nextId++`, and each constraint shape `{ a, b, rest: distance(a.position, b.position) }` pushed to `world.constraints`:
   - `export function makeSoftBodyLoop(world, center, count, radius)` appends `count` particles around `center` at angle `(index / count) * Math.PI * 2 - Math.PI / 2`, so particle `0` sits at the top `{ x: center.x, y: center.y - radius }`, each with `kind: "softBody"`, `previous: { ...position }` and `pinned: false`. It adds `count` constraints joining each particle to the next one wrapping from the last back to particle `0`, and returns the particles in loop order starting at particle `0`. It sets no pinned particle. A caller pins with `pinParticle`.
   - `export function makeRope(world, start, segments, spacing, pinStart = false, pinEnd = false)` appends `segments + 1` particles at `{ x: start.x, y: start.y + index * spacing }` for `index` from `0` to `segments`, each with `kind: "rope"`, `previous: { ...position }` and `pinned: (pinStart && index === 0) || (pinEnd && index === segments)`. It adds `segments` constraints joining particle `index` to `index + 1`, and returns the particles from the start end to the free end. It assumes `segments >= 1` and `spacing > 0` and throws no error for other inputs.
2. `js/world.js` - import `makeSoftBodyLoop`, `makeRope` and `pinParticle` from `./cloth.js` alongside `makeClothPatch` and `solveClothConstraints`. In `createWorld`, add `windX: 300` and `windY: 0` to `settings`, so wind defaults to 300 pixels per second squared along +x. In `integrateParticles`, compute `const windStepX = world.settings.windX * dt * dt;` and `const windStepY = world.settings.windY * dt * dt;` before the particle loop, then update `particle.position.x += vx + windStepX;` and `particle.position.y += vy + gravityStep + windStepY;` for each unpinned particle. Update the `integrateParticles` doc comment to state that wind adds `wind * dt * dt` to the position delta and that per-kind overrides apply to gravity and damping. In `createOpeningState`, after the two `makeClothPatch` calls and before the three `makeFallingCircle` calls, draw the placement from `world.rng.next()` and add the loop and rope:
   - `const softCenter = { x: 100 + world.rng.next() * 50, y: 280 + world.rng.next() * 30 }; const softBody = makeSoftBodyLoop(world, softCenter, 10, 22); pinParticle(world, softBody[0]);`
   - `const ropeStart = { x: 230 + world.rng.next() * 30, y: 250 + world.rng.next() * 30 }; makeRope(world, ropeStart, 8, 14, true, false);`
   Update the `createOpeningState` doc comment to name the cloth patches, soft-body loop, rope and falling circles. With `SEED = 1234` the opening world holds 95 particles, 146 constraints and 3 bodies.
3. `check.mjs` - extend the one script without adding test functions:
   - Change the header comment to cover seeded placement, the soft-body loop, rope ends and wind, and change `import "./js/cloth.js";` to `import { makeRope } from "./js/cloth.js";`.
   - After `first` and `second` are built, compare tick-zero positions of particles with `kind === "softBody"` and with `kind === "rope"` between `first` and `second` and assert they match. Build `const otherSeed = createWorld(SEED + 1, 960, 540)` and assert the soft-body positions and the rope positions each differ from `first`.
   - Build a fresh `loopWorld = createWorld(SEED, 960, 540)`. Assert it holds 10 `softBody` particles and 10 constraints whose both endpoints are `softBody` particles, that every `softBody` particle appears as an endpoint of exactly two of those constraints, and that exactly one `softBody` particle is pinned. Assert it holds 9 `rope` particles and 8 constraints whose both endpoints are `rope` particles, that the first rope particle is pinned, that the last rope particle and every middle rope particle are unpinned. Call `const endPinned = makeRope(loopWorld, { x: 600, y: 100 }, 3, 10, false, true);` and assert it returns 4 particles with the first and middle particles unpinned and the last particle pinned, and adds 3 constraints with `rest === 10`.
   - Build a fresh `windy = createWorld(SEED, 960, 540)`, set `windy.constraints = []`, `windy.settings.kinds = {}`, `windy.settings.damping = 1`, `windy.settings.gravityY = 0`, `windy.settings.windX = 120` and `windy.settings.windY = -60`. Record the position of one unpinned particle and one pinned particle, call `stepWorld(windy)`, and assert the unpinned particle moved to larger x and smaller y while the pinned particle stayed at its recorded position.
   - Adapt the two A1 override worlds: set `windX = 0` and `windY = 0` on both fresh worlds. In `weightless`, set `kinds` to `{ cloth: { gravityY: 0 }, softBody: { gravityY: 0 }, rope: { gravityY: 0 } }` so the existing every-particle position assertion covers all three kinds. In `damped`, select the moved particle with `particles.find((particle) => particle.kind === "cloth" && !particle.pinned)`, keeping the existing 0.75 and y-unchanged assertions and the world `gravityY: 900` and `damping: 0.99` checks.
4. `docs/` - no page changes in this phase. `docs/cloth.md` is created in A3, and `docs/requirements.md` already states the soft-body loop, rope, wind and seeded placement behavior.

**Callers / wiring to update:**
- `js/world.js` imports `makeSoftBodyLoop`, `makeRope` and `pinParticle` from `./cloth.js`; `createOpeningState` calls them.
- `js/render.js` already draws every particle and constraint, and `js/app.js` already counts `world.particles.length` and `world.constraints.length`, so neither changes.
- `check.mjs` imports `makeRope` and extends its assertions.
- No change to `js/main.js`, `js/app.js`, `js/render.js`, `js/vec2.js`, `js/bodies.js`, `js/events.js` or `serve.py`.

**Config / schema:**
- `world.settings` adds `windX` (default `300`) and `windY` (default `0`), accelerations in pixels per second squared added to each unpinned particle's position delta as `wind * dt * dt`, matching `gravityY`. They join the world settings saved whole by scenarios.
- Particle kinds are `"cloth"`, `"softBody"` and `"rope"`; any of them can key an override in `world.settings.kinds`.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/cloth.js` - changed: `makeSoftBodyLoop` and `makeRope`, their particle kinds and constraints, and the file header.
- `js/world.js` - changed: `settings.windX` and `settings.windY`, wind in `integrateParticles`, the seeded soft-body loop and rope in `createOpeningState`, the `pinParticle` and maker imports, and the `integrateParticles` and `createOpeningState` doc comments.
- `check.mjs` - changed: seeded placement, soft-body loop, rope ends and wind assertions, and zero wind on the two override worlds.
- Adds: `settings.windX` and `settings.windY` configuration keys.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- `js/world.js` changes stay within this scope: the wind settings keys, the wind delta and doc comment in `integrateParticles`, the opening loop and rope placement with its imports and doc comment. `js/vec2.js` is unchanged.
- Constraints stay plain `{ a, b, rest }` entries in `world.constraints` and are solved only by `solveClothConstraints`. No separate constraint list or solver path.
- Every particle keeps `id: world.nextId++` and the shape `{ id, kind, position, previous, pinned }`; kinds are exactly `"cloth"`, `"softBody"` and `"rope"`.
- The opening loop and rope positions come only from `world.rng.next()`. No `Math.random` and no fixed coordinates replacing the seeded draw.
- Wind applies to every unpinned particle, not to bodies, and has no per-kind override.
- No build step, backend, dependency, external asset or absolute path.
- Permanent comments and docs never name a plan or a phase. No `docs/cloth.md` in this phase.

**Tests:**
- Adapt `check.mjs` (one script, 0 new test functions, none deleted): seeded placement differs by seed and repeats for one seed, soft-body loop has 10 particles and 10 closed-loop constraints with one pinned particle, rope has 9 particles and 8 constraints with pinned start and free end, `makeRope` pins an end when asked, wind moves unpinned particles in the set x and y directions while leaving pinned particles fixed, and the A1 override checks run with zero wind across all three kinds.
- Fast gate: `node check.mjs`, `node --check` on each `js/` file and `check.mjs`, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because the opening scene and the particle integration changed. Agent generation gate: not triggered.
- Slow gate: none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`. Take the `toy-physics-serve` lock, serve the root on port 8911 with `python3 serve.py --port 8911`, and stop only the server PID this session started. Open the page at desktop width 1280 by 800 and at phone width 390 by 844. Confirm both cloth patches, the hanging soft-body loop and the rope below them render, the tick counter advances, the counters read 3 bodies, 95 particles and 146 constraints, and the console carries no error. Save screenshots at both widths.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `world.settings.windX` and `windY` drive wind on every unpinned particle, and bodies are unaffected.
- [ ] `makeSoftBodyLoop` builds a closed loop of `"softBody"` particles and constraints, and `makeRope` builds a `"rope"` chain with optional pinned start and end.
- [ ] The opening state holds one pinned soft-body loop and one rope from seeded positions, and `check.mjs` asserts loop, rope ends, wind and seeded placement.
- [ ] Named tests pass.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports functions added/deleted.
- [ ] Fast phase gate and the browser load gate from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` §1 pass; no slow gates.
- [ ] No `docs/` page is created or changed in this phase, and no comment refers to a plan or phase.
- [ ] Safety commit on branch `plan-a`.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence.
- [ ] On passing evidence: compress this file into `phases/done/A2-soft-bodies-and-ropes.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote A3 and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it.

**Exit:** soft-body loops and ropes simulate as particle chains with internal constraints, wind from world settings pushes particles, and the opening scene shows two cloth patches, a hanging soft-body loop and a hanging rope placed from the seed.
