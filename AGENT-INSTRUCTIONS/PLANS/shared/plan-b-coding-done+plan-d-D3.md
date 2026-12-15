# Shared design: plan-b rigid bodies + plan-d scenarios/replay

Pair: `plan-b-coding-done+plan-d-D3`. Agreed by both orchestrators (plan-b leads).
Each plan reaches this design with its own code on its own branch; no commits move
between branches, and neither branch is merged, rebased or cherry-picked onto the
other. The releases merge both into the integration branch and resolve remaining
textual conflicts to this design.

## Landed state this starts from

- Plan-b: `makeFallingCircle(world, position, radius, density = 1, material = "default")`
  makes rigid circles (`id` from `world.nextId`, `angle`, `angularVelocity`,
  `density`, `material`, `mass`, `inertia`); `stepRigidBodies(world, dt)` is the one
  body step; `createWorld` carries `nextId: 1`.
- Plan-d: `serializeWorld`/`deserializeWorld` in `js/world.js` save and load a
  version-1 scenario whose body entries carry only `kind`, `position`, `velocity`,
  `radius`; D3 (held) adds `recordedEvents: []`, deterministic replay and stats,
  and freezes the version-1 shape.

## Merged contracts

### createWorld

One world literal carrying the union of the landed and held fields:
`nextId: 1` (plan-b), `recordedEvents: []` (plan-d D3), `grab: null` (plan-c,
from the earlier pair settlement), beside the existing seed/rng/tick/width/
height/settings/particles/constraints/bodies. The fields are disjoint; the
release merge unions them.

### check.mjs snapshot(world)

One snapshot shape: particle positions, and body position plus `angle` and
`angularVelocity` (plan-b B1's extension). Plan-d D3's replay-to-tick-60 equality
uses this same snapshot, so replay equality covers angle as well as position.
On plan-d's branch before the merge the new body fields are absent/undefined in
the snapshot copies and JSON equality still holds, so D3 can adopt the shape now.

### Saved scenario shape (version 2 at the merge)

`SCENARIO_VERSION` bumps 1 -> 2 at the release merge. No shipped release exists
and this repo does not support legacy formats; the existing version check rejects
version 1 loudly, which requirements item 48 allows.

- Body entries carry the landed `kind`, `position`, `velocity`, `radius` plus
  plan-b's rigid fields: `id` (integer), `angle`, `angularVelocity`, `density`,
  `mass`, `inertia` (finite numbers) and `material` (string).
- The world gains `nextId` (integer), restored verbatim by `deserializeWorld` so
  the maker can never reassign a loaded body's id. `deserializeWorld` validates
  `nextId` as a non-negative integer strictly greater than every saved body id
  (vacuously when there are no bodies); otherwise the maker's next assignment
  could duplicate a loaded id and break plan-b's deterministic contact order.
  That guard is the one validation the merged serializer needs beyond the
  per-field checks.
- `deserializeWorld` validates every added body field the way it validates
  `radius` today (throwing `Invalid scenario: ...` otherwise) and restores
  bodies with exactly the merged maker field set.
- Each retained field has its consumer: `angle`/`angularVelocity` ->
  `stepRigidBodies`; `density`/`material`/`mass`/`inertia` -> plan-b's solver and
  material pairs (B3); `id`/`nextId` -> deterministic contact order and the
  maker's single assignment site. Settings, particles, constraints and `paused`
  are unchanged from plan-d's landed shape.
- When D3 is re-detailed after D3r, its "saved shape stays version 1 /
  `serializeWorld` unchanged" freeze is dropped and replaced by "version 2 at
  merge per this design". At the merge, check.mjs's landed D2 assertion that
  version 2 throws flips to version 1 throws, in the same release pass that
  bumps `SCENARIO_VERSION`.

### Step order

Unchanged by this pair beyond the earlier settlements: merged substep order is
`pullGrab(world)` first (plan-c pair), then `integrateParticles`, then
`stepRigidBodies` (plan-b), then the cloth constraint pass and the wall clamps.
Plan-d's serializer and replay ride on that one stepWorld.

## Resolution phases (each completable on its own branch)

- Plan-b `B1r3` (held B1): the snapshot extension only — body entries in
  `snapshot(world)` also carry `angle` and `angularVelocity`. Plan-b has no
  serializer and touches no saved shape. Held B1 then proceeds proof-only as
  already re-detailed.
- Plan-d `D3r` (held D3): `createWorld` gains `recordedEvents: []`, and D3's
  replay block adopts the merged snapshot shape. No serializer change.

Anything needing the other plan's landed code — the version-2 body/`nextId`
extension of `serializeWorld`/`deserializeWorld`, the `createWorld` literal
union, and the merged `stepWorld` — is release merge-resolution work to this
design, not a resolution-phase step.
