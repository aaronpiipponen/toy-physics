# Shared design: pair plan-a-coding-done+plan-b-B3

Settled between the plan-a orchestrator (leader) and the plan-b orchestrator for plan-a's active
A3 work and phase B3 of plan-b, on the shared `js/world.js` and the single top-level `check.mjs`
script. The earlier designs `plan-a-A2+plan-b-B2.md`, `plan-b-B3+plan-c-C2.md`,
`plan-b-coding-done+plan-d-D3.md`, `plan-a-coding-done+plan-c-C2.md` and
`plan-a-coding-done+plan-d-D3.md` stay in force; this design adds the plan-a A3 layer to their
merged world target.

## Branch state the design starts from

- plan-a at `1cd88538aa5e321d5deb2d83b1bc5ee3757f0d65` (A1, A2r, A4, A2 and A3r landed): A3 is
  active and detailed, not implemented, held at its start. A3 adds only `stretchLimit: 8` to
  `createWorld`'s settings literal plus one doc sentence in `js/world.js`, tears overstretched
  constraints in place at the start of `solveClothConstraints` in `js/cloth.js` using
  `world.settings.stretchLimit`, corrects the `js/render.js` line-4 doc comment only, adds four
  bare-scoped check blocks in `check.mjs` (default limit, runtime pin and unpin per kind, tearing
  plus raised limit, cloth drape) using existing imports only, and creates `docs/cloth.md`. It adds
  no solver, `contacts`, `candidatePairs`, spatial-hash or narrowphase imports, `resizeWorld` or
  step-order change; on its branch `stepWorld` still calls `stepFallingBodies(world, dt)`.
- plan-b at `c6a4c79fc873afe60adfcbe8c144524863792713` (B1, B2r, B2, B3r and B3r2 landed): B3 is
  active and detailed, not implemented, held at its start. B3 adds material friction, restitution
  and colors, `restTimer`, sleep constants, `isBodyMoving`, the `wakeBody` timer reset and
  `stepRigidBodies` sleep/integration without floor contact in `js/bodies.js`, and deletes the
  private floor resolver; creates `js/solver.js` with `solveContacts`; edits `js/world.js` only for
  the `bodyOutline`/`outlineBounds`/`solveContacts` imports, the `solveContacts(world)` call after
  `detectContacts(world)` and before `solveClothConstraints`, `collideBodies` outline-bounds
  clamping without velocity writes, and doc comments; edits `check.mjs` for the line-1 header,
  `MATERIALS`/`outlineBounds` body imports, sleeping marks on the two existing `overlap` and
  `polygonWorld` fixtures before `stepWorld`, and block-scoped assertions with only top-level
  `CONTACT_TOLERANCE = 1e-6` and `let heldContact = false` new; creates `docs/bodies.md`. B3 does
  not edit `createWorld`, `settings`, `createOpeningState`, `integrateParticles`, `pullGrab`,
  `contacts`, `candidatePairs` or `resizeWorld`, and does not touch `js/cloth.js`, `js/vec2.js`,
  `js/spatialHash.js` or `js/narrowphase.js`.

## Target shape of the merged `js/world.js`

The merged file is the union of all settled layers, including plan-d's `createBaseWorld` and
`serializeWorld`/`deserializeWorld` and plan-c's `resizeWorld` as their designs record.

