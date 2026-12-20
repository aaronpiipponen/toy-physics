# Shared design: pair `plan-a-A2+plan-b-coding-done`

Plans: `plan-a` (leading, held phase A2) and `plan-b` (overlapping landed phase B1).
Both branches keep their own code; the release merge combines them by this design.

## Target shape of shared code

1. **Step order in `js/world.js` `stepWorld(world)`** after the merge, each substep in order:
   `integrateParticles(world, dt)` (plan-a: world gravity/damping with `settings.kinds` per-kind overrides and `settings.wind`),
   `pullGrab(world)`,
   `stepRigidBodies(world, dt)` (plan-b's body step, replacing `stepFallingBodies`),
   `solveClothConstraints(world, world.settings.constraintIterations)`,
   `collideParticles(world)`,
   `collideBodies(world)`;
   then `tick += 1`. No plan adds or reorders another step. `stepFallingBodies` does not exist after the merge; the import from `js/bodies.js` is `makeFallingCircle, stepRigidBodies, wakeBody`.
2. **`createWorld` settings** in `js/world.js` after the merge:
   `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: 120, y: 0 } }`.
   The doc comment names `settings.kinds`, `settings.wind` and `settings.constraintIterations`.
3. **`createOpeningState(world)`** in `js/world.js` after the merge: plan-a's two `makeClothPatch` calls, then the seeded soft-body loop and rope via `world.rng`, then the three `makeFallingCircle` rigid circles (plan-b B1). Only plan-a consumes `world.rng`, in that order.
4. **`js/vec2.js`** remains the shared contract: existing `add, sub, scale, dot, length, distance` keep their signatures and behavior in both plans. Either plan may add new pure helpers later in its own phase only additively, without a new coordinator resolution; existing ones never change here.
5. **Plan-a's A2 work** on its branch stays inside `createWorld` settings, `integrateParticles` and `createOpeningState` plus `js/cloth.js` and `check.mjs`; it does not change the `stepWorld` order or edit `js/vec2.js`. Plan-b's B1/B2/B3 keep their branch's side. Plan-b's B2/B3 collision pipeline (spatial hash, SAT narrowphase, impulse solver) must live in `js/bodies.js` or new body-side modules invoked from `stepRigidBodies`, so neither B2 nor B3 adds or reorders a step in `stepWorld`; plan-b makes no further `js/world.js` step-order change and adds no `js/vec2.js` helper without a new coordinator resolution. At the release merge the textual conflicts in `js/world.js` resolve by rules 1-3, and `docs/cloth.md` and `docs/bodies.md` stay each plan's own.
6. **Resolution phases:** plan-a writes `A2r` (re-scoped A2 with rules 1-5, with the merged step order owned by the release merge). Plan-b has no planned phase touching the overlap after B1 and writes no resolution phase file.
