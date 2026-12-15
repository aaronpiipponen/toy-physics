# Shared design: plan-c C1 and plan-b B1 (bodies and step order)

Pair: `plan-c-coding-done+plan-b-coding-done`. Held phases: plan-c `C1`, plan-b `B1`.
Both plans' first phases are already implemented on their own branches: plan-c C1 at
`159c2c3` (ids, `pullGrab`, `bodyOutline`, drag events), plan-b B1r at `5bb3c2e`
(rigid circle fields, `stepRigidBodies`). This design starts from that landed code.

## Target merged shape

### The one circle maker — `makeFallingCircle` in `js/bodies.js`

- Signature: `makeFallingCircle(world, position, radius, density = 1, material = "default")`
  (plan-b's). Existing 3-argument callers keep working.
- Body literal: plan-b's rigid fields (`angle`, `angularVelocity`, `density`,
  `material`, `mass`, `inertia`, with `mass = density * Math.PI * radius * radius`
  and `inertia = 0.5 * mass * radius * radius`) plus plan-c's `id: world.nextId`,
  with `world.nextId += 1` immediately after the literal and before
  `world.bodies.push(body)`, exactly as plan-c landed it.

### The step-loop slot order — `stepWorld` in `js/world.js`

Merged substep order:

1. `pullGrab(world)` — plan-c, first.
2. `integrateParticles(world, dt)`
3. `stepRigidBodies(world, dt)` — plan-b, at slot 2. `stepFallingBodies` does not
   survive the merge.
4. `solveClothConstraints(...)`, `collideParticles(world)`, `collideBodies(world)`.

`pullGrab` runs before particle integration. This supersedes the grab bracket in the
earlier plan-a pair settlement (grab between particle integration and the body step):
the release merge must not restore that bracket. Body semantics are the same either
way — `pullGrab` sets a body target's velocity toward the grab point, then
`stepRigidBodies` applies gravity/damping and advances it; the body is pulled, never
placed. Particle semantics follow plan-c's landed behaviour: the pull moves the
particle partway and clears its velocity via `previous` before integration.

### World fields and seams

- `createWorld` (plan-c) carries `grab: null`, `recordedEvents: []`, `nextId: 1` in
  the world literal before `createOpeningState` runs. Plan-b's branch adds
  `nextId: 1` to its own `createWorld` literal in its resolution phase so ids assign
  identically on both branches; it does not add `grab` or `recordedEvents` there.
- `bodyOutline(body)` (plan-c) stays the one shape read for drawing and hit-testing.
  Plan-b adds no outline.
- `pullGrab`, the grab/recorded-event cases and the pullGrab-first reorder are
  plan-c's landed work; on plan-b's branch they arrive only at the release merge.

## What each plan changes and may rely on

- Each plan reaches this shape with its own resolution phase on its own branch,
  implementing only the part completable without the other plan's landed code:
  - Plan-b `B1r2`: `nextId: 1` in `createWorld` and the `id` assignment in
    `makeFallingCircle`'s rigid literal. No grab machinery is invented there.
  - Plan-c `C1r2`: the plan-c-side adaptation toward the merged maker/step shape
    that is completable on plan-c alone, if any code change is needed beyond the
    landed C1 contract.
- Work requiring the other plan's landed code (plan-b's rigid fields and
  `stepRigidBodies` on plan-c's branch; plan-c's `pullGrab`, grab state and
  `bodyOutline` on plan-b's branch) is assigned to the release merge-resolution
  pass, not to a resolution phase. No resolution phase invents a placeholder
  version of the other plan's machinery.
- After `B1r2`, plan-b's held `B1` is re-detailed fresh and finds rigid fields plus
  `id` already landed. After the release merge, the merged tree has one maker, one
  body step (`stepRigidBodies`), `pullGrab` first in the substep, and ids assigned
  identically whichever branch's maker a caller uses.
