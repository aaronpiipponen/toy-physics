## Phase A2 - Soft bodies and ropes

**Status:** active.
**Depends on:** A1 (done, `phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md`).
**Scope:** add soft-body loops and ropes to the particle core, add a wind force in world settings, and put one soft body and one rope into the opening state at seeded placement (requirements items 6, 7, 10 and 12). Soft-body particles carry `kind: "soft"`, rope particles carry `kind: "rope"`, and both kinds enter `world.particles` and `world.constraints` so the existing constraint pass and renderer cover them with no solver or render change.
**Gate level:** standard - bounded simulation behavior in the DOM-free core, no durable state, config file, security seam or UI change; targeted headless checks plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase adds two makers, one settings value and one opening-state placement. It assumes the opening calls pass an even segment count for the soft body and positive sizes for both makers, and adds no validation, no per-kind wind override, no pressure or volume model, no self-collision and no new pin helper. Pinning stays the maker-time `pinned` flag the cloth maker already uses. Tearing, runtime pin and unpin, and cloth presets belong to A3.

**Current state (verified):**
- `js/world.js:16-27` - `createWorld(seed, width, height)` builds `{ seed, rng, tick, width, height, settings: { gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {} }, particles: [], constraints: [], bodies: [] }` and calls `createOpeningState(world)` before returning. There is no `nextId`, no `grab`, and no wind key.
- `js/world.js:33-40` - `createOpeningState(world)` adds two cloth patches through `makeClothPatch` at `{x: 120, y: 60}` and `{x: 480, y: 60}` (10 by 6, spacing 28) and three `makeFallingCircle` bodies at `(200, 80, r18)`, `(320, 40, r14)` and `(420, 120, r22)`. Nothing consumes `world.rng` yet.
- `js/world.js:43-56` - `integrateParticles(world, dt)` skips pinned particles, reads per-kind `gravityY` and `damping` from `settings.kinds[particle.kind]` with world-value fallback, and adds only the gravity step to y. `stepWorld(world)` at `js/world.js:93-103` runs two substeps of integration, `stepFallingBodies`, `solveClothConstraints(world, world.settings.constraintIterations)`, `collideParticles` and `collideBodies`, then increments `tick`.
- `js/cloth.js:5-31` - `makeClothPatch(world, origin, columns, rows, spacing)` stamps `{ kind: "cloth", position, previous, pinned: row === 0 }`, adds structural constraints `{ a, b, rest }` holding particle object references, and returns `grid.flat()`. `solveClothConstraints(world, iterations)` at `js/cloth.js:34` solves every entry in `world.constraints`, so new makers need no solver change. No `pinParticle` or `unpinParticle` helper exists in the tree.
- `js/rng.js:2-12` - `createRng(seed)` returns an object with only `next()`, returning a value in [0, 1).
- `js/render.js:15-25` - draws every constraint and every particle regardless of kind, pinned particles at radius 3 and free particles at radius 2. `js/app.js` counters are generic particle and constraint lengths. No render, app, page or stylesheet change is needed.
- `check.mjs` - builds the opening world twice at 960 by 540, steps 600 ticks and asserts twin equality, tick zero positions for every pinned particle, every constraint within 2 pixels of rest length, and the A1 cloth gravity override stillness. A scratch prototype of this phase's design (same makers, wind and placement) settled with worst constraint error 0.04 pixels, and every unpinned particle gained x under wind alone, so the existing 2 pixel sweep and the new wind assertion below both hold with margin.

