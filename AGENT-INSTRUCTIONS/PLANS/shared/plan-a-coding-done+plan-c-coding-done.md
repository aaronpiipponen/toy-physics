# Shared design: plan-a + plan-c particle ids and step order

Pair: `plan-a-coding-done+plan-c-coding-done`. Agreed by both orchestrators.
Each plan reaches this design with its own code on its own branch; no commits
move between branches. The releases merge both into the integration branch
and resolve remaining textual conflicts to this design, including the final
`stepWorld` doc comment.

## One id counter

- `createWorld` carries `nextId: 1` in the world literal, before
  `createOpeningState` runs. Both branches carry it identically.
- Every maker stamps `id: world.nextId` in its particle or body literal and
  increments `world.nextId` immediately after, before pushing — plan-c's
  landed pattern in `makeClothPatch` and `makeFallingCircle`, extended by
  plan-a to `makeSoftBody` and `makeRope` so every particle (cloth, soft,
  rope) is grabbable and erasable by id.
- Opening ids assign in creation order: cloth patches, soft body, rope, then
  falling circles (plan-a's landed opening order).

## Particle shape

Merged particle literal: `{ id, kind, position, previous, pinned }`.

- Plan-a's makers already carry `kind`; its resolution phase adds `id`.
- Plan-c's resolution phase adds `kind: "cloth"` to its `makeClothPatch`
  literal and updates any shape assertion there if one exists.
- Bodies keep plan-c's landed `id`; no body shape change is assigned here.

## Step order

Merged substep order in `stepWorld`: `pullGrab(world)` first, then
`integrateParticles(world, dt)`, then the one body step, then
`solveClothConstraints(world, world.settings.constraintIterations)`, then
`collideParticles(world)` and `collideBodies(world)`; `tick += 1` after the
substeps. This is the order already settled between plan-c and plan-b; the
earlier plan-a grab bracket (grab between particle integration and the body
step) does not survive, and the release merge must not restore it.

- `integrateParticles` keeps plan-a's landed semantics: per-kind gravity and
  damping overrides, and `windX` applied to every non-pinned particle,
  grabbed included.
- Plan-a's `stepWorld` doc comment is corrected to this final order at the
  release merge. On plan-a's branch alone `pullGrab` does not exist, so
  plan-a's resolution phase changes no grab comment and documents no absent
  code.

## Grab-order assertion

In the merged tree a grabbed particle also gains `windX * dt * dt` per
substep in `integrateParticles`, which moves plan-c's exact expected
position past its tolerance. Plan-c's resolution phase fixes this on its own
branch: its grab-order block sets `world.settings.windX = 0` before stepping
(inert where no wind consumer exists, isolating the pull in the merged
tree), keeping the exact expected value and tolerance unchanged. No other
plan-c assertion is wind-sensitive: its body grab sets velocity directly,
and its determinism checks build both worlds identically.

## Resolution phases (each completable on its own branch)

- **A3r (plan-a, before A3):** `nextId: 1` in `createWorld`; `id` stamping in
  `makeClothPatch`, `makeSoftBody` and `makeRope` following the landed
  pattern; `check.mjs` assertions inside the A2r region that opening particle
  ids are distinct, increasing in creation order, below `nextId`, and that a
  newly made soft and rope particle take the next ids. No clock or `node:fs`
  import, no grab comment change, no other behaviour change.
- **C2r (plan-c, before C2):** `kind: "cloth"` in `makeClothPatch`'s literal
  (plus any shape assertion update that requires on that branch), and
  `world.settings.windX = 0` in the grab-order block. No particle makers are
  invented there; soft bodies and ropes arrive only at the release merge.

Work requiring the other plan's landed code (plan-c's `pullGrab`, grab state
and events on plan-a's branch; plan-a's soft/rope makers and wind on plan-c's
branch) is release merge-resolution work to this design, not a resolution
step.
