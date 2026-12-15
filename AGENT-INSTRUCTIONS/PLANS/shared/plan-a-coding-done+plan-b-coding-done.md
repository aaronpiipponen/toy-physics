# Shared design: plan-a + plan-b step core

Pair: `plan-a-coding-done+plan-b-coding-done`. Agreed by both orchestrators. Each plan reaches this design with its own code on its own branch; no commits move between branches, and neither branch is merged, rebased or cherry-picked onto the other. The releases merge both into the integration branch and resolve remaining textual conflicts to this design.

## Step order (one contract)

`stepWorld(world)` in `js/world.js` runs `SUBSTEPS` (2) substeps of `FIXED_DT / SUBSTEPS`, then `tick += 1`:

1. `integrateParticles(world, dt)`
2. the one body step (slot below)
3. `solveClothConstraints(world, world.settings.constraintIterations)`
4. `collideParticles(world)`
5. `collideBodies(world)`

There is no `pullGrab` call on either branch today. Bracketing a future grab call between steps 1 and 2 is a placeholder for a later grab owner; neither resolution phase adds one, and B1r invents no grab, outline, wake, sleeping or id seam absent from the landed tree.

## Ownership

- **Particle side (plan-a):** `integrateParticles` reads `settings.kinds[particle.kind]?.gravityY` and `?.damping`, falling back with `??` to `world.settings.gravityY`/`damping` so a `0` override is honoured. `createWorld` settings carry `kinds: {}` (plan-a A1, landed at `2f027de`). Plan-b touches neither particle integration nor `settings.kinds`.
- **Body side (plan-b):** the single body-step slot becomes `stepRigidBodies(world, dt)` in `js/bodies.js`; `stepFallingBodies` is deleted once, at that slot, never duplicated and never moved. Plan-a touches neither `js/bodies.js` nor the body step.
- **`makeFallingCircle`:** on both landed branches it is `makeFallingCircle(world, position, radius)` (3 arguments, `js/bodies.js`). Every existing 3-argument caller keeps working. Plan-b may add optional trailing `density = 1` / `material = "default"` parameters with those defaults to carry the rigid fields it owns (angle, angular velocity, mass, inertia); it must not assume or invent id, sleeping, grab or outline seams that are absent here. Bodies keep `position` and `velocity`.
- **Constraint pass:** `settings.constraintIterations` drives `solveClothConstraints` in every substep; its position (step 3) is fixed by this design.

## World and settings shape

`createWorld` keeps `{ seed, rng, tick, width, height, settings, particles, constraints, bodies }`. The settings merge is disjoint: plan-a adds `kinds: {}`; plan-b B1 adds no new settings keys. Plan-a's second opening cloth patch stays; plan-b adds no opening bodies beyond the existing `makeFallingCircle` calls.

## Resolution phases (each completable on its own branch)

- **A1r (plan-a):** on branch `plan-a`, state this settled order in the `stepWorld` doc comment, naming the body-step slot without importing plan-b code; keep the settings-driven constraint pass and `settings.kinds` behaviour unchanged. No behaviour change.
- **B1r (plan-b):** on branch `plan-b`, replace the `stepFallingBodies` import/call with `stepRigidBodies(world, dt)` at the same slot in `js/world.js`, and carry rigid fields plus the floor contact (friction 0.4, restitution 0.2) in `js/bodies.js`; leave particle integration and `settings.kinds` untouched; add no `pullGrab` call.

Anything needing the other plan's landed code (e.g. a world holding both `settings.kinds` and `stepRigidBodies`) is release merge-resolution work to this design, not a resolution-phase step.

## What each plan may rely on

- Plan-a relies on: one body step at the settled slot, body step not moving particles or constraints, `position`/`velocity` present on bodies.
- Plan-b relies on: particle integration staying in step 1 with per-kind overrides, constraint pass staying at step 3 driven by `settings.constraintIterations`, wall clamps staying after it.
