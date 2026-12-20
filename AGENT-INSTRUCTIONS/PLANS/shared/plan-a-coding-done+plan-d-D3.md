# Shared design: pair plan-a-coding-done+plan-d-D3

Settled between the plan-a orchestrator (leader) and the plan-d orchestrator for plan-a's landed
particle-core and wind work and phase D3 of plan-d, on the shared `js/world.js` base-world,
opening-state and serialization seam and `check.mjs`.

## Branch state the design starts from

- plan-a (at `cbab5b3`): `createWorld(seed, width, height)` builds the world object directly with
  settings `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: -200, y: 0 } }`
  and calls `createOpeningState(world)`. It has no `createBaseWorld`, `serializeWorld` or
  `deserializeWorld`; those arrive from plan-d only at the release merge.
- plan-d: D2 added module-local `createBaseWorld(seed, width, height)` with settings
  `{ gravityY: 900, damping: 0.99, constraintIterations: 3 }`,
  `createWorld(seed, width, height) = createOpeningState(createBaseWorld(seed, width, height))`,
  and `serializeWorld`/`deserializeWorld`. D3 adds `replayScenario` (through `createWorld` plus
  `preset.build(world)`), the Replay control and `docs/scenarios.md`.

## Target shape of the merged `js/world.js`

- `createBaseWorld(seed, width, height)` is the one base-world builder. Its `settings` defaults are
  the union of both plans: `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: -200, y: 0 } }`,
  plus any settings key later plan-a phases add (for example A3's stretch limit).
- `createWorld(seed, width, height)` returns `createOpeningState(createBaseWorld(seed, width, height))`.
- `createOpeningState(world)` is the one opening-scene builder: plan-a's two cloth patches, pinned
  soft-body loop, rope and the three falling circles.
- `serializeWorld` and `deserializeWorld` sit beside `createWorld` as D2 specified and copy
  `settings` whole and every plain field of each particle, constraint and body, writing constraint
  endpoints as particle ids. Plan-a's particle `kind`, `pinned`, `{ a, b, rest }` constraints,
  `settings.kinds`, `settings.wind` and later settings keys round-trip generically with no schema
  change. D2's validation stays as it is: it checks `gravityY`, `damping` and
  `constraintIterations` are finite, required particle/body fields and constraint endpoints, and
  does not validate other settings keys or per-kind fields.
- `replayScenario` and the live `rebuild()` build only through `createWorld(seed, width, height)`
  plus `preset.build(world)`. With plan-a's rng-drawing opening state, both paths consume the same
  rng sequence, so preset builds and replay stay deterministic from the seed. Presets stay plan-d's
  `PRESETS` in `js/scenarios.js`; plan-a does not touch `js/scenarios.js`.
- `check.mjs` at the release merge keeps the union of both plans' assertions with each plan's own
  fixtures and style: plan-a's particle, constraint, wind and cloth checks; plan-d's preset,
  serialization and replay checks. D3's `Opening` serialization fixture exercises plan-a's particle
  kinds and constraints generically after merge.

## What each plan changes on its own branch

- **plan-a:** A2r already landed `settings.wind` and wind integration in `integrateParticles`; its
  branch keeps `createWorld` building the object directly until the release merge brings plan-d's
  D2 code. A2 and A3 add only `js/cloth.js` work, `createOpeningState` placements and imports, and
  settings defaults inside `createWorld`'s object literal. plan-a adds no serialization code, no
  second base-world builder and no second opening-scene path.
- **plan-d:** D3 needs no change for plan-a's fields. It keeps `serializeWorld`/`deserializeWorld`,
  `replayScenario` through `createWorld` plus `preset.build(world)`, the Replay control and
  `docs/scenarios.md`.

## Release merge-resolution pass

Work that needs both plans' landed code runs only at the release merge, not in a resolution phase:
form `createBaseWorld` from plan-a's `createWorld` object literal with the union of both plans'
settings defaults, make `createWorld` return `createOpeningState(createBaseWorld(...))`, keep
plan-d's `serializeWorld`/`deserializeWorld` beside it, and merge the `check.mjs` assertions as the
union above.

## Resolution phase deliverable

This pair produces two branch-local resolution phases, each completable on its own branch before
its release merge and adding no code that depends on the other plan:

- plan-a `A4`, titled `Shared world base and serialization seam contract`: a no-code contract and
  verification phase confirming plan-a's current branch matches this shared design (`createWorld`
  settings defaults, `createOpeningState` as the only opening builder, no serialization code and
  no `createBaseWorld` on plan-a's branch) and assigning the merge-only work above to the release
  merge-resolution pass.
- plan-d `D3r`, titled `Shared world base and serialization seam contract`: a contract/resolution
  phase that keeps D3's replay, serialization and docs work intact, records the merged seam
  contract, and assigns only the merge-only work above to the release merge-resolution pass.
