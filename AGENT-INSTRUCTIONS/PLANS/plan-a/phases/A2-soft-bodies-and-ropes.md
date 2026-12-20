## Phase A2 - Soft bodies and ropes

**Status:** active.
**Depends on:** A4 (done, shared seam contract) and A2r (done, wind in settings and particle integration); A1 (done, cloth patch and constraint core).
**Scope:** build one soft-body loop maker and one rope maker in `js/cloth.js`, place one pinned soft-body loop and one rope from `world.rng` in `createOpeningState`, and prove loop structure, rope pinned and free ends and seeded placement in `check.mjs`. Wind integration, `settings` defaults, `stepWorld` substep order, `js/vec2.js`, `js/bodies.js` and `docs/` are outside this phase.
**Gate level:** standard - bounded DOM-free simulation behavior with no durable state, config or security seam. Targeted headless checks, the fast gate and the browser-load conditional gate bound the risk.
**Simplicity statement:** the loop carries ring constraints between consecutive particles only, with no cross-bracing or pressure model, and the rope is a vertical downward chain only. Both run at construction with fixed geometry passed in by the caller and no validation of odd counts or out-of-world origins. No legacy or defensive code is deleted, and no serialization, base-world or opening-scene alternative is added.

**Current state (verified):**
- `js/cloth.js` - module header `// Cloth patches and distance constraint solving for the world.`; imports `distance` from `./vec2.js`; exports `makeClothPatch(world, origin, columns, rows, spacing)` (kind `"cloth"`, ids `world.nextId++`, `{ id, kind, position, previous, pinned }`, pinned top row), `pinParticle(world, particle)`, `unpinParticle(world, particle)` and `solveClothConstraints(world, iterations)`; constraints are `{ a, b, rest }` holding particle object references.
- `js/world.js` - `createWorld(seed, width, height)` builds the world object literal with `rng: createRng(seed)`, `settings: { gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: -200, y: 0 } }`, empty `particles`, `constraints`, `bodies`, then calls `createOpeningState(world)` once. `createOpeningState(world)` calls `makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28)`, `makeClothPatch(world, { x: 120, y: 260 }, 10, 6, 28)`, `makeFallingCircle(world, { x: 200, y: 80 }, 18)`, `makeFallingCircle(world, { x: 320, y: 40 }, 14)`, `makeFallingCircle(world, { x: 420, y: 120 }, 22)` and returns the world. Nothing in the opening state calls `world.rng.next()` yet.
- `js/rng.js` - `createRng(seed)` returns `{ next() }`, which returns a number in `[0, 1)`.
- `js/vec2.js` - exports `distance(a, b)` beside five other pure helpers.
- `js/world.js` `stepWorld(world)` - each substep calls `integrateParticles(world, dt)`, `pullGrab(world)`, `stepFallingBodies(world, dt)`, `solveClothConstraints(world, world.settings.constraintIterations)`, `collideParticles(world)`, `collideBodies(world)` in that order.
- `js/render.js` `drawWorld(ctx, world, width, height)` - draws every `world.constraints` entry as a line and every `world.particles` entry as a dot, with pinned particles at radius 3 and free particles at radius 2, so any new particle and constraint is drawn with no render change.
- `check.mjs` - single inline script with no test functions; imports `createWorld, stepWorld, SEED` from `./js/world.js`, `./js/cloth.js` for side effects, `bodyOutline`, `recordEvent, applyEvent` and `distance`; asserts unique repeatable ids, identical traces of two `SEED` worlds over 600 ticks, the first pinned particle holding its tick-zero position, every constraint within 2 px of its rest length at tick 600, the zero-gravity `cloth` override, wind motion, the grab pull, and pin and unpin events.

