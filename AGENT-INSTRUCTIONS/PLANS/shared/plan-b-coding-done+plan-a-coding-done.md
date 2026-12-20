# Shared design: pair plan-b-coding-done+plan-a-coding-done

Settled between the plan-b orchestrator (leader) and the plan-a orchestrator for plan-b's finished
B3 work and plan-a's finished A1/A2/A2r/A3 plus P1's pending cloth drape and world doc edits.

The overlap is the single top-level `check.mjs` script and the merged `js/world.js` doc comments.
Earlier shared designs, including `plan-a-coding-done+plan-b-B3.md`, remain in force.

## Branch state

- plan-b at `ec51cff5c5d203184898da3ea6a949c57a44b5f9`: B1, B2r, B2, B3r, B3r2, B3r3 and B3 landed;
  no coding phase remains.
- plan-a at `dcb5732`: A1, A2r, A4, A2, A3r, A3r2 and A3 landed; P1 is the active remediation row
  for the strengthened cloth drape check, `docs/cloth.md` and the opening-state doc comment.

## Merged `check.mjs` target

- One top-level inline script with no test functions. The shared starting-tree assertions are kept
  once (including one `loose` declaration). Then plan-a's cloth, loop, rope, wind, pinning, tearing
  and P1 strengthened cloth drape blocks, plan-b's body, shape, SAT, spatial hash, solver, material,
  sleeping, stack and held-body blocks, and plan-d's, plan-c's and plan-e's blocks at release
  merge as their designs already assign. Independent scratch worlds stay isolated, no cross-plan
  fixture is shared, no assertion is deleted or weakened, and the merged line-1 header names all
  covered checks.
- Imports, one statement per module: `./js/rng.js` `createRng`; `./js/world.js` `createWorld`,
  `stepWorld`, `SEED` plus plan-d and plan-c names at release merge; `./js/cloth.js` plan-a's named
  bindings including `{ makeRope }`, which subsumes and omits plan-b's side-effect
  `import "./js/cloth.js";`; `./js/bodies.js` `makeFallingCircle`, `makeConvexPolygon`,
  `bodyOutline`, `MATERIALS`, `outlineBounds`; `./js/spatialHash.js` `CELL_SIZE`,
  `rebuildSpatialHash`; `./js/narrowphase.js` `outlineContact`; `./js/events.js` `recordEvent`,
  `applyEvent`; `./js/vec2.js` `distance`; plus plan-d and plan-c imports at release merge.
- Top-level names:
  - shared names once: `snapshot`, `first`, `second`, `ids`, `rng`, `a`, `b`, `outline`, `grabbed`,
    `body`, `point`, `constraintCount`, `pinned`, `loose`, `unknownThrew`;
  - plan-a owns its existing A2/A3/P1 names (`otherSeed`, `placed`, `loop`, `loopConstraints`,
    `visitedLoop`, `currentLoop`, `previousLoop`, `rope`, `ropeConstraints`, `loopTopStart`,
    `ropeTopStart`, `loopBottom`, `loopBottomStart`, `ropeBottomStart`, `pinnedParticle`,
    `pinnedStart`, `overridden`, `clothStart`, `clothAfter`, `windy`, `windParticle`, `windStartX`,
    `freeWorld`, `freeRope`, `freeStart`, `topWorld`, `topRope`, `topStart`, `bottomWorld`,
    `bottomRope`, `bottomStart`) and A3's and P1's blocks stay bare-scoped, adding zero new
    top-level declarations, imports, helpers or test functions;
  - plan-b owns `CONTACT_TOLERANCE` and `heldContact` as its only new top-level declarations from
    B3, plus its existing B1/B2r/B2 top-level names (`squareVertices`, `shapeWorld`, `polygonShape`,
    `zeroAnglePolygonPoints`, `polygonOutline`, `rotatedPolygonPoints`, `rotatedOutline`,
    `circleFrom`, `circleNear`, `circleFar`, `square`, `squareNear`, `squareFar`, `box`,
    `circleAgainstBox`, `circleOutsideBox`, `contactCases`, `overlap`, `seedCircle`, `added`,
    `pairFound`, `overlapped`, `polygonWorld`, `polygonA`, `polygonB`, `polygonC`, `polygonCircle`,
    `polygonPairContact`, `polygonCircleContact`, `candidateCounts`); all other B3 variables are
    block-scoped.
  - The two lists do not collide. Any collision found at the release merge-resolution pass is
    renamed within the owning block without touching assertions.