**Read first (do not invent):**
- `docs/requirements.md` items 6, 7, 10 and 12.
- `js/world.js`, `js/cloth.js`, `js/rng.js`, `js/vec2.js` (`distance(a, b)` at line 22), `js/render.js` and `check.mjs` - the signatures above.
- `phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md` - the frozen `settings.kinds` contract this phase must not disturb.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**
1. `js/cloth.js` - add `makeSoftBody(world, center, radius, segments)`. Particle `i` sits at angle `-Math.PI / 2 + 2 * Math.PI * i / segments` from `center` at `radius` (particle 0 at the top), carries `{ kind: "soft", position, previous: { ...position }, pinned: i === 0 }`, and is pushed to `world.particles`. Constraints, each `{ a, b, rest: distance(a.position, b.position) }` pushed to `world.constraints`: the ring `i` to `(i + 1) % segments` for every `i`, the chords `i` to `(i + 2) % segments` for every `i`, and the diameters `i` to `i + segments / 2` for `i < segments / 2`. Return the particle array. Add a doc comment in the file's existing style.
2. `js/cloth.js` - add `makeRope(world, origin, segments, spacing, pinStart, pinEnd)`. Particle `i` sits at `{ x: origin.x, y: origin.y + i * spacing }`, carries `{ kind: "rope", position, previous: { ...position }, pinned: (i === 0 && pinStart) || (i === segments - 1 && pinEnd) }`, and consecutive particles gain a constraint with `rest: spacing`. Return the particle array. Doc comment in the existing style.
3. `js/world.js` - `createWorld` settings gain `wind: { x: 140, y: 0 }`. `integrateParticles` computes `windStepX = world.settings.wind.x * dt * dt` and `windStepY = world.settings.wind.y * dt * dt` once per call and adds them to the x and y position updates beside the gravity step, for every particle regardless of kind. Extend the `integrateParticles` doc comment to name the wind application. Import `makeSoftBody` and `makeRope` beside `makeClothPatch` in the existing import from `./cloth.js`.
4. `js/world.js` - `createOpeningState(world)` gains, after the two cloth patches and before the falling circles, in this exact order: `const softX = 780 + world.rng.next() * 120;`, `const softY = 280 + world.rng.next() * 80;`, `makeSoftBody(world, { x: softX, y: softY }, 28, 8);`, then `makeRope(world, { x: 740 + world.rng.next() * 140, y: 40 }, 10, 24, true, false);`. These three `rng.next()` calls are the first consumption of `world.rng` in the opening state and their order is the seeded placement contract. Update the `createOpeningState` doc comment to name the soft body and rope.
5. `check.mjs` - import `makeSoftBody` and `makeRope` by name from `./js/cloth.js` in place of the side-effect import. After the existing sweeps, assert the opening counts: 8 particles with `kind: "soft"` and 10 with `kind: "rope"`. Assert wind: build a fresh world, set `settings.gravityY = 0` and `settings.kinds = {}`, record tick zero positions, step one tick, and assert every unpinned particle's x is greater than its tick zero x (the default wind `{ x: 140, y: 0 }` stays in force). Assert maker end pinning directly: on a fresh world, `makeRope(world, { x: 100, y: 100 }, 4, 20, false, true)` returns 4 rope particles with the first unpinned and the last pinned, and `makeSoftBody(world, { x: 300, y: 300 }, 28, 8)` returns 8 soft particles with only particle 0 pinned and exactly 20 constraints referencing soft particles. Add `overridden.settings.wind = { x: 0, y: 0 };` beside the existing gravity override in the A1 stillness block so wind cannot move the zero-gravity cloth. Leave the twin determinism, pinned tick zero and 2 pixel settle sweeps unchanged; they now cover the new kinds.
6. Docs: no `docs/` page changes in this phase. `docs/cloth.md` belongs to A3 per the plan. No `README.md` change: the README names soft bodies generically and makes no completeness claim about ropes, so nothing it states turns false in this phase.

**Callers / wiring:**
- `js/world.js` - the only caller of the new makers is `createOpeningState`. `js/main.js` calls `createWorld` and `stepWorld` with unchanged signatures. `js/render.js` and `js/app.js` need no change: constraints, particles and counters are kind-agnostic.
- `check.mjs` - imports the makers by name; no other caller exists.

**Config / schema:**
- `settings.wind` joins world settings as `{ x: 140, y: 0 }`, an acceleration in pixels per second squared applied like gravity. Retained records: none.

**Touched files:**
<!-- touched-files:start -->
- `js/cloth.js` - changed: `makeSoftBody` and `makeRope` makers.
- `js/world.js` - changed: `settings.wind`, wind in particle integration, seeded soft body and rope in the opening state, maker imports and doc comments.
- `check.mjs` - changed: maker imports, opening kind counts, wind assertion, maker pinning assertions, wind zeroing in the A1 override block.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Shared step-core files `js/world.js` and `js/vec2.js` change only as the full plan scopes this phase: particle integration, settings and opening state in `js/world.js`, and no `js/vec2.js` change at all.
- No `pinParticle` or `unpinParticle` helper, no particle ids and no `world.grab`: none exist in the tree, and this phase adds none. Maker-time `pinned` flags are the only pin path used.
- All randomness from `world.rng` in the order step 4 names. No `Math.random` in the core.
- No build step, backend, dependency, external asset or absolute path. No new UI element, page or stylesheet rule.
- Permanent comments never name a plan or a phase, and describe current behavior only.

**Tests:**
- Adapt `check.mjs` in place with the assertions in build step 5. Zero new test functions; the phase extends the one script.
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load, because the opening scene and the step change.
- Slow gate: none.

**Acceptance test:**
- Executor: agent. Run `node check.mjs` and confirm it prints `ok`. Serve the root with `python3 serve.py` under the `toy-physics-serve` lock, open the page at desktop width, and confirm the soft-body loop hangs from its pinned top particle clear of both cloth patches, the rope hangs from its pinned first particle and bends under the wind, the counters read 138 particles and 237 constraints, and the console carries no error. Repeat the load check at phone width for zero console errors and an advancing tick.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `makeSoftBody` builds a pinned-top loop with ring, chord and diameter constraints, and `makeRope` builds a chain with independent start and end pinning, both solved by the existing constraint pass.
- [ ] `settings.wind` applies in particle integration for every kind, and the opening soft body and rope sit at the seeded placement step 4 fixes.
- [ ] `check.mjs` proves seeded twin determinism, pin stillness, the 2 pixel settle sweep over all kinds, wind displacement and maker pinning, with zero new test functions.
- [ ] Named checks pass and the browser load shows the hanging loop and the swinging rope.
- [ ] Safety commit on branch `plan-a` and a verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/<id>-<title>.md` and flip the `full-plan.md` status row to `done`.

**Exit:** the opening state shows two cloth patches, a hanging soft-body loop and a wind-bent rope, all settling in fixed ticks from world settings.
