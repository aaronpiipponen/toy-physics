## Phase A2 - Soft bodies and ropes

**Status:** active.
**Depends on:** A2r (`phases/done/A2r-wind-in-world-settings-and-particle-integration.md`) and A1 (`phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md`).
**Scope:** add `makeSoftBodyLoop(world, center, count, radius)` and `makeRope(world, origin, count, spacing, pinnedStart = false, pinnedEnd = false)` to `js/cloth.js` with particle kinds `"softBody"` and `"rope"`; place one pinned soft-body loop and one rope pinned at its origin in `createOpeningState` from `world.rng`, clear of the cloth patches at desktop and phone widths; update the `drawWorld` doc comment in `js/render.js`; adapt `check.mjs` to the enlarged opening state and prove the new members and seeded placement. Wind, `settings.wind` and the wind assertions are already landed in A2r and are not touched here.
**Gate level:** standard - bounded simulation behavior in the DOM-free core with no durable state, config or security seam; the targeted headless check, the fast gate and the browser-load gate bound the risk.
**Simplicity statement:** this phase adds the two particle makers, their pair and consecutive constraints, and the two opening placements. It adds no per-kind wind, no rope bending stiffness or sag model, no soft-body shape matching beyond pair constraints and no argument validation; a bad count or radius simply produces a malformed shape. Tearing, runtime pinning tools, presets and `docs/cloth.md` belong to later phases. `solveClothConstraints` remains the one constraint pass for every constraint in `world.constraints`.
**UI reference and proof:** the soft-body and rope particles and constraints render through the existing constraint and particle loops in `drawWorld` (`js/render.js`), which are the reference for the new elements: same stroke color and width for constraints, same fill color and radii for pinned and unpinned particles, no new drawing code and no new control. The browser check records desktop and phone screenshots showing the loop and rope in the same styling as the cloth.

**Current state (verified):**
- `js/cloth.js` - header line states cloth patches and distance constraint solving. `makeClothPatch(world, origin, columns, rows, spacing)` stamps `{ id: world.nextId++, kind: "cloth", position, previous: { ...position }, pinned: row === 0 }`, appends structural constraints `{ a, b, rest: distance(a.position, b.position) }` to `world.constraints` and returns its particles. `pinParticle(world, particle)` and `unpinParticle(world, particle)` set `particle.pinned`. `solveClothConstraints(world, iterations)` satisfies every constraint in `world.constraints`, skipping only pairs where both ends are pinned.
- `js/world.js` - imports `makeClothPatch` and `solveClothConstraints` from `./cloth.js`. `createWorld(seed, width, height)` builds `settings: { gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: -200, y: 0 } }` and calls `createOpeningState(world)`. `createOpeningState(world)` adds two cloth patches at `{ x: 120, y: 60 }` and `{ x: 120, y: 260 }`, each 10 columns by 6 rows at spacing 28, and three falling circles at `{ x: 200, y: 80 }`, `{ x: 320, y: 40 }` and `{ x: 420, y: 120 }`. `integrateParticles(world, dt)` skips pinned particles, applies per-kind `gravityY` and `damping` overrides and applies `settings.wind` acceleration. `stepWorld(world)` runs two substeps of `integrateParticles`, `pullGrab`, `stepFallingBodies(world, dt)`, `solveClothConstraints(world, world.settings.constraintIterations)`, `collideParticles` and `collideBodies`, then increments `tick`.
- `js/rng.js` - `createRng(seed)` returns `{ next() }` with deterministic floats in [0, 1); `world.rng` is built in `createWorld` before `createOpeningState` runs.
- `js/render.js` - `drawWorld(ctx, world, width, height)` has doc comment `Draw the floor, cloth constraints, particles and falling circles.` and draws every constraint in `world.constraints` and every particle in `world.particles`, so the new particle kinds draw through the same loops without a drawing change.
- `check.mjs` - header names the opening world state, ids, outlines, the grab pull, recorded events, cloth constraints, per-kind overrides and wind. It imports `createWorld`, `stepWorld`, `SEED` from `./js/world.js`, has an unused side-effect import `import "./js/cloth.js";`, builds the opening state twice at 960 by 540, checks ids and seeded generator output, steps 600 ticks and asserts identical positions, checks the body outline, the pinned particle holds its tick-zero position, every constraint lies within 2 px of rest, the zero-gravity `cloth` override block with `settings.wind = { x: 0, y: 0 }` leaves cloth particles in place while world gravity stays 900, the wind block moves an unpinned particle to smaller x in a zero-gravity world, and the grab and recorded-event behavior runs last.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md` - binding shared design: the six `stepWorld` call sites stay in order and unchanged, and plan-a A2 changes only its `./cloth.js` imports and `createOpeningState`, with no `stepWorld` call change, no body edit and no `js/vec2.js` change.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md` and `phases/done/A2r-wind-in-world-settings-and-particle-integration.md` - frozen particle id/kind, per-kind override, constraint-pass, opening-patch and wind contracts this phase keeps.
- `js/cloth.js`, `js/world.js`, `js/rng.js`, `js/vec2.js`, `js/render.js` and `check.mjs` - current code listed above.
- `docs/requirements.md` items 6, 7, 10, 12 and 14 - soft-body loop, rope, wind, seeded placement and the headless constraint-settle check.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md`, `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - fast gate, the conditional browser-load gate, the `toy-physics-serve` lock on port 8912 and the fixed-tick, DOM-free core invariants.

