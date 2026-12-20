# Shared design: pair plan-a-A2+plan-b-B2

Settled between the plan-a orchestrator (leader) and the plan-b orchestrator for phase A2 of plan-a
and phase B2 of plan-b, on the landed A1 and B1 trees.

## Target shape of `js/world.js`

Both branches keep the six existing substep call sites in `stepWorld` in the same order, unchanged:

1. `integrateParticles(world, dt)`
2. `pullGrab(world)`
3. `stepRigidBodies(world, dt)`
4. `solveClothConstraints(world, world.settings.constraintIterations)`
5. `collideParticles(world)`
6. `collideBodies(world)`

What each plan changes:

- **plan-a A2** changes only `integrateParticles` (adds wind acceleration from `settings.wind` for
  unpinned particles, keeping the per-kind gravity and damping overrides), the `createWorld`
  settings (adds `wind: { x, y }`), `createOpeningState` (adds one pinned soft-body loop and one rope
  placed from `world.rng`), and its own imports from `./cloth.js`. A2 does not reorder or add
  `stepWorld` calls and does not touch body code or `js/bodies.js`. A3 likewise does not reorder or
  add `stepWorld` calls.
- **plan-b B2** adds its spatial-hash rebuild and SAT narrowphase contact detection calls in
  `stepWorld` immediately after `stepRigidBodies(world, dt)` and before
  `solveClothConstraints(world, world.settings.constraintIterations)`, owns its new world fields
  (for example `contacts: []`) in `createWorld`, and adds its own new module imports. B3's contact
  resolution sits after B2's detection and before `solveClothConstraints`. B2 and B3 do not edit
  `integrateParticles`, `createOpeningState`, or plan-a's settings (`kinds`, `wind`).
- The merged `createWorld` carries both plans' fields and imports as a union. `world.particles` and
  `world.bodies` stay independent; plan-a adds no body code and plan-b adds no particle code.

## `js/vec2.js`

- plan-a makes no changes to `js/vec2.js` in A2 or A3 and relies only on the existing `add`, `sub`,
  `scale`, `dot`, `length` and `distance` helpers.
- plan-b may add pure polygon and SAT helpers to `js/vec2.js` in B2 and B3, keeping the existing six
  helpers' names, signatures and behavior unchanged. The specific helper set is chosen when B2 is
  detailed.
- If plan-a ever needs a new vector helper, it requests it through the coordinator rather than
  adding its own.

## Resolution phase deliverable

This pair produces two resolution phases, one per plan, each completable on its own branch before
its release merge:

- plan-a `A2r` resolves A2's work on top of the shared design.
- plan-b `B2r` resolves B2's work on top of the shared design.