- P1's strengthened cloth drape block is plan-a's and is unchanged by B3; plan-b's adapted
  `overlap` and `polygonWorld` fixtures are plan-b's.
- Semantic compatibility after merge: the merged opening state keeps plan-b's three body circles at
  the same positions and radii and plan-a's cloth patches, loop and rope. Plan-a's particle and
  constraint counts (208 cloth constraints, 225 total) are unaffected by plan-b bodies, and the
  body solver changes no particle motion, so plan-a's and plan-b's assertions keep their expected
  values.

## Merged `js/world.js` doc comments

- P1's corrected `createOpeningState` doc wins: `Populate a world with two fixed-position cloth
  patches, three fixed-position falling circles, and a seeded soft-body loop and rope.` Plan-b's
  older one-cloth-patch wording is dropped.
- `createWorld` and `createBaseWorld` docs describe the merged contract: `createBaseWorld` carries
  the settings union `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: -200, y: 0 }, stretchLimit: 8 }`,
  transient `contacts: []` and `candidatePairs: []`, seeded generator, null grab and empty
  recorded events; `createWorld(seed, width, height)` returns
  `createOpeningState(createBaseWorld(seed, width, height))`. No stale single-cloth wording remains.
- `stepWorld` keeps plan-b B3's wording naming contact detection and resolution between the body
  step and the cloth constraint pass; `collideBodies` keeps plan-b B3's outline-bounds clamp wording
  with no velocity writes.
- P1 changes no executable code in `js/world.js`; B3's executable changes are already covered by the
  merged world target in `plan-a-coding-done+plan-b-B3.md`. Plan-a's branch keeps
  `stepFallingBodies` until the release merge brings `stepRigidBodies` plus `solveContacts`.

## Boundaries and release merge

- P1 updates `docs/cloth.md` only; plan-b owns `docs/bodies.md`; neither edits the other's page or
  `docs/requirements.md`.
- The render merge follows the plan-c camera design with plan-a's doc correction absorbed.
- The actual world-code merge, the `check.mjs` union, the merged line-1 header and collision renames
  within the owning block, and cross-branch verification are release merge-resolution work.

## Resolution phases

- plan-b **`B3r4`** (B3r, B3r2 and B3r3 are taken), title *Merged check script and opening-state
  comment contract*: a minimal branch-local no-code contract and verification phase on branch
  `plan-b` at `ec51cff`. It confirms the branch state, records the check union, import and
  top-level-name allocation, the world doc-comment resolution and the release merge assignment;
  changes no repository file, makes no branch commit and adds no test function. `SV`, `UT` and
  `REL` keep their statuses as the cleanup rows.
- plan-a **`P1r`**, same title: a minimal branch-local no-code contract and verification phase on
  branch `plan-a` at `dcb5732`, sitting directly before P1. It confirms the branch state, records
  this contract and assigns the merge work to the release merge-resolution pass, changes no
  repository file and makes no branch commit. P1 returns to `planned` with `Phase file` `-` and
  `Depends on` `P1r`; `SV` stays `planned`, `UT` and `REL` stay `ready`. After P1r,
  `REVIEW AND ADVANCE` promotes P1 and details it fresh; the sheared-cloth drape block stays
  bare-scoped with zero new top-level declarations, imports, helpers or test functions.