**Build plan:**
1. `js/cloth.js`, file header - change line 1 to `// Cloth patches, soft-body loops, ropes and distance constraint solving for the world.`
2. `js/cloth.js`, add `export function makeSoftBodyLoop(world, center, count, radius)` directly below `unpinParticle`. For each `index` from 0 to `count - 1`, compute `const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count` and `const position = { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius }`, create `{ id: world.nextId++, kind: "softBody", position, previous: { ...position }, pinned: false }`, push it to `world.particles` and collect it in an array. Then for every pair of loop particles with `i` from 0 to `count - 1` and `j` from `i + 1` to `count - 1`, push `{ a: particles[i], b: particles[j], rest: distance(particles[i].position, particles[j].position) }` to `world.constraints`. Return the particles array. Particle 0 sits at the top of the loop. Document: one imperative sentence saying it creates a soft-body loop of `count` particles of kind `softBody` around `center` at `radius` with a constraint between every pair, and one sentence stating that `count` is at least 3.
3. `js/cloth.js`, add `export function makeRope(world, origin, count, spacing, pinnedStart = false, pinnedEnd = false)` beside `makeSoftBodyLoop`. For each `index` from 0 to `count - 1`, bind `const position = { x: origin.x + index * spacing, y: origin.y }`, create `{ id: world.nextId++, kind: "rope", position, previous: { ...position }, pinned: (index === 0 && pinnedStart) || (index === count - 1 && pinnedEnd) }`, push it to `world.particles` and collect it in an array. For each `index` from 0 to `count - 2`, push `{ a: particles[index], b: particles[index + 1], rest: distance(particles[index].position, particles[index + 1].position) }` to `world.constraints`. Return the particles array. Document: one imperative sentence saying it creates a chain of `count` particles of kind `rope` from `origin` with `spacing` between consecutive particles and a constraint between each consecutive pair, and one sentence stating that `count` is at least 2, that `pinnedStart` pins the particle at `origin`, and that `pinnedEnd` pins the last particle.
4. `js/world.js`, import - change the `./cloth.js` import to `import { makeClothPatch, makeRope, makeSoftBodyLoop, pinParticle, solveClothConstraints } from "./cloth.js";`. No other module import changes.
5. `js/world.js`, `createOpeningState(world)` - after the two `makeClothPatch` calls and before the three falling circles, add `const loop = makeSoftBodyLoop(world, { x: 60 + world.rng.next() * 16, y: 100 + world.rng.next() * 20 }, 10, 28);`, then `pinParticle(world, loop[0]);`, then `makeRope(world, { x: 130 + world.rng.next() * 110, y: 420 }, 6, 20, true, false);`. Keep the three `makeFallingCircle` calls in their current order and arguments. Change the doc comment to `Populate a world with the seeded opening cloth patches, soft-body loop, rope and falling circles.` The loop center spans x 60 to 76 and y 100 to 120 with radius 28, so the loop spans x 32 to 104 and sits left of the patches at x 120. The rope origin spans x 130 to 240 and y 420 with length 100 and spawns horizontally, then hangs from its pinned first particle below the second patch's bottom row at y 400 and inside a 390 px wide world.
6. `js/render.js`, `drawWorld` doc comment - change the line to `/** Draw the floor, constraints, particles and bodies. */`. Drawing code is unchanged.
7. `check.mjs` - update the header sentence to name soft bodies and ropes beside wind. Delete the unused side-effect import `import "./js/cloth.js";` on line 4; the existing imports of `createWorld`, `stepWorld`, `SEED` from `./js/world.js`, `bodyOutline`, `recordEvent`, `applyEvent` and `distance` suffice. Before the 600-tick loop, after the existing id and seeded-generator checks, add these assertions, keeping `first` at tick zero when they run:
   - the opening `first` world holds at least one particle of `kind === "softBody"` and at least one particle of `kind === "rope"`, the rope's first particle has `pinned` true and its last particle has `pinned` false;
   - `const otherSeed = createWorld(SEED + 1, 960, 540);` has, for each of the kinds `"softBody"` and `"rope"`, tick-zero particle position lists (as `{ x, y }` objects) that differ from `first`'s, proving placement comes from the seed.
   Keep every existing assertion, including the zero-gravity override block with its zeroed wind, the wind-direction block and the 600-tick determinism, pinned-particle, constraint-within-2-px, grab and recorded-event checks, running against the enlarged opening state and the default wind. No new test functions.
