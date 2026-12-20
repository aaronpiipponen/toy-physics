# Shared design: pair plan-a-coding-done+plan-c-C2

Settled between the plan-a orchestrator (leader) and the plan-c orchestrator for plan-a's
particle-core work (A2 and planned A3) and phase C2 of plan-c, on the shared `js/world.js`,
`js/render.js` `drawWorld` and single-script `check.mjs` seam.

## Branch state the design starts from

- plan-a (at `1cd8853`): A2 is done. `createWorld(seed, width, height)` builds the world object
  directly with settings `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: -200, y: 0 } }`;
  `createOpeningState(world)` adds two cloth patches, three falling circles, a pinned soft-body loop
  and a rope placed from `world.rng`. `drawWorld(ctx, world, width, height)` has the stale line-4 doc
  comment "Draw the floor, cloth constraints, particles and falling circles." Plan-a A3 is active and
  detailed (not implemented, held at its start): it adds `stretchLimit: 8` to `createWorld`'s
  settings literal and one doc sentence in `js/world.js`, tears constraints inside
  `solveClothConstraints` in `js/cloth.js`, rewrites the `drawWorld` line-4 doc comment to
  "Draw the floor, every constraint, every particle and every body." in `js/render.js` (doc comment
  only, no code), adds its `check.mjs` inline blocks and creates `docs/cloth.md`. It adds no
  `stepWorld` call, no `resizeWorld` and no camera code.
- plan-c (at `6515d5e`): C2r3 is done, adding `bodyOutline`/`outlineBounds` to `js/bodies.js` and the
  `js/world.js` import plus `export function resizeWorld(world, width, height)`, with `check.mjs`
  bounds and resize blocks. C2 is active and detailed: it edits `drawWorld` to
  `drawWorld(ctx, world, width, height, camera)` with a camera transform and no `clearRect`, rewrites
  its doc comment, adds its own `check.mjs` blocks, and does not edit `js/world.js` or `js/bodies.js`.

## Target shape of the merged files

- **`js/world.js`:** the union of all settled layers. On branch `plan-a`, `createWorld` remains the
  direct world literal and A3 adds `stretchLimit: 8` to that settings literal and one doc sentence;
  at the release merge plan-d's `createBaseWorld` carries the full union of settings defaults
  `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: -200, y: 0 }, stretchLimit: 8 }`
  with `createWorld = createOpeningState(createBaseWorld(...))`, plan-d's
  `serializeWorld`/`deserializeWorld` beside it, plan-c's `bodyOutline`/`outlineBounds` import and
  `resizeWorld(world, width, height)` unchanged beside them, and plan-b's step calls in their settled
  order. plan-a A3 touches only `createWorld`'s settings literal and doc comment, not `resizeWorld`
  or the bodies import. plan-c C2 and C2r4 rely only on `resizeWorld` and the existing
  `createWorld(seed, width, height)` signature, touch nothing in `js/world.js`, and do not alter
  `resizeWorld` or its callers.
- **`js/render.js`:** at the release merge take plan-c C2's `drawWorld(ctx, world, width, height, camera)`
  implementation (camera save/translate/scale/restore, no `clearRect`, caller clears) with one doc
  comment describing what the merged function actually draws: the floor, every constraint, every
  particle, every body and the grabbed-target mark, under the camera view with the caller-cleared
  canvas. Plan-a A3's doc-comment-only correction is absorbed into C2's rewritten doc comment and its
  intent (no "cloth constraints" wording; every constraint, particle and body named) is kept. On
  branch `plan-a`, A3 makes its doc-only correction because plan-c's code is not there; on branch
  `plan-c`, C2 rewrites the function and its doc comment to the wording above. No plan-a code change
  in `js/render.js` beyond the doc comment.
- **`check.mjs`:** one top-level script with no test functions. The merged content is the union of
  independent assertion blocks: plan-a's opening/cloth/loop/rope/wind/pinning/tearing/drape blocks,
  plan-c's pointer/controller/camera/resize/erase/tool-event blocks, plan-b's collision assertions,
  plan-d's preset/serialization/replay assertions, and plan-e's E1 clock/cap/rolling-mean assertions
  and control-name scan. Each block keeps its own isolated scratch worlds, with no cross-plan fixture
  and no shared mutable world; no assertion is deleted or weakened; the line-1 header names all
  covered checks. If two blocks pick the same top-level `const` name, the release merge-resolution
  pass renames within one block without touching assertions. Each resolution phase verifies only its
  own branch's blocks.
- **`docs/`:** plan-a creates `docs/cloth.md`; plan-c creates `docs/interaction.md` in C3. The pages
  are disjoint, and neither plan writes the other's page or edits `docs/requirements.md`.

## Resolution phases and merge boundary

- plan-a resolution phase **`A3r`**, titled *Shared world settings, render doc and check split
  contract*: a branch-local no-code contract and verification phase before held A3. It confirms
  plan-a's current branch (A2 at `1cd8853`) has `createWorld` with A1/A2r settings and the A2 opening
  state, no `resizeWorld`, no `outlineBounds` import, no camera `drawWorld`, and independent
  `check.mjs` blocks; records that A3 adds only its `createWorld` settings/doc change,
  `solveClothConstraints` tearing, its render doc-only correction, its `check.mjs` blocks and
  `docs/cloth.md`; and assigns the merged world/render/check union and top-level name-collision
  cleanup to the release merge-resolution pass. It then leaves A3 `planned` with its phase file
  cleared, and `REVIEW AND ADVANCE` promotes and details A3 fresh on top of the A3r contract.
- plan-c resolution phase **`C2r4`** (ids `C2r`, `C2r2` and `C2r3` are already done): a branch-local
  no-code contract and verification phase with the same role on branch `plan-c`. It confirms C2r3's
  `resizeWorld`/`outlineBounds` and assertions are present, no plan-a world/render changes were
  pulled in, and C2 adds no `js/world.js` or `js/bodies.js` edit; records the merged `world.js`,
  `drawWorld` doc wording and four-plan `check.mjs` union; and assigns merge-only work to the
  release merge-resolution pass. It changes no product, test or doc file and makes no branch commit;
  its receipt names base equal to head and its fast gates run on that head. It then leaves C2
  `planned` with its phase file cleared, and `REVIEW AND ADVANCE` promotes and details C2 fresh so
  its step 4 doc-comment wording matches the merged `drawWorld` wording and the release-merge
  assignment is recorded.

Cross-branch verification of the merged world/render/check union needs both plans' landed code and
belongs to the release merge-resolution pass, not to either resolution phase.
