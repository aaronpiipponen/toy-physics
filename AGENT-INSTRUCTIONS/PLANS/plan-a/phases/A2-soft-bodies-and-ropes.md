## Phase A2 - Soft bodies and ropes

**Status:** active.
**Depends on:** A1 (`phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md`): particle `kind`, `settings.kinds` overrides, the constraint pass driven by `settings.constraintIterations` and the constraint/pin seams in `js/cloth.js`.
**Scope:** add a soft-body loop maker and a rope maker to `js/cloth.js` (particle kinds `"soft"` and `"rope"`, internal distance constraints in `world.constraints`, ropes with pinned or free ends); add `settings.wind` (`{ x, y }`) to the world and apply it to every unpinned particle in `integrateParticles`; add one seeded soft body and one seeded rope to `createOpeningState`; extend `check.mjs` with seeded placement, loop/chain structure and wind assertions (requirements 6, 7, 10 and 12).
**Gate level:** standard - bounded simulation behavior in the DOM-free core with no durable state, config or security seam; targeted headless checks plus the fast gate and the browser load gate bound the risk, and the new opening scene changes what the page draws.
**Simplicity statement:** this phase adds one loop maker, one chain maker, a wind acceleration setting and their opening placement. It reuses `pinParticle`, `world.constraints` and `solveClothConstraints`; it adds no second constraint list, solver or pin path, and no validation layer. It does not handle tearing, runtime pin/unpin, cloth presets, `docs/cloth.md` (A3), particle-body collision, self-collision, fluid, debug drawing or wind controls (later plans). Makers assume sensible arguments (soft body `count >= 3`, rope `count >= 1`, positive spacing) and raise no custom error for them.

**Current state (verified):**
- `js/world.js` - `createWorld(seed, width, height)` builds `{ seed, rng, tick, width, height, nextId, grab: null, recordedEvents: [], settings: { gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {} }, particles, constraints, bodies }` and calls `createOpeningState(world)` before returning. `createOpeningState(world)` calls `makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28)`, `makeClothPatch(world, { x: 120, y: 300 }, 10, 6, 28)` and three `makeFallingCircle` calls at `{ x: 200, y: 80 }` radius 18, `{ x: 320, y: 40 }` radius 14 and `{ x: 420, y: 120 }` radius 22. `integrateParticles(world, dt)` (lines 62 to 76) skips pinned particles and applies `overrides?.gravityY ?? world.settings.gravityY` and `overrides?.damping ?? world.settings.damping` per particle with Verlet velocity `(position - previous) * damping` and `position.y += vy + gravityStep`.
- `js/world.js` - `stepWorld(world)` (lines 138 to 149) runs two substeps of `integrateParticles`, `pullGrab`, `stepFallingBodies`, `solveClothConstraints(world, world.settings.constraintIterations)`, `collideParticles` and `collideBodies`, then increments `tick`.
- `js/cloth.js` - module header names cloth patches and distance constraint solving. `makeClothPatch(world, origin, columns, rows, spacing)` stamps `id: world.nextId++`, `kind: "cloth"`, `position`, `previous` and `pinned`, appends structural constraints `{ a, b, rest }` to `world.constraints` and returns the particles. `pinParticle(world, particle)` and `unpinParticle(world, particle)` set `particle.pinned`. `solveClothConstraints(world, iterations)` satisfies every constraint in `world.constraints` in place, skipping or moving only the unpinned endpoint of a pinned pair.
- `js/vec2.js` - `distance(a, b)` returns the Euclidean distance between plain `{ x, y }` values.
- `js/rng.js` - `createRng(seed)` returns `{ next() }` returning a value in `[0, 1)` from the one seeded generator; `world.rng` is that generator for the world seed.
- `check.mjs` - imports `./js/cloth.js` for its side effect only, builds the opening world twice at 960 by 540, checks unique and repeatable ids, steps 600 ticks and asserts identical positions, pinned particles stay at tick zero, every constraint stays within 2 pixels of its rest length, every opening particle carries `kind: "cloth"` and a `{ cloth: { gravityY: 0 } }` override holds cloth particles at tick zero, then checks the outline, grab pull and recorded events.

