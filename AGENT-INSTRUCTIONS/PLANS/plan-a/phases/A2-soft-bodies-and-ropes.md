## Phase A2 - Soft bodies and ropes

**Status:** active.
**Depends on:** A1 frozen contract (`phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md`): `settings.kinds` per-kind gravity and damping overrides, `kind` stamped by `makeClothPatch`, two opening cloth patches, and the 600 tick settle proof in `check.mjs`.
**Scope:** add `makeSoftBody` and `makeRope` particle makers in `js/cloth.js`; add `settings.windX` to world settings and apply it in particle integration; add one soft body and one pinned-start rope to the opening state; extend the existing `check.mjs` assertions to cover the new kinds, the closed loop, pinned rope start and wind. Items 6, 7, 10 and 12 in `docs/requirements.md`. Seeded placement follows the established opening-scene convention: `createWorld(SEED, ...)` builds the scene at fixed coordinates in `createOpeningState`, and the makers below take explicit positions and draw no randomness.
**Gate level:** standard - bounded simulation behavior in the DOM-free core, no durable state, config migration or security seam; targeted headless checks plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase handles two makers, one wind setting and the opening placements. It does not handle tearing, runtime pin/unpin helpers, cloth presets, wind per kind, collision between particles and bodies, or scenarios. No chord bracing inside soft loops, no validation of maker arguments, and no defensive guards on settings that `createWorld` always sets. The A1 carry-over (drop the defensive `?.` on `settings.kinds`) is folded into the wind edit in `integrateParticles`.

**Current state (verified):**
- `js/world.js:16` - `createWorld(seed, width, height)` builds settings `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {} }` and calls `createOpeningState(world)`. No `windX` exists yet.
- `js/world.js:33` - `createOpeningState(world)` calls `makeClothPatch(world, {x: 120, y: 60}, 10, 6, 28)`, `makeClothPatch(world, {x: 540, y: 80}, 8, 5, 26)`, then three `makeFallingCircle` calls at `{x: 200, y: 80}`, `{x: 320, y: 40}`, `{x: 420, y: 120}`.
- `js/world.js:43` - `integrateParticles(world, dt)` skips pinned particles, reads `world.settings.kinds?.[particle.kind]` (the A1 carry-over), applies per-kind gravity and damping overrides, and moves `position` by verlet velocity plus `gravityStep` on y. No horizontal acceleration is applied.
- `js/world.js:102` - `stepWorld(world)` runs two substeps of `integrateParticles`, `stepFallingBodies`, `solveClothConstraints(world, world.settings.constraintIterations)`, `collideParticles`, `collideBodies`, then increments `tick`. Its doc comment at `js/world.js:92` states this order and records that the grab call slot between steps 1 and 2 holds no call (A1r, done).
- `js/cloth.js:5` - `makeClothPatch(world, origin, columns, rows, spacing)` stamps `kind: "cloth"`, pins row 0, and adds neighbor constraints with `rest` from `distance` in `js/vec2.js:22`. `js/cloth.js:34` - `solveClothConstraints(world, iterations)` satisfies every constraint in `world.constraints`. No `pinParticle`, `unpinParticle`, particle ids, `world.grab`, or `js/events.js` exist in the tree; A3 creates the pin helpers.
- `js/render.js:4` - `drawWorld(ctx, world, width, height)` already draws every constraint in `world.constraints` and every particle in `world.particles`, so new makers need no render change.
- `check.mjs` - builds the opening world twice at 960 by 540, asserts deterministic positions after 600 ticks, pinned particles at tick zero positions, every constraint length within 2 pixels of rest, and that a zero cloth gravity override leaves cloth particles in place after one tick. It is one script with no test functions.

**Read first (do not invent):**
- `docs/requirements.md` items 6, 7, 10, 11, 12 and 14.
- `js/cloth.js` - `makeClothPatch` and `solveClothConstraints` signatures and the constraint shape `{ a, b, rest }`.
- `js/world.js` - `createWorld`, `createOpeningState`, `integrateParticles`, `stepWorld`.
- `js/vec2.js` - `distance(a, b)`.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**

1. `js/cloth.js` - add two exported makers after `makeClothPatch` (`export function`, following the pattern at `js/cloth.js:5`), same particle and constraint shapes as `makeClothPatch`:
   - `makeSoftBody(world, center, radius, segments)` - append `segments` particles evenly on a circle: particle `i` at angle `-Math.PI / 2 + (2 * Math.PI * i) / segments`, position `{ x: center.x + radius * cos(angle), y: center.y + radius * sin(angle) }`, `previous` a copy of position, `kind: "soft"`, `pinned: false`. Add perimeter constraints between particle `i` and particle `(i + 1) % segments` for every `i`, with `rest` from `distance`, so the closing pair (last, first) is included. Return the particle array.
   - `makeRope(world, origin, segments, spacing, pinnedStart)` - append `segments + 1` particles in a row along +x: particle `i` at `{ x: origin.x + i * spacing, y: origin.y }`, `previous` a copy, `kind: "rope"`, `pinned: pinnedStart && i === 0`. Add one constraint between each pair of consecutive particles with `rest: spacing`. Return the particle array.