8. `docs/` - no page is created, changed or deleted. `docs/requirements.md` items 6, 7, 10, 12 and 14 already state the behavior; `docs/cloth.md` belongs to A3.

**Callers / wiring to update:**
- `js/cloth.js` `makeSoftBodyLoop` and `makeRope` - new exports, called only by `js/world.js` `createOpeningState`; they reuse the existing `distance` import and `world.nextId` / `world.constraints` seams.
- `js/world.js` `createOpeningState` - the one caller: adds the loop, pins `loop[0]` through the existing `pinParticle(world, particle)` export, and adds the rope with `pinnedStart` true.
- `js/world.js` `createWorld` and `integrateParticles` - no change; wind and settings are already in place from A2r.
- `js/render.js` `drawWorld` - the existing constraint and particle loops draw the new kinds; only the doc comment changes.
- `js/events.js` - `pin` and `unpin` reach every particle by id through `pinParticle` and `unpinParticle`; no change.
- `js/main.js` and `js/app.js` - call `createWorld`, `stepWorld` and read counters; no change.
- `check.mjs` - removes the unused cloth side-effect import and adds the new assertions using the existing imports.

**Config / schema / migrations:**
- No new settings keys; `settings.wind` and `settings.kinds` are unchanged from A2r and A1. Soft-body and rope particles record their kind on the particle (`"softBody"`, `"rope"`), the same field every particle carries.
- New world fields: none.
- Retained records and their named consumer/owner: none. No record, log, receipt or hash is added.

**Touched files:**
<!-- touched-files:start -->
- `js/cloth.js` - changed: file header, `makeSoftBodyLoop` and `makeRope`.
- `js/world.js` - changed: `./cloth.js` import, opening soft-body loop and rope in `createOpeningState`, its doc comment.
- `js/render.js` - changed: `drawWorld` doc comment names constraints and bodies.
- `check.mjs` - changed: unused `./js/cloth.js` side-effect import removed; soft-body and rope presence, pinned and free rope ends, and seed-dependent placement assertions added.
- Adds: nothing.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not change the substep call list or order in `stepWorld`, add any call in `stepWorld`, rename the `stepFallingBodies(world, dt)` call on this branch or edit `js/bodies.js`. The shared design keeps the six existing call sites unchanged; `stepRigidBodies(world, dt)` belongs to the rigid-body plan's landed B1 code and reaches the merged tree at the release merge.
- Do not change `js/vec2.js`; use only the existing six helpers, `distance` in `js/cloth.js`.
- Every new particle stamps `id: world.nextId++` and a `kind`; pinned ends use `particle.pinned` and the existing `pinParticle` seam; no second pin path.
- `solveClothConstraints` stays the one constraint pass over `world.constraints`; no separate solver for soft-body or rope constraints, and no change to its behavior.
- `pullGrab` stays in the step and no particle path writes `world.grab`.
- Do not change `integrateParticles`, `settings.wind`, `settings.kinds` or the wind assertions from A2r; bodies and `stepFallingBodies` get no wind.
- No per-kind wind, rope bending or sag model, argument validation, tearing, runtime pinning tools, presets or `docs/cloth.md`; those belong to later phases or are out of scope.
- No build step, backend, dependency, external asset or absolute path. All randomness comes from `world.rng` from `js/rng.js`; no `Math.random`.
- Permanent comments and docs never name a plan or a phase and carry no history. No `docs/` page is created, changed or deleted in this phase.