**Read first (do not invent):**
- `docs/requirements.md` items 6, 7, 10 and 12 (soft-body loop, rope ends, wind and seeded placement).
- `js/world.js` - `createWorld`, `createOpeningState`, `integrateParticles`, `stepWorld` above.
- `js/cloth.js` - `makeClothPatch`, `pinParticle`, `unpinParticle`, `solveClothConstraints` above.
- `js/vec2.js` - `distance`; `js/rng.js` - `createRng`; `check.mjs` - the whole script.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**
1. `js/cloth.js` - add `makeSoftBody(world, center, radius, count)` and `makeRope(world, origin, count, spacing, pinStart = false, pinEnd = false)`, both returning the particles they append. Change the module header sentence to cover cloth, soft-body and rope particles and constraint solving (one sentence, present tense). Keep every existing signature unchanged.
   - `makeSoftBody` places `count` particles at `angle = -Math.PI / 2 + (index / count) * Math.PI * 2` around `center` at `radius`, so index 0 is the top particle. For each index, build `const position = { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius };` and then the particle `{ id: world.nextId++, kind: "soft", position, previous: { ...position }, pinned: false }`, matching `makeClothPatch`'s local `position` variable. Push to `world.particles`. Add one constraint `{ a: particles[index], b: particles[(index + 1) % count], rest: distance(a.position, b.position) }` per index to `world.constraints`, closing the loop from the last particle to index 0. Return the particles in loop order (top first).
   - `makeRope` places `count` particles straight down at `{ x: origin.x, y: origin.y + index * spacing }`. Each particle is `{ id: world.nextId++, kind: "rope", position, previous: { ...position }, pinned: (index === 0 && pinStart) || (index === count - 1 && pinEnd) }`. Push to `world.particles`. Add one constraint `{ a: particles[index], b: particles[index + 1], rest: distance(a.position, b.position) }` for each adjacent pair to `world.constraints`, so the chain has `count - 1` constraints. Return the particles in chain order from `origin` downward.
   - Doc comments on both makers state the kind, order, pins and constraint closure; no plan or phase names.
2. `js/world.js` - in `createWorld`, add `wind: { x: 300, y: 0 }` to `settings` and document `settings.wind` in the `createWorld` doc comment as the wind acceleration `{ x, y }` in world units per second squared applied to unpinned particles. In `integrateParticles`, compute `const windX = world.settings.wind.x * dt * dt;` and `const windY = world.settings.wind.y * dt * dt;` before the loop and add them to the position updates: `particle.position.x += vx + windX;` and `particle.position.y += vy + gravityStep + windY;`. Update the `integrateParticles` doc comment to mention wind. Leave `stepWorld` and the body step order untouched.
3. `js/world.js` - in `createOpeningState`, after the three `makeFallingCircle` calls, place the seeded soft body and rope:
   - `const softCenter = { x: world.width * 0.25 + world.rng.next() * 40, y: 480 + world.rng.next() * 10 };`
   - `const softBody = makeSoftBody(world, softCenter, 16, 8);`
   - `pinParticle(world, softBody[0]);` (index 0 is the top particle, so the loop hangs from it)
   - `const ropeOrigin = { x: 40 + world.rng.next() * 30, y: 450 + world.rng.next() * 10 };`
   - `makeRope(world, ropeOrigin, 6, 10, true, false);` (start end pinned, bottom end free).
   Import `makeSoftBody`, `makeRope` and `pinParticle` from `./cloth.js`. Do not move or alter the existing two patches and three circles, so their ids and positions stay as they are. Update the `createOpeningState` doc comment to name the soft body and rope.
4. `check.mjs` - replace the side-effect import of `./js/cloth.js` with `import { makeRope } from "./js/cloth.js";` (keep any other import the assertions need; use `makeRope` only) and add the assertions below, keeping the existing checks besides the cloth-kind change.
   - `seeded placement`: before the 600-tick loop, capture the JSON of soft and rope particle `[kind, position.x, position.y]` from `first`; assert `first` contains at least one `"soft"` and one `"rope"` particle, that `second` at tick zero has the same string, and that `createWorld(SEED + 1, 960, 540)` has a different string.
   - The existing `pinnedAtStart` check already includes the pinned soft-body top particle and the pinned rope start; keep it unchanged.
   - `cloth kind override`: change the cloth-particle assertion to check that the opening world carries all three kinds `"cloth"`, `"soft"` and `"rope"`, set `overridden.settings.wind = { x: 0, y: 0 }` beside `overridden.settings.kinds = { cloth: { gravityY: 0 } }`, and keep the tick-zero position assertion for the cloth particles only.
   - `soft-body loop and ropes`: on `first`, filter the soft particles and the constraints whose two endpoints are those soft particles; assert the constraint count equals the soft particle count, every soft particle appears in exactly two of those constraints, and both endpoints of each are soft particles (a closed loop with internal constraints). Filter the rope particles; assert the rope has at least two particles, particle 0 is pinned, the last particle is not pinned, and the constraints between rope particles number `count - 1`, pairing each particle with the next. On a fresh world, call `makeRope(world, { x: 700, y: 100 }, 4, 12)` and assert all four particles carry kind `"rope"`, are unpinned and have three consecutive chain constraints; call `makeRope(world, { x: 800, y: 100 }, 3, 12, false, true)` and assert the first particle is unpinned and the last is pinned.
   - `wind`: create a fresh world as `const windy = createWorld(SEED, 960, 540);`, set `windy.settings.kinds = { rope: { gravityY: 0 } }` and `windy.settings.wind = { x: 0, y: 0 }`, and add a free rope `const drifting = makeRope(windy, { x: 700, y: 200 }, 3, 10);`. Capture the positions of `drifting`, call `stepWorld(windy)` once and assert every rope particle stays at its start position. Then set `windy.settings.wind = { x: 300, y: 150 }`, call `stepWorld(windy)` once more and assert every rope particle has `position.x > start.x` and `position.y > start.y`. Add no helper test functions.