2. `js/world.js` - extend the import at `js/world.js:3` to `import { makeClothPatch, makeRope, makeSoftBody, solveClothConstraints } from "./cloth.js";`. `createWorld`: add `windX: 120` to settings (units match `gravityY`, pixels per second squared). `integrateParticles`: compute `const windStep = world.settings.windX * dt * dt;` and add it on the x move (`particle.position.x += vx + windStep;`), for every non-pinned particle regardless of kind. In the same edit, change `world.settings.kinds?.[particle.kind]` to `world.settings.kinds[particle.kind]` (A1 carry-over). In the same file edit, rewrite the three constant doc comments at `js/world.js:6,9,12` (`FIXED_DT`, `SUBSTEPS`, `SEED`) from the imperative "Return ..." opening to noun phrases stating what each constant is: "The fixed duration in seconds of one simulation tick.", "The number of substeps in one fixed tick.", "The fixed seed of the opening scene." (A1r review carry-over; comment text only, no extra tests). `createOpeningState`: after the two cloth patches and before the falling circles, call `makeSoftBody(world, { x: 790, y: 170 }, 46, 10)` and `makeRope(world, { x: 430, y: 44 }, 7, 24, true)`. No signature changes.
3. `check.mjs` - adapt the existing assertions, add no test functions:
   - After the 600 tick deterministic replay, assert the opening counts include the new kinds: exactly 10 particles with `kind === "soft"`, exactly 8 with `kind === "rope"`, and exactly 1 of the rope particles pinned. Throw a clear error naming the count otherwise.
   - Assert the soft loop is closed: among `world.constraints`, a constraint exists whose endpoints are the first and last soft particles (in either order). Throw otherwise.
   - Keep the existing pinned-at-tick-zero loop and the existing all-constraints-within-2-pixels loop unchanged; they now also cover the rope start pin and every soft and rope constraint. A perimeter-only loop at the opening placement settles within tolerance at 600 ticks (measured max error 0.03 pixels with wind applied); do not add chord constraints.
   - In the zero-gravity override block, set `overridden.settings.windX = 0;` before the single `stepWorld(overridden)` call, so the assertion still isolates the gravity override. Leave the rest of that block unchanged.
4. No `docs/` page changes in this phase: `docs/requirements.md` items 6, 7 and 10 already state this behavior, `README.md` states no counts or placements that this phase changes, and `docs/cloth.md` belongs to A3. No render, app, main, server or stylesheet changes.

**Callers / wiring to update:**
- `js/world.js` `createOpeningState` - the only caller of the new makers. `js/main.js` and `js/app.js` call `createWorld` and `stepWorld` with unchanged signatures; the HUD counters read array lengths and pick up the new particles and constraints with no edit.
- `js/render.js` `drawWorld` - no edit; it iterates `world.particles` and `world.constraints`.

**Config / schema / migrations:**
- `settings.windX` joins world settings at `createWorld`, default 120. Retained records: none.

**Touched files:**
<!-- touched-files:start -->
- `js/cloth.js` - changed: add `makeSoftBody` and `makeRope` makers
- `js/world.js` - changed: `settings.windX`, wind term and `kinds` guard removal in `integrateParticles`, soft body and rope in `createOpeningState`, constant doc comments at lines 6, 9, 12 rewritten as noun phrases (A1r carry-over)
- `check.mjs` - changed: kind counts, closed loop assertion, wind zeroed in override block
- Adds: `settings.windX` configuration key on world settings; nothing else
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Shared step-core files `js/world.js` and `js/vec2.js` change only through a coordinator resolution with the rigid-body plan, per plan scope.
- No build step, backend, dependency, external asset or absolute path. Every asset path stays relative.
- All randomness from `js/rng.js`. No `Math.random` in the core. The new makers draw no randomness.
- Do not add chord constraints to soft loops, a second constraint path, per-kind wind, or argument validation to the makers.
- Permanent comments never name a plan or a phase.

**Tests:**
- New/changed/deleted: `check.mjs` only, adapted in place as in build step 3. Zero new test functions (the script has none; phase cap is 3 new functions and this phase uses 0).
- Fast gate: `node check.mjs`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because the opening scene changed (serve under the `toy-physics-serve` lock per `AGENT-INSTRUCTIONS/LOCAL/gates.md`).
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Serve the root with `python3 serve.py` under the `toy-physics-serve` lock, open the page at desktop width, and confirm: the counters show the larger particle and constraint counts, both cloth patches render, the rope hangs from its pinned left end and swings right under wind, the soft loop falls and settles on the floor, and the console carries no error. At phone width confirm zero console errors and moving counters.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `makeSoftBody` builds a closed perimeter loop of `kind: "soft"` particles; `makeRope` builds a chain of `kind: "rope"` particles with an optional pinned start.
- [ ] `settings.windX` applies in particle integration for every non-pinned particle, and the `settings.kinds` access carries no defensive guard.
- [ ] The opening state holds both cloth patches, one soft body and one rope, and `check.mjs` asserts kind counts, loop closure, pin, settle and override behavior.
- [ ] Named checks pass and the browser load shows both patches, the hanging rope and the settled soft loop.
- [ ] Safety commit on branch `plan-a` and a verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/A2-soft-bodies-and-ropes.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** soft-body loops and ropes simulate from the seeded opening placement, wind pushes every free particle, and all constraints settle within tolerance.
