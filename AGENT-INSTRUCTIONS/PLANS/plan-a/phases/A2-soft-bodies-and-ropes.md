## Phase A2 - Soft bodies and ropes

**Status:** active.
**Depends on:** A1 frozen contract (`phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md`), A1r frozen contract (`phases/done/A1r-step-order-contract.md`), and A2r frozen contract (`phases/done/A2r-check-script-blocks-independent.md`), which declares the `check.mjs` blocks after the replay loop independent and merge-ready.
**Scope:** add `makeSoftBody` and `makeRope` particle makers in `js/cloth.js`; add `settings.windX` to world settings and apply it in particle integration; add one soft body and one pinned-start rope to the opening state; extend the existing `check.mjs` assertions inside the region declared by A2r to cover the soft and rope kinds, the closed loop, the pinned rope start and wind. Items 6, 7, 10 and 12 in `docs/requirements.md`. The shared design for the `check.mjs` region is `PLANS/shared/plan-e-coding-done+plan-a-coding-done.md`. Seeded placement follows the opening-scene convention: `createWorld(SEED, ...)` builds the scene at fixed coordinates in `createOpeningState`, and the makers take explicit positions and draw no randomness.
**Gate level:** standard - bounded simulation behavior in the DOM-free core, no durable state, config migration or security seam. Targeted headless checks, the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase handles two makers, one wind setting and two opening placements. It does not handle tearing, runtime pin and unpin helpers, cloth presets, per-kind wind, particle-body collision or scenarios. The soft loop carries perimeter constraints only, with no chord bracing. The makers carry no argument validation, and `createWorld` always sets every setting `integrateParticles` reads, so integration carries no defensive guard. Two carry-overs from the frozen A1 and A1r contracts ride along in the same edits: the `settings.kinds` guard comes out of `integrateParticles`, and the three constant doc comments in `js/world.js` become noun phrases.

**Current state (verified):**
- `js/world.js:16` - `createWorld(seed, width, height)` builds settings `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {} }` at line 23 and calls `createOpeningState(world)`. No `windX` exists.
- `js/world.js:33` - `createOpeningState(world)` calls `makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28)` and `makeClothPatch(world, { x: 540, y: 80 }, 8, 5, 26)`, then `makeFallingCircle` at `{ x: 200, y: 80 }` with radius 18, at `{ x: 320, y: 40 }` with radius 14, and at `{ x: 420, y: 120 }` with radius 22.
- `js/world.js:43` - `integrateParticles(world, dt)` skips pinned particles, reads `world.settings.kinds?.[particle.kind]` at line 46, applies per-kind gravity and damping overrides, and moves `position` by the verlet velocity plus `gravityStep` on y at line 54. No horizontal acceleration is applied.
- `js/world.js:6,9,12` - the doc comments above `FIXED_DT`, `SUBSTEPS` and `SEED` open with the imperative "Return". The A1r frozen contract carries these three rewrites into A2.
- `js/world.js:102` - `stepWorld(world)` runs two substeps in the order `integrateParticles`, `stepFallingBodies`, `solveClothConstraints(world, world.settings.constraintIterations)`, `collideParticles`, `collideBodies`, with the grab call slot between steps 1 and 2 holding no call. The doc comment at lines 92 to 101 states this order. This phase changes no step order and no signature.
- `js/cloth.js:5` - `makeClothPatch(world, origin, columns, rows, spacing)` stamps `kind: "cloth"`, pins row 0, adds neighbor constraints with `rest` from `distance` in `js/vec2.js:22`, and returns `grid.flat()`. `js/cloth.js:34` - `solveClothConstraints(world, iterations)` satisfies every constraint in `world.constraints`. Particle shape is `{ kind, position, previous, pinned }` and constraint shape is `{ a, b, rest }`. No `makeSoftBody`, `makeRope`, `pinParticle` or `unpinParticle` exists. A3 creates the pin helpers.
- `js/render.js:4` - `drawWorld(ctx, world, width, height)` draws every constraint in `world.constraints` at lines 15 to 19 and every particle in `world.particles` at lines 21 to 25, so the makers need no render change. `js/main.js:16` builds the world through `createWorld(SEED, canvas.width, canvas.height)` and lines 46 and 52 call `stepWorld` and `drawWorld` with unchanged signatures.
- `check.mjs:38` to `40` carry the A2r comment declaring the blocks after the replay loop independent and merge-ready. The replay equality assertions end at line 37. The pinned-particle block runs lines 41 to 46, the all-constraints-within-rest block lines 47 to 54, and the zero-gravity override block lines 55 to 68, ending with the single final `console.log("ok");` at line 69. `check.mjs` is one script with no test functions.
- A prototype of this phase run against the current tree measured particle counts of 100 cloth, 10 soft and 8 rope with 1 pinned rope particle, a closed soft loop, a maximum constraint error of 0.03 pixels at tick 600 (inside the 2 pixel tolerance asserted at `check.mjs:51`), and zero cloth movement in the override block with `windX` zeroed. The implementer proves the same numbers through `check.mjs` rather than trusting the prototype.