**Tests:**
- New/changed/deleted: `check.mjs` (one script, no test functions) - removes the unused side-effect import and adds the soft-body and rope presence, rope pinned and free end, and seed-dependent placement assertions. No new test functions; the single script stays under the REPO-RULES §3a budget (0 new test functions) and every existing assertion stays.
- Fast gate: `node check.mjs` prints `ok`; `node --check` for each file in `js/` and for `check.mjs`; `python3 -m py_compile serve.py`; `git diff --check`.
- Conditional gates: browser load, because `js/cloth.js`, `js/world.js` and the opening scene change; run it at desktop 1280x720 and phone 390x844 from the local static server under the `toy-physics-serve` lock using `python3 serve.py --port 8912`.
- Slow gate: none.

**Acceptance test:**
- **Executor:** agent.
- Run the fast gate and confirm `node check.mjs` prints `ok`, every `node --check` passes, `python3 -m py_compile serve.py` passes and `git diff --check` is clean.
- Take the `toy-physics-serve` lock, serve the root with `python3 serve.py --port 8912` capturing the server PID, run the browser checks below, then stop only that PID, confirm port 8912 no longer answers, and release the lock.
- Desktop 1280x720: load the page with zero console errors and an advancing tick counter. Confirm the two cloth patches, one soft-body loop hanging to the left of the patches and one rope hanging below the second patch render inside the canvas in the same particle and constraint styling as the cloth, the loop and rope sway under the leftward wind without leaving the canvas, the three falling circles remain, and the readout shows 3 bodies, 136 particles and 258 constraints. Save a desktop screenshot showing the loop, rope and cloth in the scene.
- Phone 390x844: load the page with zero console errors, the same two cloth patches, one soft-body loop and one rope render inside the canvas and stay inside it, the tick counter advances, and the page has no horizontal scroll. Save a phone screenshot showing the layout.
- Report each screenshot path and what it shows.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `makeSoftBodyLoop` adds a `softBody` loop with a constraint between every pair of its particles, and `makeRope` adds a `rope` chain with a constraint between each consecutive pair and pinned or free ends selected by `pinnedStart` and `pinnedEnd`.
- [ ] `createOpeningState` adds one pinned soft-body loop and one rope pinned at its origin from `world.rng`, left of the patches and below the second patch, inside a 390 px wide world; the two cloth patches, three falling circles and every `stepWorld` call stay unchanged.
- [ ] `check.mjs` keeps every existing assertion, removes the unused cloth side-effect import, and proves soft-body and rope presence, the opening rope's pinned and free ends, and seed-dependent placement; no new test functions were added and the receipt reports functions added and deleted.
- [ ] Named tests pass. Test budget respected (REPO-RULES §3a); the receipt reports test functions added and deleted (0 new test functions). Any line counts are observations, not gates.
- [ ] Fast phase gate and the browser-load conditional gate pass at desktop and phone widths with zero console errors; the `toy-physics-serve` lock and own server PID were released cleanly.
- [ ] The `js/vec2.js`, `js/bodies.js`, `js/events.js`, `js/main.js`, `js/app.js` and `js/rng.js` files and the `stepWorld` call list are unchanged; no `integrateParticles` or `settings.wind` change was made.
- [ ] No `docs/` page was created or changed; `docs/requirements.md` items 6, 7, 10, 12 and 14 stay accurate; permanent comments name no plan or phase and carry no history.
- [ ] Safety commit on branch `plan-a`; revision-bound verification receipt exists; acceptance test ran with agent evidence.
- [ ] On passing evidence: compress this file into `phases/done/A2-soft-bodies-and-ropes.md` (frozen contract only) and flip the `full-plan.md` `A2` row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote A3 and detail it, unless the next row is the user-test phase.

**Exit:** the opening world holds two cloth patches, one pinned soft-body loop and one rope pinned at its origin placed from the world seed; every particle integrates under gravity, wind and per-kind damping from world settings; the new constraints settle within 2 px of rest; and the loop and rope render and sway in the browser at desktop and phone widths.