**Read first (do not invent):**
- `js/cloth.js` - `makeClothPatch(world, origin, columns, rows, spacing)` particle and constraint shape, `kind` and `world.nextId++` convention, and the `distance` import; the new makers follow it.
- `js/world.js` - `createWorld(seed, width, height)`, `createOpeningState(world)`, `stepWorld(world)` and `world.rng`; the opening state is the only place this phase adds calls.
- `js/rng.js` - `createRng(seed)` and `next()` returning `[0, 1)`; the one seeded generator.
- `js/vec2.js` - `distance(a, b)`; no new helper is added.
- `js/events.js` - `pinParticle` and `unpinParticle` are the runtime pin seams; this phase adds no pin path.
- `js/render.js` - `drawWorld` already draws every particle and constraint; no render edit is needed.
- `check.mjs` - the inline assertion style and the 600-tick checks that every constraint stays within 2 px of rest.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md` - kind and id convention, `settings.kinds`, the opening cloth origins.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/phases/done/A2r-wind-in-world-settings-and-particle-integration.md` - wind contract and the fixed substep call order.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/phases/done/A4-shared-world-base-and-serialization-seam-contract.md` - A2 adds only `js/cloth.js` work, `createOpeningState` placements and imports; no base-world builder, serialization or second opening builder.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md` - A2 adds no new or reordered `stepWorld` calls, does not touch `js/bodies.js` or `js/vec2.js`, and adds one pinned soft-body loop and one rope placed from `world.rng` in `createOpeningState`.
- `docs/requirements.md` items 6, 7 and 12 - soft-body loop, rope with pinned or free ends, seeded placement.

**Build plan:**
1. `js/cloth.js`, header - change line 1 to `// Cloth patches, soft-body loops, ropes and distance constraint solving for the world.`
2. `js/cloth.js`, new export `makeSoftBodyLoop(world, center, radius, count, pinTop)` - append `count` particles of kind `"softbody"` around `center` at `radius` and return the new particles array. Particle `i` sits at angle `-Math.PI / 2 + (2 * Math.PI * i) / count`, position `{ x: center.x + radius * Math.cos(angle), y: center.y + radius * Math.sin(angle) }`, so particle 0 is the top of the loop. Each particle is `{ id: world.nextId++, kind: "softbody", position, previous: { ...position }, pinned: pinTop && i === 0 }`. Then for each `i` from 0 to `count - 1` push one constraint `{ a: particles[i], b: particles[(i + 1) % count], rest: distance(a.position, b.position) }` into `world.constraints`, giving a closed ring of `count` constraints whose rest lengths are the initial neighbour chords. Doc comment: imperative first sentence naming the loop, kind `softbody`, `pinTop` pinning particle 0 and the ring constraint rest lengths.
3. `js/cloth.js`, new export `makeRope(world, origin, count, spacing, pinFirst, pinLast)` - append `count` particles of kind `"rope"` in a vertical chain starting at `origin` and return them. Particle `i` has position `{ x: origin.x, y: origin.y + i * spacing }`, `previous: { ...position }`, `id: world.nextId++`, and `pinned: (i === 0 && pinFirst) || (i === count - 1 && pinLast)`. Add `count - 1` constraints between particle `i` and particle `i + 1` with `rest: distance(a.position, b.position)` (equal to `spacing`). Doc comment: imperative first sentence naming the chain, `pinFirst` and `pinLast` pinning the two ends, and the constraint rest length.
4. `js/world.js`, import line 3 - before: `import { makeClothPatch, solveClothConstraints } from "./cloth.js";`; after: `import { makeClothPatch, makeRope, makeSoftBodyLoop, solveClothConstraints } from "./cloth.js";`
5. `js/world.js`, `createOpeningState(world)` - keep the two `makeClothPatch` calls and the three `makeFallingCircle` calls first, in the same order and with the same arguments. Then append the seeded placement:
   - `const loopCenter = { x: 44 + (world.rng.next() - 0.5) * 16, y: 440 + (world.rng.next() - 0.5) * 16 };` then `makeSoftBodyLoop(world, loopCenter, 24, 10, true);`. The loop center lies in x 36 to 52 and y 432 to 448, so the loop spans x 12 to 76 and y 408 to 472, clear of the left wall, the cloth patches (x 120 to 372) and the floor.
   - `const ropeOrigin = { x: 100 + (world.rng.next() - 0.5) * 20, y: 430 + (world.rng.next() - 0.5) * 20 };` then `makeRope(world, ropeOrigin, 8, 10, true, false);`. The rope origin lies in x 90 to 110 and y 420 to 440, so the chain spans x 90 to 110 and y 420 to 510 with its first particle pinned and its last particle free, clear of the loop and inside a 390 px wide, 540 px tall world.
   - Keep `return world;` last. Update the `createOpeningState` doc comment to state it appends the seeded opening cloth patches, falling circles, soft-body loop and rope, and update the `createWorld` doc comment only enough to state the opening scene includes the seeded soft-body loop and rope.