**Read first (do not invent):**
- `docs/requirements.md` items 6, 7, 10, 11, 12 and 14.
- `js/cloth.js` - `makeClothPatch` and `solveClothConstraints` signatures, the particle shape and the constraint shape.
- `js/world.js` - `createWorld`, `createOpeningState`, `integrateParticles`, `stepWorld` and its doc comment.
- `js/vec2.js:22` - `distance(a, b)`.
- `js/render.js` - the constraint and particle loops in `drawWorld`.
- `check.mjs` - the A2r comment at lines 38 to 40, the replay loop at lines 19 to 37, and the three assertion blocks after the comment.
- `PLANS/shared/plan-e-coding-done+plan-a-coding-done.md` - the target merged shape of `check.mjs` and the rule that A2 edits stay inside plan-a block region.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**

1. `js/cloth.js` - add two exported makers after `makeClothPatch`, following the pattern at `js/cloth.js:5`, with the same particle and constraint shapes:
   - `export function makeSoftBody(world, center, radius, segments)` - append `segments` particles evenly on a circle. Particle `i` sits at angle `-Math.PI / 2 + (2 * Math.PI * i) / segments`, position `{ x: center.x + radius * Math.cos(angle), y: center.y + radius * Math.sin(angle) }`, `previous` a copy of position, `kind: "soft"`, `pinned: false`. Add a perimeter constraint between particle `i` and particle `(i + 1) % segments` for every `i`, with `rest` from `distance(a.position, b.position)`, so the closing pair holds the last and first particles. Return the particle array. No chords.
   - `export function makeRope(world, origin, segments, spacing, pinnedStart)` - append `segments + 1` particles in a row along +x. Particle `i` sits at `{ x: origin.x + i * spacing, y: origin.y }`, `previous` a copy of position, `kind: "rope"`, `pinned: pinnedStart && i === 0`. Add one constraint between each pair of consecutive particles with `rest: spacing`. Return the particle array.
2. `js/world.js` - four edits, no signature change:
   - Extend the import at line 3 to `import { makeClothPatch, makeRope, makeSoftBody, solveClothConstraints } from "./cloth.js";`.
   - `createWorld` settings gain `windX: 120`, in the same units as `gravityY` (pixels per second squared).
   - `integrateParticles` gains `const windStep = world.settings.windX * dt * dt;` beside `gravityStep`, and the x move at line 54 becomes `particle.position.x += vx + windStep;`, applied to every non-pinned particle regardless of kind. In the same edit, `world.settings.kinds?.[particle.kind]` at line 46 becomes `world.settings.kinds[particle.kind]` (A1 carry-over).
   - Rewrite the three constant doc comments at lines 6, 9 and 12 as noun phrases: "The fixed duration in seconds of one simulation tick.", "The number of substeps in one fixed tick.", "The fixed seed of the opening scene." (A1r carry-over, comment text only). In the same edit, keep the two function doc comments accurate: the `createOpeningState` comment at line 32 gains the soft body and rope beside the cloth patches and falling circles, and the `integrateParticles` comment at line 42 gains wind beside gravity and damping.
   - `createOpeningState` calls `makeSoftBody(world, { x: 790, y: 170 }, 46, 10)` and `makeRope(world, { x: 430, y: 44 }, 7, 24, true)` after the two cloth patches and before the falling circles.
3. `check.mjs` - adapt assertions in place inside the A2r region. Add no test functions and keep exactly one final `console.log("ok");`:
   - Insert kind-count and closed-loop assertions at the head of the declared region, immediately after the A2r comment lines at 38 to 40 (which stay in place as the region boundary) and before the pinned-particle loop. The assertions read `first` only:
     - Exactly 10 particles carry `kind === "soft"`, exactly 8 carry `kind === "rope"`, and exactly 1 rope particle is pinned. Throw an error naming the kind and the expected and actual counts otherwise.
     - A constraint in `first.constraints` joins the first and last soft particles, in either order. Throw otherwise.
   - Keep the pinned-at-tick-zero loop and the all-constraints-within-2-pixels loop unchanged. They now cover the rope start pin and every soft and rope constraint at tick 600.
   - In the zero-gravity override block, set `overridden.settings.windX = 0;` before the single `stepWorld(overridden)` call, so the block isolates the gravity override from wind. Leave the rest of the block unchanged.
   - Import no plan-e code. No `js/clock.js` import and no `node:fs` import. Unioning the imports and keeping every block from both plans belongs to the release merge, per the shared design.
