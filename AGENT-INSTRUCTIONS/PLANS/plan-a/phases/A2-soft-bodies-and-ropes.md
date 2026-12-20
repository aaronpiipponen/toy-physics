## Phase A2 - Soft bodies and ropes

**Status:** active.
**Depends on:** A1 (`phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md`), whose frozen contract gives `kind: "cloth"`, `settings.kinds` overrides, `solveClothConstraints`, the second opening cloth patch and the `check.mjs` override check; and A2r (`phases/done/A2r-shared-step-core-conformance.md`), which confirmed plan-a's branch files and this scoped phase against plan-a's side of the shared design in `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md`. This phase performs the plan-a/A2 branch assignment in shared design section 5.
**Scope:** add one soft-body loop maker (closed particle ring with internal distance constraints) in `js/softbody.js` and one rope maker (particle chain with pinned or free ends) in `js/rope.js`; add constant wind acceleration settings `windX` and `windY` and apply them in `integrateParticles`; extend `createOpeningState` with one seeded soft-body loop and one seeded rope; extend `check.mjs` with opening-structure, seeded-placement, rope-end and wind-direction assertions and adapt its A1 override check for wind. Keep the branch's `stepFallingBodies` call in `stepWorld`; the shared design section 1 `stepRigidBodies` call-site combination and the section 4 `check.mjs` assertion-block merge belong to the release merge-resolution pass, not this phase.
**Gate level:** standard - bounded DOM-free simulation behavior with no durable state, security seam or configuration loader; targeted headless assertions, the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase handles one ring maker, one chain maker, constant wind acceleration in world settings and deterministic opening placement. Soft-body and rope particles are ordinary particles with `{ a, b, rest }` constraints in `world.constraints` solved by the existing `solveClothConstraints`; wind is added inside the existing `integrateParticles`; the opening soft-body pin calls the existing `pinParticle`. The phase adds no self-collision, particle-particle collision between patches or bodies, tearing, runtime pin tools, wind controls, render changes, maker argument validation, second integration loop, second constraint solver or second pin path. No legacy or defensive code is deleted by this phase.