- **Imports:** one import per module. From `./rng.js`: `createRng`. From `./cloth.js`: plan-a's
  named bindings (`makeClothPatch`, `makeRope`, `makeSoftBodyLoop`, `solveClothConstraints`). From
  `./bodies.js`: plan-b's `makeFallingCircle`, `stepRigidBodies`, `wakeBody`, `bodyOutline`,
  `outlineBounds` (plan-b B1/B3 own the body step; plan-a's `stepFallingBodies` is gone at merge).
  From `./spatialHash.js`: `rebuildSpatialHash`. From `./narrowphase.js`: `detectContacts`. From
  `./solver.js`: `solveContacts`.
- **World and settings:** `createBaseWorld` carries settings `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: -200, y: 0 }, stretchLimit: 8 }`
  plus plan-b's transient `contacts: []` and `candidatePairs: []` beside the base fields;
  `createWorld(seed, width, height)` returns `createOpeningState(createBaseWorld(...))`;
  `createOpeningState` holds plan-a's two cloth patches, three falling circles, pinned soft-body loop
  and rope; plan-d's `serializeWorld` and `deserializeWorld` sit beside them.
- **Substep order:** `integrateParticles(world, dt)`, `pullGrab(world)`,
  `stepRigidBodies(world, dt)`, `rebuildSpatialHash(world)`, `detectContacts(world)`,
  `solveContacts(world)`, `solveClothConstraints(world, world.settings.constraintIterations)`,
  `collideParticles(world)`, `collideBodies(world)`. Tearing runs at the start of
  `solveClothConstraints` from plan-a A3; `collideBodies` is plan-b B3's outline-bounds clamp with
  no velocity writes.
- **Ownership:** plan-a A3 touches only `createWorld`'s settings literal and doc comment in
  `js/world.js`. Plan-b B3 touches only its imports, the `solveContacts` call, `collideBodies` and
  the step/clamp doc comments. Neither edits the other's regions or `integrateParticles`,
  `pullGrab`, `createOpeningState`, the other's settings keys or `world.contacts`/`candidatePairs`.
  Plan-c's `resizeWorld` stays untouched. Tearing applies only to particle constraints in
  `world.constraints`; the solver only changes body velocity, position and angle, so the merged
  particle behavior plan-a checks is independent of plan-b's body solver. The release merge carries
  `stepRigidBodies` plus `solveContacts`; plan-a's branch keeps `stepFallingBodies` until merge.

## Target shape of the merged `check.mjs`

- One top-level script with no test functions, holding the union of all plans' independent
  assertion blocks: plan-a's opening/cloth/loop/rope/wind/pinning/tearing/drape blocks, plan-b's
  body/shape/SAT/spatial-hash/solver/material/sleep/stack/held-body blocks, plan-c's
  pointer/controller/camera/resize/erase/tool-event blocks, plan-d's preset/serialization/replay
  blocks, and plan-e's E1
  clock/catch-up-cap/rolling-mean and control-name blocks. Each block keeps its own isolated
  scratch worlds, no cross-plan fixture and no shared mutable world, no assertion is deleted or
  weakened, and the line-1 header names all covered checks.
- **Imports:** one statement per module with no duplicate: from `./js/world.js`
  `createWorld, stepWorld, SEED` plus plan-d's and plan-c's names at release merge; from
  `./js/cloth.js` plan-a's named import `{ makeRope }` (and any named cloth binding plan-a uses);
  the single named import subsumes plan-b's side-effect-only `import "./js/cloth.js";`, which is
  omitted at merge, and plan-b B3 adds no cloth import. From `./js/bodies.js`
  `makeFallingCircle, makeConvexPolygon, bodyOutline, MATERIALS, outlineBounds`. From
  `./js/spatialHash.js` `CELL_SIZE, rebuildSpatialHash`. From `./js/narrowphase.js`
  `outlineContact`. From `./js/events.js` `recordEvent, applyEvent`, plus plan-d and plan-c imports
  at release merge.
- **Top-level name allocation:** plan-a A3's four new blocks each stay inside their own bare
  `{ ... }` blocks, so A3 adds zero new top-level declarations and keeps its existing A2 names.
  Plan-b B3 adds only the two new top-level declarations `CONTACT_TOLERANCE = 1e-6` and
  `let heldContact = false`; every other variable B3 introduces is block-scoped. Plan-b's existing
  top-level names from B1/B2r/B2 (`squareVertices`, `shapeWorld`, `polygonShape`,
  `zeroAnglePolygonPoints`, `polygonOutline`, `rotatedPolygonPoints`, `rotatedOutline`,
  `contactCases`, `overlap`, `seedCircle`, `added`, `polygonWorld` and the SAT/hash names) remain as
  they are, and `added` stays the existing top-level declaration in the `overlap` fixture. These
  names must stay distinct from the other plans' merged top-level names and merged import bindings;
  any collision discovered at the release merge-resolution pass is renamed within the owning block
  without touching assertions. Plan-b's adapted `overlap`/`polygonWorld` fixtures are plan-b's
  blocks; plan-a's A3 blocks stay unchanged by B3's changes. Each resolution phase verifies only
  its own branch's blocks; merged-tree verification is release merge-resolution work.

## Render and documentation boundaries

- `js/render.js`: the release merge takes plan-c C2's camera `drawWorld` version as settled in
  `plan-a-coding-done+plan-c-C2.md`; plan-a A3's doc-only correction is absorbed into that merged
  comment.
- `docs/`: plan-a creates `docs/cloth.md`; plan-b creates `docs/bodies.md`. The pages are disjoint,
  and neither plan writes the other's page or edits `docs/requirements.md`.

## Resolution phases and merge boundary

- plan-a resolution phase **`A3r2`** (id `A3r` is already done for the plan-c pair), titled *Shared
  world settings and check allocation contract*: a branch-local no-code contract and verification
  phase before held A3. It confirms plan-a at `1cd8853` has the A1/A2r settings with the A2 opening
  state, no solver/contacts/candidatePairs/spatialHash/narrowphase imports or step call, no
  `resizeWorld` or tearing, and its own check names and single script; records A3's scope boundary
  and the merged world contract, import/header union and top-level name allocation above; assigns
  the merge-only world and check work to the release merge-resolution pass. It changes no repository
  file, makes no branch commit, leaves A3 `planned` with its phase file cleared, and `REVIEW AND
  ADVANCE` promotes and details A3 fresh on top of this contract.
- plan-b resolution phase **`B3r3`** (ids `B3r` and `B3r2` are already done), titled *Shared world
  settings and check allocation contract*: the same branch-local no-code contract and verification
  role on branch `plan-b` at `c6a4c79`. It confirms B3's pre-change branch state, records B3's scope
  boundary and the same merged world, import/header union and top-level name allocation, and
  assigns the merge-only world and check work to the release merge-resolution pass. It changes no
  repository file, makes no branch commit, leaves B3 `planned` with its phase file cleared, and
  `REVIEW AND ADVANCE` promotes and details B3 fresh on top of this contract.

Cross-branch verification of the merged world and check union needs both plans' landed code and
belongs to the release merge-resolution pass, not to either resolution phase.
