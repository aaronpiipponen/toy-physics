# Shared design: pair plan-b-B3+plan-c-C2

Settled between the plan-b orchestrator (leader) and the plan-c orchestrator for phase B3 of plan-b
and phase C2 of plan-c, on the landed B2, C2r and C2r2 trees.

The overlap is `js/world.js`, `check.mjs`, the outline-bounds need of `resizeWorld` against plan-b's
radius-less polygon bodies, and the shared `wakeBody` / world-contacts contract.

## Shared outline bounds helper

`js/bodies.js` exports `outlineBounds(outline)` returning `{ minX, maxX, minY, maxY }`:

- circle outline: `center.x ± radius` and `center.y ± radius`;
- polygon outline: the minimum and maximum coordinate over `outline.points`;
- any other outline kind throws.

It is the single outline-bounds implementation, DOM-free. Both resolution phases add the same
export on their own branch:

- plan-b `B3r` adds it to plan-b `js/bodies.js` and makes `js/spatialHash.js` import it instead of
  its private copy. Held `B3` keeps it as the single bounds source for the solver and
  `collideBodies`.
- plan-c `C2r3` adds the same export to plan-c `js/bodies.js` (by outline shape, so it is ready for
  radius-less polygons after merge) and uses it for `resizeWorld`.

## `js/world.js` target shape

Both branches keep the existing substep calls in their settled order. The merged file is the union
of the two plans' changes.

- **plan-b B3**: imports `bodyOutline`, `outlineBounds` from `./bodies.js` and `solveContacts` from
  `./solver.js`. `stepWorld` calls `solveContacts(world)` after `detectContacts(world)` and before
  `solveClothConstraints(world, world.settings.constraintIterations)`. `collideBodies(world)` clamps
  every body's `position` using `outlineBounds(bodyOutline(body))` and writes no velocity. Doc
  comments updated. B3 must not touch `resizeWorld` or its callers.
- **plan-c C2r3**: adds `export function resizeWorld(world, width, height)` in `js/world.js`,
  importing `bodyOutline` and `outlineBounds` from `./bodies.js`. It sets `world.width` and
  `world.height`, then for each body computes `bounds = outlineBounds(bodyOutline(body))` and
  translates only `body.position`: x shifts by `-bounds.minX` when `minX < 0`, otherwise by
  `-(bounds.maxX - width)` when `maxX > width`; y shifts by `-bounds.minY` when `minY < 0`,
  otherwise by `-(bounds.maxY - height)` when `maxY > height`. It never writes `velocity`, `angle`
  or `radius`, and never adds or writes `contacts` or `candidatePairs`. It works for circles and
  polygons.
- **plan-c C2/C2r3** does not touch `stepWorld`, integration, `settings`, `grab`,
  `createOpeningState`, `contacts` or `candidatePairs`. **plan-b B2/B3** does not touch `resizeWorld`
  or its callers. The shared `./bodies.js` import line is the same on both sides and merges as one.

## `wakeBody`, contacts and sleeping ownership

- plan-b owns `wakeBody(body)` (signature unchanged; sets `sleeping = false` and `restTimer = 0`),
  `world.contacts`, `world.candidatePairs`, sleeping fields and solver fields.
- plan-c C2/C2r3 only calls `wakeBody` (erase wakes every remaining body) and assumes only that
  `sleeping` becomes false. It adds no sleeping or timer code and writes no contact or solver fields.
- Stale `contacts` or `candidatePairs` between a paused edit or resize and the next substep are
  transient simulation output and are not plan-c's concern; they are rebuilt in the next substep.

## `check.mjs` target shape

`check.mjs` is the single top-level script. Each plan keeps its own assertion blocks independent,
with no cross-plan fixtures and no shared mutable world:

- plan-c **C2r3** updates the header sentence and adds:
  - `outlineBounds` on a hand-built polygon outline `{ kind: "polygon", points: [...] }` returning
    exact min/max, and an unknown outline kind throwing;
  - a `resizeWorld(world, width, height)` assertion that builds a world, resizes to smaller bounds,
    asserts every body's `outlineBounds(bodyOutline(body))` lies inside `[0, width] × [0, height]`,
    asserts every non-position body field (`velocity`, `radius`, `density`, `material`, `sleeping`
    and the rest) is unchanged, and asserts no `contacts` or `candidatePairs` field is added.
- plan-b **B3** keeps all its assertions as detailed: material colors, restitution pair, friction
  pair, wall contacts, off-center impulse, stack/sleep/wake, held-body contact, and the two existing
  `stepWorld` contact fixtures marking their overlapping bodies sleeping before `stepWorld` so
  their exact candidate, contact, normal and depth values hold after the solver.

At the release merge the merged script is the union of all branches' independent assertion blocks:
plan-b collision assertions, plan-c interaction/controller checks, plan-e E1 clock/cap/mean and
control-name scan, and plan-d preset/replay assertions. Independent worlds stay isolated, no
assertion is deleted or weakened, and the merged line-1 header names all covered checks. Each
resolution phase verifies only its own branch's blocks.

## Resolution phases and merge boundary

- plan-b resolution phase `B3r` implements on branch `plan-b`: the `outlineBounds` export in
  `js/bodies.js` and the `js/spatialHash.js` import switch, with its fast gate. Held `B3` is then
  re-detailed fresh on top of that contract without re-adding the helper.
- plan-c resolution phase `C2r3` (ids `C2r` and `C2r2` are already done) implements on branch
  `plan-c`: the `outlineBounds` export in `js/bodies.js`, `resizeWorld` in `js/world.js`, and the
  check assertions above, with its fast gate. It does no `app.js`, `main.js`, `index.html`,
  `style.css`, `camera.js` or `interaction.js` work. Held `C2` is then re-detailed fresh without
  `resizeWorld`, `outlineBounds` or the resize check, keeping tools, camera, touch, main.js and
  the `resizeWorld` caller.
- After resolution, held phases `B3` and `C2` return to `planned` and are detailed fresh before
  their implementers.
- Cross-branch verification of `resizeWorld` against real plan-b polygon bodies and the full
  `check.mjs` union is assigned to the release merge-resolution pass, because it needs both
  branches' landed code and cannot run on either branch alone.
- Other files do not overlap: `js/solver.js` and `docs/bodies.md` belong to plan-b; `js/camera.js`,
  `js/interaction.js`, `js/events.js`, `js/render.js`, `js/app.js`, `js/main.js`, `index.html` and
  `style.css` belong to plan-c.