**Current state (verified):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md` section 5 assigns plan-a/A2: `js/softbody.js` and `js/rope.js` created; `js/world.js` edited for `settings.windX`/`settings.windY`, wind in `integrateParticles`, the seeded opening loop and rope, imports and doc comments while keeping `stepFallingBodies`; `check.mjs` edited for the A2 assertions, zero wind in the A1 override check and removal of the unused side-effect cloth import. Section 1's `stepRigidBodies` call-site combination and section 4's `check.mjs` assertion-block merge are release merge-resolution work. Section 4 requires plan-a/A2 assertions to use plan-distinct local names (`softParticles`, `ropeParticles`, `other`, `ropeCheck`, `windX`/`windY` variants).
- `js/world.js` - imports `makeClothPatch` and `solveClothConstraints` from `./cloth.js`, and `makeFallingCircle`, `stepFallingBodies` and `wakeBody` from `./bodies.js`. `createWorld(seed, width, height)` builds `{ seed, rng, tick, width, height, nextId, grab: null, recordedEvents: [], settings: { gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {} }, particles, constraints, bodies }` and calls `createOpeningState(world)`. `createOpeningState(world)` calls `makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28)`, `makeClothPatch(world, { x: 120, y: 280 }, 8, 5, 28)` and `makeFallingCircle` at `{ x: 200, y: 80 }` radius 18, `{ x: 320, y: 40 }` radius 14 and `{ x: 420, y: 120 }` radius 22, and reads no `world.rng` value. `integrateParticles(world, dt)` skips pinned particles, reads `override?.gravityY ?? world.settings.gravityY` and `override?.damping ?? world.settings.damping` from `world.settings.kinds[particle.kind]`, and applies verlet velocity plus `gravityStep = gravityY * dt * dt`; there is no wind. `stepWorld(world)` runs `SUBSTEPS = 2` substeps of `integrateParticles(world, dt)`, `pullGrab(world)`, `stepFallingBodies(world, dt)`, `solveClothConstraints(world, world.settings.constraintIterations)`, `collideParticles(world)`, `collideBodies(world)`, then increments `world.tick`. `stepRigidBodies` does not appear.
- `js/vec2.js` - exports `add`, `sub`, `scale`, `dot`, `length` and `distance` on plain `{ x, y }` values; no cross-product helper exists. Shared design section 2 keeps it unchanged in A2.
- `js/cloth.js` - `makeClothPatch(world, origin, columns, rows, spacing)` adds particles `{ id: world.nextId++, kind: "cloth", position, previous: { ...position }, pinned }` and structural constraints `{ a, b, rest }`; `pinParticle(world, particle)` sets `particle.pinned = true`; `unpinParticle(world, particle)` sets `particle.pinned = false`; `solveClothConstraints(world, iterations)` solves every `{ a, b, rest }` in `world.constraints`, skipping pairs where both endpoints are pinned.
- `js/rng.js` - `createRng(seed)` returns `{ next() }`; `world.rng` is the world's generator and no opening maker currently calls `next()`.
- `js/bodies.js` - plan-a's pre-B1 body module with `MATERIALS`, `makeFallingCircle`, `bodyOutline` (circle only), `wakeBody` and `stepFallingBodies`; no `stepRigidBodies`.
- `js/softbody.js`, `js/rope.js`, `js/spatial-hash.js` and `js/narrowphase.js` do not exist.
- `js/render.js` - `drawWorld(ctx, world, width, height)` strokes every `world.constraints` entry and fills every `world.particles` entry by position (radius 3 when pinned, 2 otherwise), so new particles and constraints draw without render changes. `js/app.js` reads `world.bodies.length`, `world.particles.length` and `world.constraints.length` for the counters, and `js/main.js` passes `world` to `stepWorld`; their signatures stay unchanged.
- `check.mjs` - one script importing `createRng`, `createWorld`, `stepWorld`, `SEED`, `distance`, the unused side-effect `import "./js/cloth.js";` on line 6, `bodyOutline`, `recordEvent` and `applyEvent`. It builds `first` and `second` at 960 by 540, checks unique repeatable ids and a seeded rng value, steps both 600 ticks and compares particle and body positions, asserts a pinned particle holds its tick zero position, asserts every constraint is within 2 px of its rest length, checks a `cloth` gravity override of 0 leaves cloth particles at tick zero positions while `settings.gravityY` stays 900, checks the circle outline, the grab pull and the `pin`/`unpin` events. The opening world currently holds 3 bodies, 100 particles and 171 constraints.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` gives the fast gate and the browser-load conditional gate on port 8912 under the `toy-physics-serve` lock; `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` gives the seeded-rng, fixed-tick and DOM-free core invariants.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md` - sections 1, 2, 4, 5 and 6. Section 5 is plan-a's A2 branch assignment; section 1 is the release merge target shape; section 4 names the plan-distinct `check.mjs` local names and the merged opening totals (3 bodies, 120 particles, 190 constraints).
- `AGENT-INSTRUCTIONS/PLANS/plan-a/full-plan.md` - status table, binding design rules, starting state and the scoped A2 entry.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/scope.md` - branch, commit and shared-file fence.
- `phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md` - frozen cloth, `settings.kinds`, constraint-solver and override-check contract and the unused cloth import carry-over.
- `phases/done/A2r-shared-step-core-conformance.md` - confirmed branch baseline and release merge-resolution ownership.
- `docs/requirements.md` items 3 to 7, 10, 12 and 14 - per-kind overrides, cloth, soft-body loop, rope ends, wind direction and strength from world settings, seeded placement and the headless settle check.
- `js/world.js` - `createWorld`, `createOpeningState`, `integrateParticles`, `stepWorld` as listed above.
- `js/cloth.js` - `makeClothPatch`, `pinParticle`, `solveClothConstraints`; `js/vec2.js` - `distance`; `js/rng.js` - `createRng`; `js/bodies.js` - `stepFallingBodies`.
- `js/render.js`, `js/app.js`, `js/main.js` - existing generic drawing, counters and frame loop.
- `check.mjs` - existing assertions, local names and import block.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**
1. Create `js/softbody.js`:
   - Start with the module comment `// Soft-body loops and their internal distance constraints.` and `import { distance } from "./vec2.js";`.
   - Export `makeSoftBodyLoop(world, center, radius, count)` with a doc comment opening `Append a closed loop of \`count\` "soft" particles and its ring of distance constraints around \`center\` at \`radius\`, and return its particles.` and stating that index 0 is the top particle.
   - For `index` from 0 to `count - 1`, compute `const angle = -Math.PI / 2 + (2 * Math.PI * index) / count;` and `const position = { x: center.x + radius * Math.cos(angle), y: center.y + radius * Math.sin(angle) };`; create `{ id: world.nextId++, kind: "soft", position, previous: { ...position }, pinned: false }`; push the particle to `world.particles` and to a local `particles` array. Index 0 is the top particle at `(center.x, center.y - radius)`.
   - For `index` from 0 to `count - 1`, set `a = particles[index]` and `b = particles[(index + 1) % count]` and push `{ a, b, rest: distance(a.position, b.position) }` to `world.constraints`. This closes the ring with `count` constraints, each with rest equal to its initial chord length.
   - Return `particles` in loop order. Do not validate `center`, `radius` or `count`.