6. `check.mjs`, import line 4 - before: `import "./js/cloth.js";`; after: `import { makeRope } from "./js/cloth.js";`
7. `check.mjs`, header line 1 - add soft-body loop, rope and seeded placement to the listed checks.
8. `check.mjs`, inline checks in the existing style (no test function added). Add the following blocks at the stated places.

   After the existing id checks (after line 20) and before the 600-tick loop:
   - Same-seed tick-zero positions: `JSON.stringify(first.particles.map((particle) => particle.position))` equals the same for `second`.
   - Seeded placement: `const otherSeed = createWorld(SEED + 1, 960, 540);` and, naming `placed = (world, kind) => world.particles.filter((particle) => particle.kind === kind).map((particle) => ({ ...particle.position }))`, both `JSON.stringify(placed(first, "softbody"))` differs from `JSON.stringify(placed(otherSeed, "softbody"))` and `JSON.stringify(placed(first, "rope"))` differs from `JSON.stringify(placed(otherSeed, "rope"))`. Also the `"cloth"` positions equal those of `otherSeed`, because cloth placement is fixed.
   - Opening loop: `const loop = first.particles.filter((particle) => particle.kind === "softbody");` has length 10. `loop[0].pinned` is true and every other loop particle is unpinned. `const loopConstraints = first.constraints.filter((constraint) => constraint.a.kind === "softbody" || constraint.b.kind === "softbody");` has length 10, every constraint in it has both endpoints `kind === "softbody"`, every loop particle appears in exactly two of them, and each `constraint.rest` equals `distance(constraint.a.position, constraint.b.position)` within `1e-9` and is greater than 0. Walk the ring from `loop[0]`: start at `loop[0]` with no previous particle, repeatedly take the one neighbour that is not the previous particle, and assert the walk visits all 10 particles once and returns to `loop[0]`.
   - Opening rope: `const rope = first.particles.filter((particle) => particle.kind === "rope");` has length 8. `rope[0].pinned` is true, `rope[7].pinned` is false and the six inner rope particles are unpinned. `const ropeConstraints = first.constraints.filter((constraint) => constraint.a.kind === "rope" || constraint.b.kind === "rope");` has length 7, every one joins two `"rope"` particles, and for each `i` from 0 to 6 there is a constraint with `a === rope[i]` and `b === rope[i + 1]`; each `constraint.rest` equals `distance(constraint.a.position, constraint.b.position)` within `1e-9` and is greater than 0.
   - Record for after the 600-tick loop: `const loopTopStart = { ...loop[0].position };`, `const ropeTopStart = { ...rope[0].position };`, `const loopBottom = loop.reduce((lowest, particle) => (particle.position.y > lowest.position.y ? particle : lowest));`, `const loopBottomStart = { ...loopBottom.position };`, `const ropeBottomStart = { ...rope[7].position };`.

   After the existing 600-tick constraint-stretch check (after line 52):
   - `loop[0].position` equals `loopTopStart` and `rope[0].position` equals `ropeTopStart` (the pinned anchors held), while `loopBottom.position` differs from `loopBottomStart` and `rope[7].position` differs from `ropeBottomStart` (the opening loop and rope moved under gravity and wind). The existing every-constraint 2 px rest check at tick 600 already covers the loop and rope constraints.

   After the existing event checks (after line 100), on scratch worlds:
   - Free ends: `const freeWorld = createWorld(SEED, 960, 540); const freeRope = makeRope(freeWorld, { x: 40, y: 40 }, 4, 10, false, false);` record `freeRope` positions, call `stepWorld(freeWorld)`, and assert every `freeRope[i].position.y` is greater than its tick-zero `y`.
   - First end pinned only: `const topWorld = createWorld(SEED, 960, 540); const topRope = makeRope(topWorld, { x: 40, y: 40 }, 4, 10, true, false);` record positions, call `stepWorld(topWorld)`, assert `topRope[0].position` equals its tick-zero position and `topRope[3].position.y` is greater than its tick-zero `y`.
   - Last end pinned only: `const bottomWorld = createWorld(SEED, 960, 540); const bottomRope = makeRope(bottomWorld, { x: 40, y: 40 }, 4, 10, false, true);` record positions, call `stepWorld(bottomWorld)`, assert `bottomRope[3].position` equals its tick-zero position and `bottomRope[0].position` differs from its tick-zero position in `x` or `y`.