4. No `docs/` page changes in this phase: `docs/requirements.md` items 6, 7 and 10 state this behavior, `README.md` states no counts or placements this phase changes, and `docs/cloth.md` belongs to A3. No render, app, main, server or stylesheet changes.

**Callers / wiring to update:**
- `js/world.js` `createOpeningState` - the only caller of the makers. `js/main.js` calls `createWorld`, `stepWorld` and `drawWorld` with unchanged signatures, and `js/app.js` reads world counters through the existing wiring. `js/render.js` `drawWorld` needs no edit; it iterates `world.particles` and `world.constraints`. `js/bodies.js` is untouched.

**Config / schema / migrations:**
- `settings.windX` joins world settings at `js/world.js:23`, default 120. World settings are a plain object that the scenarios side saves whole, per `full-plan.md`, so `windX` saves with a scenario with no further step. Retained records: none. No schema or migration exists in this static tree.

**Touched files:**
<!-- touched-files:start -->
- `js/cloth.js` - changed: add `makeSoftBody` and `makeRope` makers after `makeClothPatch`
- `js/world.js` - changed: `settings.windX`, wind term and `settings.kinds` guard removal in `integrateParticles`, soft body and rope in `createOpeningState`, three constant doc comments rewritten as noun phrases
- `check.mjs` - changed: kind-count and closed-loop assertions at the head of the A2r region, `windX` zeroed in the override block
- Adds: `settings.windX` key on world settings in `js/world.js`; nothing else
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Shared step-core files `js/world.js` and `js/vec2.js` change only through a coordinator resolution with the rigid-body plan, per plan scope. This phase touches `js/world.js` at the seams named above and does not touch `js/vec2.js`.
- No build step, backend, dependency, external asset or absolute path. Every asset path stays relative.
- All randomness comes from `js/rng.js`. No `Math.random` anywhere in the core, and the makers draw no randomness.
- No chord constraints in soft loops, no second constraint path, no per-kind wind, no argument validation in the makers, and no defensive guard on settings `createWorld` always sets.
- No assertion in `check.mjs` deleted, moved relative to its dependencies or altered beyond build step 3. The A2r comment lines stay at the head of the declared region, and exactly one final `console.log("ok");` stays the last line.
- No plan identifiers in permanent comments. No `js/clock.js` or `node:fs` import in `check.mjs`.

**Tests:**
- New/changed/deleted: `check.mjs` only, adapted in place as in build step 3. Zero new test functions (the script has none; the REPO-RULES section 3a cap of 3 stays unused). No existing test function is adapted because the script holds none.
- Fast gate: `node check.mjs` prints `ok`; `node --check` once per `js/` file; `python3 -m py_compile serve.py`; `git diff --check`.
- Conditional gates: browser load, because the opening scene and a `js/` module change. Serve the root under the `toy-physics-serve` lock per `AGENT-INSTRUCTIONS/LOCAL/gates.md`, confirm moving counters and zero console errors, and look at a screenshot at desktop width and at phone width.
- Slow gate (over two minutes): none, and no command in this phase is expected to reach that bound.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Serve the root with `python3 serve.py` under the `toy-physics-serve` lock on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json`, open the page at desktop width, and confirm: the particle counter includes the soft body and rope particles, both cloth patches render, the rope hangs from its pinned left end and swings right under wind, the soft loop falls and settles on the floor, and the console carries no error. At phone width confirm zero console errors and moving counters.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `makeSoftBody` builds a closed perimeter loop of `kind: "soft"` particles with the closing constraint, and `makeRope` builds a chain of `kind: "rope"` particles with an optional pinned start.
- [ ] `settings.windX` applies in `integrateParticles` to every non-pinned particle, and the `settings.kinds` access carries no defensive guard.
- [ ] The three constant doc comments in `js/world.js` read as noun phrases, and the `createOpeningState` and `integrateParticles` doc comments name the soft body, rope and wind the phase adds.
- [ ] The opening state holds both cloth patches, one soft body and one rope, and `check.mjs` asserts kind counts, loop closure, the rope pin, settle within tolerance and the override behavior, with the A2r comment intact and one final `console.log("ok");` last.
- [ ] No `js/clock.js` or `node:fs` import in `check.mjs` and no `docs/` page created, updated or deleted, because `docs/requirements.md` already states this behavior and `docs/cloth.md` belongs to A3.
- [ ] Named checks pass, including the browser load at desktop width and phone width with zero console errors.
- [ ] Test budget respected (REPO-RULES section 3a); the receipt reports functions added and deleted as zero and zero.
- [ ] Safety commit on branch `plan-a` and a verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/A2-soft-bodies-and-ropes.md` (frozen contract only) and flip the `full-plan.md` status row for A2 to `done`.

**Exit:** soft-body loops and ropes simulate from the seeded opening placement, wind pushes every free particle, every constraint settles within tolerance at tick 600, and the `check.mjs` region declared by A2r carries the A2 assertions ready for the release merge.