2. Create `js/rope.js`:
   - Start with the module comment `// Rope chains and their distance constraints.` and `import { distance } from "./vec2.js";`.
   - Export `makeRope(world, origin, count, spacing, pinStart, pinEnd)` with a doc comment opening `Append a vertical chain of \`count\` "rope" particles from \`origin\` with \`spacing\` between neighbors and end pins from \`pinStart\` and \`pinEnd\`, and return its particles.` and stating that both pins are booleans, so each end is pinned or free independently.
   - For `index` from 0 to `count - 1`, compute `const position = { x: origin.x, y: origin.y + index * spacing };` (the chain runs vertically downward from `origin`); create `{ id: world.nextId++, kind: "rope", position, previous: { ...position }, pinned: (index === 0 && pinStart) || (index === count - 1 && pinEnd) }`; push the particle to `world.particles` and to a local `particles` array.
   - For `index` from 0 to `count - 2`, set `a = particles[index]` and `b = particles[index + 1]` and push `{ a, b, rest: distance(a.position, b.position) }` to `world.constraints`. This adds `count - 1` chain constraints.
   - Return `particles` in chain order. Do not validate arguments.
3. Edit `js/world.js`:
   - Change the cloth import to `import { makeClothPatch, pinParticle, solveClothConstraints } from "./cloth.js";`, add `import { makeSoftBodyLoop } from "./softbody.js";` and `import { makeRope } from "./rope.js";`, and keep `import { makeFallingCircle, stepFallingBodies, wakeBody } from "./bodies.js";` unchanged. Do not import `stepRigidBodies`.
   - In `createWorld`, change `settings` to `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, windX: 120, windY: 0 }`. Extend the `createWorld` doc comment: keep the existing `nextId`, `grab`, `recordedEvents` and `settings.kinds` sentences, then state that `settings.windX` and `settings.windY` are the constant wind acceleration in px/s² added to every unpinned particle alongside gravity and that the whole `settings` object is saved with a scenario.
   - In `createOpeningState`, after the three `makeFallingCircle` calls and before `return world;`, add exactly these calls in this rng draw order:
     ```js
     const softCenter = { x: 240 + world.rng.next() * 80, y: 460 + world.rng.next() * 40 };
     const softLoop = makeSoftBodyLoop(world, softCenter, 36, 12);
     pinParticle(world, softLoop[0]);
     const ropeOrigin = { x: 40 + world.rng.next() * 50, y: 240 + world.rng.next() * 40 };
     makeRope(world, ropeOrigin, 8, 24, true, false);
     ```
     The soft-body loop is 12 particles in a ring of radius 36 centered from the first two rng draws, with its top particle (loop index 0) pinned through `pinParticle`. The rope is 8 particles with spacing 24 from the last two rng draws, with its top end pinned and its bottom end free. Update the `createOpeningState` doc comment to name the two cloth patches, the three falling circles, the soft-body loop placed from the world seed and pinned at its top particle, and the rope placed from the world seed and pinned at its top end.
   - In `integrateParticles`, before the particle loop, compute `const windStepX = world.settings.windX * dt * dt;` and `const windStepY = world.settings.windY * dt * dt;`. Inside the loop, keep the pinned skip and the per-kind `gravityY` and `damping` lookups with `??` fallbacks, and change the position updates to `particle.position.x += vx + windStepX;` and `particle.position.y += vy + gravityStep + windStepY;`. Update the `integrateParticles` doc comment to state that it integrates unpinned verlet particles and adds the world wind acceleration alongside gravity.
   - Update the `stepWorld` doc comment so its constraint sentence says it satisfies distance constraints for `settings.constraintIterations` passes, not only cloth constraints. Do not change the substep order, the `stepFallingBodies(world, dt)` call or any function signature.