9. `docs/` - no page is created, updated or deleted in this phase. `docs/requirements.md` items 6, 7 and 12 already state this behavior, and `docs/cloth.md` is created in A3.

**Callers / wiring to update:**
- `js/world.js:3` - import `makeRope` and `makeSoftBodyLoop` from `./cloth.js`.
- `js/world.js:56` `createOpeningState` - append the seeded loop and rope calls and update its doc comment.
- `js/cloth.js` - new exports consumed only by `createOpeningState` (both makers) and `check.mjs` (`makeRope`).
- `check.mjs:4` - named import `makeRope` from `./js/cloth.js` in place of the side-effect import.
- `js/render.js`, `js/app.js`, `js/main.js`, `js/events.js`, `js/bodies.js`, `js/vec2.js`, `index.html`, `style.css` - no edit; `drawWorld` already draws every particle and constraint and the particle and constraint counters already read the array lengths.

**Config / schema / migrations:**
- No config key, schema, migration or settings default changes. The existing `settings.kinds` map accepts `"softbody"` and `"rope"` keys with no default entry; an empty map applies the world gravity and damping.
- Retained records and their named consumer/owner: none; no record, log or receipt is added.

**Touched files:**
<!-- touched-files:start -->
- `js/cloth.js` - changed: add `makeSoftBodyLoop` and `makeRope` exports and update the header line.
- `js/world.js` - changed: import the two makers and append the seeded soft-body loop and rope in `createOpeningState`, with doc comment updates.
- `check.mjs` - changed: seeded placement, loop ring, rope chain and pinned and free end inline checks, and the header line.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not add, remove or reorder any `stepWorld` substep call. The order `integrateParticles`, `pullGrab`, `stepFallingBodies`, `solveClothConstraints`, `collideParticles`, `collideBodies` stays as it is.
- Do not edit `js/bodies.js`, `js/vec2.js`, `js/render.js`, `js/events.js`, `js/app.js`, `js/main.js`, `index.html`, `style.css` or `solveClothConstraints` and `integrateParticles`.
- Do not change `createWorld`'s settings defaults, the two `makeClothPatch` calls or the three `makeFallingCircle` calls in `createOpeningState`. Do not add a second opening-scene builder, `createBaseWorld`, serialization, `js/scenarios.js`, presets or replay code.
- Do not add a second module or a second pin path: the makers live in `js/cloth.js`, construction sets `pinned` as `makeClothPatch` does, and runtime pinning remains `pinParticle` and `unpinParticle`.
- All placement randomness for the opening loop and rope comes only from `world.rng.next()` through `js/rng.js`. Do not use `Math.random`, a second generator or a hardcoded extra seed.
- Do not hardcode values that make a check pass without the behavior, and do not add tests, test files or docs pages beyond the listed inline checks.
- No plan, phase or history wording in source comments. Every changed header and doc comment states present behavior in one imperative sentence plus at most the facts the signature does not show.

