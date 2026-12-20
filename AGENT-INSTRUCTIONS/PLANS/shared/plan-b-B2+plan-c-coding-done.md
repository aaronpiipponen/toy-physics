# Shared design: pair plan-b-B2+plan-c-coding-done

Settlement between plan-c (held phase C3, resolution phase C3r) and plan-b (held phase B2, resolution
phase B2r.1). Each plan reaches this design with its own code on its own branch. Commits never move
between plan branches, no branch is merged, rebased or cherry-picked onto another, and the release
merge resolves textual conflicts by this design.

## 1. `check.mjs` merge

- One script. The release merge-resolution pass keeps every assertion block from plan-c C3 (trails
  and the extended drawing-color check) and from plan-b B2 and B3 (polygon bodies, spatial hash, SAT
  contacts, impulse solving, stacks and sleeping), with each branch's assertions using unique
  top-level local names. Neither branch edits the other's assertions, merges the script, or drops the
  other's assertions before the release merge.
- The merged import list is the union of live imports, de-duplicated. It follows the existing
  `plan-a-A2+plan-b-B2` design section 4 for shared imports: one bodies import
  `{ bodyOutline, makeFallingCircle, makePolygonBody, MATERIALS }`, one import from each of `js/world.js`,
  `js/events.js`, `js/rng.js`, `js/interaction.js`, `js/camera.js`, `js/render.js`, `js/trails.js`,
  `js/spatial-hash.js` and `js/narrowphase.js`, and no side-effect `import "./js/cloth.js";`.
- Plan-c's branch-local `check.mjs` keeps its own side-effect cloth import until the release merge.
  Plan-b's B2/B3 branches keep their own `check.mjs` assertion blocks and side-effect cloth import
  as those phases state. Plan-b's branch assertions do not assume opening particle, constraint or
  body totals from plan-c or plan-a.
- Plan-c's C3 trail assertions use names local to its block (`trails`, trail check variables) and
  add the C3 color constants to the existing pairwise-distinct color check. Plan-b's B2/B3
  assertions keep names local to their own blocks. No top-level helper or loop variable is shared
  across the two branches' blocks.

## 2. Drawing palette and `MATERIALS`

- Plan-c owns the drawing-color contract in `js/render.js`. The released palette is:
  - `BACKGROUND_COLOR = "#232434"`;
  - `KIND_COLORS = { constraint: "#f4d35e", pinnedParticle: "#ff5c8a", freeParticle: "#5cc8ff" }`;
  - `GRABBED_MARK_COLOR = "#a98ae0"`;
  - C3 adds `TRAIL_COLOR = "#7ee787"` and `COLLISION_SHAPE_COLOR = "#ff9f43"`.
- Plan-b B2 adds no materials. Plan-b B3 adds its `MATERIALS` entries in `js/bodies.js`; every
  material color must be a six-digit hex value distinct from the background, every `KIND_COLORS`
  value, `GRABBED_MARK_COLOR`, `TRAIL_COLOR`, `COLLISION_SHAPE_COLOR`, and every other material
  color. The starting `default` color is `#ececf2`.
- Plan-c's merged `check.mjs` remains authoritative for the whole `MATERIALS` table and checks every
  material against all listed plan-c colors dynamically, so a new plan-b B3 material needs no new
  plan-c renderer check. Plan-b's own branch check still verifies its branch materials against the
  background and each other.

## 3. `js/world.js` target shape and `collideBodies`

- Plan-c C2 owns `resizeWorld(world, width, height)` in `js/world.js`: it sets `world.width` and
  `world.height` in CSS pixels without scaling positions, then clamps particles and bodies through
  the existing `collideParticles(world)` and `collideBodies(world)` helpers.
- Plan-b B2 does not edit `js/world.js`. Plan-b B3 owns generalizing `collideBodies(world)` so it
  clamps both circle and polygon bodies inside `world.width` and `world.height` through
  `bodyOutline`, keeping the same `collideBodies(world)` signature and using `world.width`/`world.height`
  directly. It does not depend on `body.radius` for polygons and adds no second resize path.
- The release merge combines plan-c's `resizeWorld` with plan-b B3's generalized `collideBodies`;
  `resizeWorld` then works for polygon bodies without a branch-local copy. Neither branch edits the
  other's side before the release merge.
- The step order and all other plan-a+plan-b shared step-core rules stay as settled in
  `plan-a-A2+plan-b-B2.md`; this pair changes none of them.

## 4. Branch assignments

- Plan-c C3: edits `js/trails.js` (create), `js/interaction.js`, `js/render.js`, `js/app.js`,
  `js/main.js`, `index.html`, `style.css`, `check.mjs` and `docs/interaction.md` (create) as its
  phase specifies. It adds trail assertions and the extended drawing-color check (the three
  additional color constants) to its own `check.mjs`, with keyboard controls proven by the browser
  load gate, does not edit `js/bodies.js`, `js/world.js` or `js/vec2.js`, and does not
  merge or remove plan-b assertions.
- Plan-b B2: edits `js/bodies.js`, creates `js/spatial-hash.js` and `js/narrowphase.js`, and edits
  `check.mjs` with B2 assertions only; does not edit `js/world.js`, `js/vec2.js`, `js/render.js` or
  the palette. Plan-b B3 later adds its `MATERIALS` entries with the section 2 colors, edits
  `js/bodies.js` and the solver module(s) it details, and generalizes `collideBodies` in
  `js/world.js` as section 3 states. Plan-b B2/B3 keep their own check assertions and side-effect
  cloth import until the release merge.
- Release merge-resolution pass: resolves `check.mjs` to section 1 (union of imports and assertion
  blocks, no side-effect cloth import) and resolves `js/world.js` to section 3 (plan-c's
  `resizeWorld` plus plan-b B3's generalized `collideBodies`, with the step-core shape from
  `plan-a-A2+plan-b-B2.md`).

## 5. Resolution phases

- Plan-c C3r is a no-code conformance phase: it confirms plan-c's branch files and C3 phase contract
  match plan-c's side of this design, and that the release merge-resolution pass owns the `check.mjs`
  assertion-block merge and the combination of `resizeWorld` with B3's generalized `collideBodies`.
  After C3r passes, held C3 returns to `planned` and is detailed fresh citing this design and
  `plan-a-A2+plan-b-B2.md`.
- Plan-b B2r.1 is a no-code conformance phase: it confirms plan-b's B2 phase contract and branch
  files match plan-b's side of this design, and that the release merge-resolution pass owns the
  `check.mjs` merge, plan-b B3's palette and `collideBodies` generalization, and the combination
  with plan-c's `resizeWorld`. It does not reuse the done `B2r` row; after B2r.1 passes, held B2
  returns to `planned` and is detailed fresh citing both shared designs.