4. Edit `check.mjs`:
   - Remove the unused line `import "./js/cloth.js";` and add `import { makeRope } from "./js/rope.js";` immediately after the `./js/vec2.js` import. Keep `import { bodyOutline } from "./js/bodies.js";` unchanged (the combined bodies import belongs to the release merge-resolution pass).
   - Update the `check.mjs` header comment to state that the check covers the opening world, ids, outlines, grab pull, recorded events, per-kind overrides, cloth pinning and settling, soft-body loops, ropes and wind.
   - In the existing override block, after `overridden.settings.kinds.cloth = { gravityY: 0 };`, add `overridden.settings.windX = 0;` and `overridden.settings.windY = 0;`. Keep the cloth tick-zero position assertions and `if (overridden.settings.gravityY !== 900) throw new Error("cloth gravity override changed the world gravity");`.
   - Keep the existing pinned-particle assertion and the loop over `first.constraints` checking every constraint is within 2 px of its rest length at tick 600; it now covers the 190 opening constraints (171 cloth, 12 soft-body ring, 7 rope chain).
   - Insert the opening-structure block after the existing constraint-tolerance loop, using plan-distinct local names:
     ```js
     const softParticles = first.particles.filter((particle) => particle.kind === "soft");
     const ropeParticles = first.particles.filter((particle) => particle.kind === "rope");
     if (softParticles.length !== 12) throw new Error("opening soft-body loop does not hold 12 particles");
     if (softParticles.filter((particle) => particle.pinned).length !== 1 || !softParticles[0].pinned) {
       throw new Error("opening soft-body loop does not pin only its top particle");
     }
     if (ropeParticles.length !== 8) throw new Error("opening rope does not hold 8 particles");
     if (
       ropeParticles.filter((particle) => particle.pinned).length !== 1 ||
       !ropeParticles[0].pinned ||
       ropeParticles[7].pinned
     ) {
       throw new Error("opening rope does not pin only its top end");
     }
     const softConstraints = first.constraints.filter(
       (constraint) => constraint.a.kind === "soft" && constraint.b.kind === "soft",
     );
     if (softConstraints.length !== 12) throw new Error("opening soft-body ring does not hold 12 constraints");
     for (const particle of softParticles) {
       const touching = softConstraints.filter(
         (constraint) => constraint.a === particle || constraint.b === particle,
       ).length;
       if (touching !== 2) throw new Error("opening soft-body ring is not a closed loop of constraints");
     }
     const ropeConstraints = first.constraints.filter(
       (constraint) => constraint.a.kind === "rope" && constraint.b.kind === "rope",
     );
     if (ropeConstraints.length !== 7) throw new Error("opening rope does not hold 7 constraints");
     ```
   - Add the seeded-placement block using fresh tick-zero worlds, comparing the same seed against a different seed:
     ```js
     const seededBefore = createWorld(SEED, 960, 540);
     const other = createWorld(SEED + 1, 960, 540);
     const seededSoft = seededBefore.particles.find((particle) => particle.kind === "soft");
     const otherSoft = other.particles.find((particle) => particle.kind === "soft");
     if (seededSoft.position.x === otherSoft.position.x && seededSoft.position.y === otherSoft.position.y) {
       throw new Error("opening soft-body position did not depend on the seed");
     }
     const seededRope = seededBefore.particles.find((particle) => particle.kind === "rope");
     const otherRope = other.particles.find((particle) => particle.kind === "rope");
     if (seededRope.position.x === otherRope.position.x && seededRope.position.y === otherRope.position.y) {
       throw new Error("opening rope position did not depend on the seed");
     }
     ```
     Do not compare a stepped world against a fresh world; the seeded placement assertion compares tick-zero positions from `seededBefore` and `other`, and the existing same-seed id and 600-tick position comparisons prove repeatability.
   - Add the rope-end block on a fresh world:
     ```js
     const ropeCheck = createWorld(SEED, 960, 540);
     const pinnedEndRope = makeRope(ropeCheck, { x: 500, y: 100 }, 4, 20, false, true);
     if (pinnedEndRope.length !== 4 || pinnedEndRope[0].pinned || !pinnedEndRope[3].pinned) {
       throw new Error("makeRope with pinEnd true did not pin only the last particle");
     }
     const freeRope = makeRope(ropeCheck, { x: 560, y: 100 }, 3, 20, false, false);
     if (freeRope.length !== 3 || freeRope.some((particle) => particle.pinned)) {
       throw new Error("makeRope with both ends free pinned a particle");
     }
     ```
     Together with the opening rope (top pinned, bottom free), these checks cover each end value and the free-end case.
   - Add the wind-direction block with distinct local names. Each world starts fresh with `settings.gravityY = 0`, steps 60 ticks with `stepWorld`, and tracks the bottom soft-body particle, which is index 6 of the 12 soft particles, opposite the pinned top particle at index 0. Copy its tick-zero position with `{ ...particle.position }` before stepping because integration mutates the position object in place:
     ```js
     const windXPositive = createWorld(SEED, 960, 540);
     windXPositive.settings.gravityY = 0;
     windXPositive.settings.windX = 200;
     windXPositive.settings.windY = 0;
     const windXPositiveBottom = windXPositive.particles.filter((particle) => particle.kind === "soft")[6];
     const windXPositiveStart = { ...windXPositiveBottom.position };
     for (let tick = 0; tick < 60; tick += 1) stepWorld(windXPositive);
     if (!(windXPositiveBottom.position.x > windXPositiveStart.x)) {
       throw new Error("positive windX did not move the bottom soft-body particle right");
     }

     const windXNegative = createWorld(SEED, 960, 540);
     windXNegative.settings.gravityY = 0;
     windXNegative.settings.windX = -200;
     windXNegative.settings.windY = 0;
     const windXNegativeBottom = windXNegative.particles.filter((particle) => particle.kind === "soft")[6];
     const windXNegativeStart = { ...windXNegativeBottom.position };
     for (let tick = 0; tick < 60; tick += 1) stepWorld(windXNegative);
     if (!(windXNegativeBottom.position.x < windXNegativeStart.x)) {
       throw new Error("negative windX did not move the bottom soft-body particle left");
     }

     const windYPositive = createWorld(SEED, 960, 540);
     windYPositive.settings.gravityY = 0;
     windYPositive.settings.windX = 0;
     windYPositive.settings.windY = 200;
     const windYPositiveBottom = windYPositive.particles.filter((particle) => particle.kind === "soft")[6];
     const windYPositiveStart = { ...windYPositiveBottom.position };
     for (let tick = 0; tick < 60; tick += 1) stepWorld(windYPositive);
     if (!(windYPositiveBottom.position.y > windYPositiveStart.y)) {
       throw new Error("positive windY did not move the bottom soft-body particle down");
     }
     if (Math.abs(windYPositiveBottom.position.x - windYPositiveStart.x) > 0.01) {
       throw new Error("positive windY moved the bottom soft-body particle sideways");
     }
     ```
   - Keep the remaining existing assertions (circle outline, grab pull, pin/unpin events, unknown event throw) unchanged. Do not add any test function, helper function or second script.