**Tests:**
- New/changed/deleted: `check.mjs` (single inline script, 0 new test functions, no test file added or deleted) - inline blocks listed in build step 8 cover same-seed tick-zero positions, seeded loop and rope placement differing with the seed while cloth positions stay fixed, the opening loop ring of 10 particles and 10 rest-length constraints, the opening rope chain of 8 particles and 7 constraints with a pinned first and free last end, the pinned anchors holding and the free loop bottom and rope bottom moving over 600 ticks, and `makeRope` with free ends, only the first end pinned and only the last end pinned. The existing unique-id, 600-tick trace equality, 2 px rest-stretch, override, wind, grab and event checks stay unchanged.
- Fast gate: `node check.mjs`, `node --check` on every `js/*.js` file and `check.mjs`, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load is required because `js/cloth.js`, `js/world.js` and `check.mjs` change. Run it as `AGENT-INSTRUCTIONS/LOCAL/gates.md` states under the `toy-physics-serve` lock with `python3 serve.py --port 8912`, a captured own server PID and the stop-and-confirm release: at desktop width 1280x800 and phone width 390x844 confirm the page loads with zero console errors, the tick, bodies, particles and constraints counters move, and a saved screenshot at each width shows the opening soft-body loop and rope beside the two cloth patches, drawn by the same `drawWorld` code as the cloth patch particles and constraints (the reference element, no new style), with the loop and rope inside the canvas. Agent generation is not triggered.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** not required.
- Not required - automated phase gates prove acceptance. The browser-load conditional gate above is the visual proof of the opening loop and rope at desktop and phone width.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `makeSoftBodyLoop(world, center, radius, count, pinTop)` in `js/cloth.js` appends `count` kind `"softbody"` particles on the circle, pins particle 0 when `pinTop` is true, and adds one rest-length constraint between each consecutive pair including last to first.
- [ ] `makeRope(world, origin, count, spacing, pinFirst, pinLast)` in `js/cloth.js` appends `count` kind `"rope"` particles in a vertical chain with pinned or free first and last ends and `count - 1` rest-length constraints.
- [ ] `createOpeningState` keeps the existing two cloth patches and three falling circles in the same order and arguments, then appends one pinned soft-body loop (10 particles, radius 24, center from `world.rng`) and one rope (8 particles, spacing 10, first end pinned, last end free, origin from `world.rng`), with seeded placement inside a 390 wide, 540 tall world.
- [ ] `check.mjs` new inline checks pass and the existing checks pass unchanged, including every constraint within 2 px of rest after 600 ticks for the cloth, loop and rope constraints.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports 0 test functions added and 0 deleted. Any line counts are observations, not gates.
- [ ] Fast phase gate and the browser-load conditional gate from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` §1 pass; no slow gate exists. The browser server started under the `toy-physics-serve` lock was stopped with its captured PID and the lock released.
- [ ] No `docs/` page is due from this phase. `docs/cloth.md` is A3's, and no changed comment or doc refers to a plan.
- [ ] `stepWorld`, `integrateParticles`, `solveClothConstraints`, `js/bodies.js`, `js/vec2.js`, `js/render.js`, settings defaults, `index.html`, `style.css`, `js/main.js`, `js/app.js` and `js/events.js` are unchanged.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence only when separate acceptance was required.
- [ ] On passing evidence: compress this file into `phases/done/A2-soft-bodies-and-ropes.md` (frozen contract only) and flip the `full-plan.md` A2 status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase A3 and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** the opening scene simulates two cloth patches plus one seeded pinned soft-body loop and one seeded rope with a pinned first end and free last end, `makeSoftBodyLoop` and `makeRope` build a closed loop and pinned or free chains, and gates are green.