5. No `docs/` page changes: `docs/requirements.md` items 6, 7, 10 and 12 already state the behavior, and `docs/cloth.md` is created in A3. Update the changed source comments as above.

**Callers / wiring to update:**
- `js/world.js` imports: add `pinParticle`, `makeSoftBody` and `makeRope` from `./cloth.js`; `createOpeningState` calls them. `stepWorld` keeps its existing shape and `js/main.js` needs no change.
- `js/render.js` draws every particle and constraint through `world.particles` and `world.constraints`; no edit.
- `check.mjs` imports `makeRope` from `./js/cloth.js` and extends the single script.

**Config / schema / migrations:**
- Adds `settings.wind` (`{ x: 300, y: 0 }` default) on the world settings, saved whole with `settings` by the scenarios side.
- Particle kinds join the existing `kind` field: `"cloth"` (existing), `"soft"` and `"rope"`.
- No migration or generated file. Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/cloth.js` - changed: add `makeSoftBody` and `makeRope`, update the module header.
- `js/world.js` - changed: add `settings.wind`, apply wind in `integrateParticles`, add the seeded opening soft body and rope through `makeSoftBody`, `makeRope` and `pinParticle`.
- `check.mjs` - changed: import `makeRope`, adapt the cloth-kind assertion and add seeded placement, loop/chain structure and wind assertions.
- Adds: configuration key `settings.wind` (`{ x, y }`); particle kinds `"soft"` and `"rope"`.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- No build step, backend, dependency, external asset or absolute path; serve the root with relative paths.
- All randomness comes from `js/rng.js` under the world seed; the opening soft body and rope positions draw only from `world.rng.next()` in `createOpeningState`; no `Math.random`, no Date or time in placement.
- Keep `world.constraints` as the one constraint list and `solveClothConstraints` as the one solver: the soft-body loop and rope constraints are `{ a, b, rest }` entries there. Do not add a second solver, constraint list or parallel constraint type.
- Pin only through `pinParticle`/`unpinParticle`; set `pinned` on the rope particles only as specified so the seam holds. Do not write `world.grab`; keep the `pullGrab` call in `stepWorld`.
- `js/world.js` edits stay limited to the `settings.wind` field and its doc comment, the wind term in `integrateParticles` and its doc comment, and the `createOpeningState` additions/doc comment. Do not reorder steps in `stepWorld`, change the body step, or edit `js/vec2.js`.
- Do not edit `index.html`, `style.css`, `js/main.js`, `js/render.js` or `js/app.js`.
- Permanent comments and docs never name a plan or phase and state current behavior only; no history, no TODO, no placeholder.

**Tests:**
- New/changed/deleted: `check.mjs` - adapt the existing single headless check script (no test functions added; 0 new test functions against the REPO-RULES §3a cap): seeded soft/rope placement differs by seed and is repeatable, the soft-body loop is a closed constraint ring, ropes carry pinned or free ends with chain constraints, the cloth gravity override isolates wind, and wind moves unoverridden rope particles along its configured direction while zero wind leaves them still.
- Fast gate: `node check.mjs`, `node --check` per changed/current `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because the opening scene changes and the page, a `js/` module and the simulation core changed - run the browser-load gate as `AGENT-INSTRUCTIONS/LOCAL/gates.md` states at the configured port under `toy-physics-serve` (the implementer is the single execution owner) and confirm counters move, zero console errors, and the two cloth patches plus the hanging soft body and rope render at desktop and phone width.
- Slow gate: none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Run the browser-load gate from `AGENT-INSTRUCTIONS/LOCAL/gates.md`: serve the root with `python3 serve.py --port 8911` under the `toy-physics-serve` lock, open the page at desktop width and at phone width, and confirm the tick advances, the particle and constraint counters include the soft body and rope, both cloth patches render, the soft body and rope hang below the patches, and the console has zero errors. Stop only the server started in this session and confirm the port is free.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `settings.wind` applies to every unpinned particle in `integrateParticles` and the opening state places one seeded soft body and one seeded rope through `makeSoftBody` and `makeRope`.
- [ ] The soft-body loop is a closed ring of internal constraints, ropes carry pinned or free ends, and `pinParticle` remains the only pin path.
- [ ] Named checks pass and the browser load shows the two cloth patches, the soft body and the rope at desktop and phone width.
- [ ] No `docs/` page is stale or wrong; `docs/requirements.md` matches items 6, 7, 10 and 12 and no plan or phase name appears in permanent comments.
- [ ] Test budget respected (REPO-RULES §3a); the receipt reports 0 test functions added and the adapted `check.mjs` assertions.
- [ ] Fast phase gate and the browser-load conditional gate pass; no slow gate applies.
- [ ] Safety commit on branch `plan-a` and a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/A2-soft-bodies-and-ropes.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote A3 and detail it, unless the next row is the user-test phase.

**Exit:** soft-body loops and ropes simulate from seeded placement, rope ends and loops carry internal constraints solved by the one constraint pass, and wind from `settings.wind` moves unpinned particles in the configured direction.