5. Docs: no `docs/` page is created, updated or deleted in this phase. `docs/requirements.md` items 6, 7 and 10 already state the soft-body loop, rope ends and wind behavior, and `docs/cloth.md` is created in A3. `README.md` already presents a soft-body and cloth playground, and the run commands are unchanged.

**Callers / wiring to update:**
- `js/world.js` - imports `pinParticle`, `makeSoftBodyLoop` and `makeRope`; `createOpeningState` calls `makeSoftBodyLoop`, `pinParticle` and `makeRope`; `integrateParticles` reads `settings.windX` and `settings.windY`. No other caller changes.
- `js/main.js`, `js/app.js`, `js/render.js`, `js/events.js` - no change. `js/main.js` passes `world` to `stepWorld` as before; `js/app.js` and `js/render.js` read `world.bodies`, `world.particles` and `world.constraints` generically; `js/events.js` keeps using `pinParticle` and `unpinParticle`.
- `check.mjs` - removes the side-effect cloth import, imports `makeRope`, zeroes wind in the override block and adds the assertion blocks above.

**Config / schema / migrations:**
- Adds two keys to world settings: `windX` (default 120, acceleration in px/s²) and `windY` (default 0, acceleration in px/s²). World settings are saved whole with a scenario, so no separate save, loader or validation wiring is added.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/softbody.js` - created: `makeSoftBodyLoop` creates a closed ring of `"soft"` particles with internal distance constraints.
- `js/rope.js` - created: `makeRope` creates a vertical chain of `"rope"` particles with optional pinned ends and chain constraints.
- `js/world.js` - changed: wind settings and wind integration, opening soft-body loop and rope placed from `world.rng`, imports and doc comments.
- `check.mjs` - changed: unused cloth import removed, override check isolates wind, opening structure, seeded placement, rope-end and wind-direction assertions added, header updated.
- Adds: world settings keys `windX` and `windY`.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Follow shared design section 5: do not edit `js/vec2.js`, `js/bodies.js`, `js/render.js`, `js/app.js`, `js/main.js`, `index.html`, `style.css` or `serve.py`. Do not create `js/spatial-hash.js` or `js/narrowphase.js` and do not import or copy plan-b code.
- Keep the `stepFallingBodies(world, dt)` call and the substep order in `stepWorld` unchanged. Do not call `stepRigidBodies` on plan-a; no combined `check.mjs` bodies import or assertion-block merge in this phase. Those belong to the release merge-resolution pass.
- Keep one integration loop and one constraint solver: add wind only inside `integrateParticles`; soft-body and rope constraints are `{ a, b, rest }` objects in `world.constraints` solved by `solveClothConstraints`; the opening soft-body pin calls `pinParticle`; `pullGrab` stays in the step and no particle path writes `world.grab`.
- All randomness comes from `world.rng` in `js/rng.js` in the stated draw order; no `Math.random` and no hardcoded opening positions for the new loop or rope.
- No build step, backend, dependency, external asset or absolute path.
- No soft-body or rope particle-particle collision, no cloth self-collision, no tearing, no wind controls, no new render colors, no render change and no `docs/cloth.md` in this phase.
- No validation layer or speculative recovery for maker arguments; no second test suite and no new test function in `check.mjs`. Use the plan-distinct local names in shared design section 4.
- Permanent comments describe current behavior only and never name a plan, a phase, history, a TODO or a review finding; comments follow the repository documentation style (imperative doc comment opening, present-tense facts, no backstory).

**Tests:**
- New/changed/deleted: `check.mjs` (one script, 0 test functions added and 0 deleted; within REPO-RULES §3a). It adapts the cloth gravity-override block by zeroing `settings.windX` and `settings.windY`, and adds coherent assertion blocks for the opening structure (12 `"soft"` particles with only the top pinned, 12 ring constraints with every soft particle in two, 8 `"rope"` particles with only the top pinned, 7 rope constraints), constraint rest tolerance over all 190 constraints at tick 600, differing tick-zero soft-body and rope positions under `SEED + 1`, `makeRope` with the end pinned and with both ends free, and wind direction for positive `windX`, negative `windX` and positive `windY` with zero gravity.
- Fast gate: `node check.mjs` prints `ok`; `node --check` once per `js/` file including `js/softbody.js` and `js/rope.js`; `python3 -m py_compile serve.py`; `git diff --check`.
- Conditional gate: browser load, because `js/world.js` and new `js/` modules change the opening scene; run it once per tested revision per `AGENT-INSTRUCTIONS/LOCAL/gates.md` (own server process with captured PID on port 8912 under the `toy-physics-serve` lock, desktop and phone screenshots, zero console and page errors, advanced tick, counters).
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Run the browser load gate from `AGENT-INSTRUCTIONS/LOCAL/gates.md` against the root served by `python3 serve.py --port 8912` (the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json`) while holding the `toy-physics-serve` lock. Start the server with its own captured PID, stop only that PID after checking the port no longer listens, and release the lock afterward. Open the page at desktop 1280 by 720 and at phone 390 by 844. Confirm zero console and page errors, the tick counter advances, the counters read 3 bodies, 120 particles and 190 constraints, and both cloth patches, the soft-body loop and the rope are visible on the canvas and move under wind. Save a screenshot at each width showing the scene and the counters.
- **Reference element and objective proof (UI building):** the new visible soft-body loop and rope are drawn by the existing `drawWorld` particle and constraint path in `js/render.js`; their reference elements are the opening cloth patches and cloth constraints, and no CSS, control or other interface element changes. The screenshots at both widths show the four shapes and the counters; the headless assertions prove the wind direction and seeded placement.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `js/softbody.js` exports `makeSoftBodyLoop(world, center, radius, count)` creating a closed `"soft"` particle ring of `count` particles and `count` internal constraints, and `js/rope.js` exports `makeRope(world, origin, count, spacing, pinStart, pinEnd)` creating a `"rope"` chain of `count` particles and `count - 1` constraints whose ends pin or stay free according to `pinStart` and `pinEnd`.
- [ ] `js/world.js` has `settings.windX` and `settings.windY` applied as acceleration to unpinned particles in `integrateParticles`, keeps per-kind overrides and the `stepFallingBodies` call, leaves the substep order unchanged, and places one soft-body loop pinned through `pinParticle` and one rope from `world.rng` in `createOpeningState`; no `stepRigidBodies` call is added.
- [ ] `check.mjs` passes with the adapted override check, the unused side-effect cloth import removed, plan-distinct local names, and the opening-structure, seeded-placement, rope-end and wind-direction assertions.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports 0 test functions added and 0 deleted.
- [ ] Fast phase gate and the browser load conditional gate pass; no slow gate exists.
- [ ] `js/vec2.js`, `js/bodies.js`, `js/render.js`, `js/app.js`, `js/main.js`, `index.html`, `style.css` and `serve.py` are unchanged; no `docs/` page is stale or wrong; `docs/cloth.md` is not created in this phase; updated module headers and doc comments describe current behavior and name no plan or phase.
- [ ] Safety commit on branch `plan-a` and a revision-bound verification receipt naming base and tested head.
- [ ] On passing evidence: compress this file into `phases/done/A2-soft-bodies-and-ropes.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** soft-body loops and ropes are made from particles with internal distance constraints, opening placement of one loop and one rope follows the world seed, wind acceleration from world settings moves unpinned particles, and the headless check and browser load gate pass with both new shapes visible in the opening scene.
