# Shared design: plan-a + plan-d pin events, ids and check snapshots

Pair: `plan-a-coding-done+plan-d-D3`. Agreed by both orchestrators. Each plan
reaches this design with its own code on its own branch; no commits move
between branches. The releases merge both into the integration branch and
resolve remaining textual conflicts to this design.

## Check script snapshots

Both branches declare a top-level `const tickZero` in `check.mjs`: plan-a for
its pinned-at-tick-zero loop, plan-d for its Cloth Drape reset snapshot. Each
branch renames its own in its resolution phase: plan-a's becomes
`openingTickZero`, plan-d's becomes `drapeTickZero`. The merged script keeps
both snapshots under distinct names; neither rename depends on the other
branch.

## One pin path

`pinParticle(world, particle)` and `unpinParticle(world, particle)` as landed
on plan-a are the only pin and unpin operations in the merged tree:

- `pinParticle` sets `pinned = true` and resets verlet velocity by copying
  `position.x` and `position.y` into `previous.x` and `previous.y` (value
  copy, never assigning the position object reference).
- `unpinParticle` sets `pinned = false` and touches nothing else.

Plan-d's replay events delegate to these helpers (imported from
`js/cloth.js`) instead of setting `pinned` directly, so a recorded pin and
its replay zero velocity identically. Because D3 must be completable on
plan-d's branch, plan-d's resolution phase adds both helpers to its
`js/cloth.js` with exactly these semantics; the release merge keeps one copy.
Plan-a adds nothing for events. Neither branch adds a second pin path.

## Event identity and the one id counter

- `nextId` is one shared counter for particles and bodies, starting at 1 in
  the `createWorld` literal before `createOpeningState` runs. Every maker
  stamps `id: world.nextId` in its literal and increments immediately after,
  before pushing. Plan-a's particle makers already stamp this way (A3r);
  bodies stamp it at the release merge from plan-c's landed maker. Ids never
  collide across kinds because the counter is shared.
- Recorded pin events carry particle `id`, not array index:
  `recordEvent(world, type, id)` builds `{ type, tick, id }`;
  `applyEvent(world, event)` finds the particle with that `id` and delegates
  to `pinParticle` or `unpinParticle`. Unknown type, bad tick, or no particle
  with that id raises a plain `Error`.
- D3's check replay block records using the stamped `id` read off the built
  world for the particle it targets, never a hard-coded value or index.
- Plan-d's resolution phase reaches the counter on its own branch: `nextId: 1`
  in `createWorld` plus id stamping in `makeClothPatch` and
  `makeFallingCircle`, the only makers there. Live particle `id` fields stay
  out of plan-d's version-1 serialized shape on its branch.

## World fields and settings

Merged `createWorld` carries the union: `nextId: 1`, `recordedEvents: []`,
and settings `{ gravityY, damping, constraintIterations, kinds, windX,
stretchLimit }`. Plan-d's landed serializer copies settings by spread, so
the merged settings keys save with no serializer change at the merge.

## Release merge work (not resolution steps)

- One copy of `pinParticle`/`unpinParticle`; union of `createWorld` fields
  and settings; both renamed snapshots in the merged `check.mjs`.
- Serialization version 2: saved particle ids join the shape, and the
  nextId guard (counter strictly greater than every saved body id, per the
  plan-b design) extends to every saved particle id too, since the counter
  is shared. Live `id` fields reaching the version-1 shape on plan-d's
  branch is merge work, not a resolution step.

## Resolution phases (each completable on its own branch)

- **Plan-a resolution (before SV):** rename `tickZero` to `openingTickZero`
  in `check.mjs` (declaration and its loop use). Nothing else.
- **Plan-d `D3r2` (before D3):** rename `tickZero` to `drapeTickZero`;
  `nextId: 1` in `createWorld`; id stamping in `makeClothPatch` and
  `makeFallingCircle`; `pinParticle`/`unpinParticle` in `js/cloth.js` with
  the semantics above. No `js/events.js` in this phase; D3 is re-detailed
  fresh after it and then creates `events.js` with id identity delegating
  to the helpers.
