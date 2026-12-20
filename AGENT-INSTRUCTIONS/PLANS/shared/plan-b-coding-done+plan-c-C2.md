# Shared design: pair `plan-b-coding-done+plan-c-C2`

Plans: `plan-b` (leading, coding done / B3r started) and `plan-c` (held phase C2).
Both branches keep their own code; the release merge combines them by this design.

## Target shape of shared code

1. **`check.mjs` after the release merge** is one flat inline script with one final
   `console.log("ok");` after every block, in this order: the existing opening checks (ids,
   600-tick determinism, circle mass and floor settle, grab pull, recorded events), plan-c's C1
   blocks (`lookup`, `dragged`, `colors`), plan-c's C2 appended blocks (tool events on
   `toolsWorld`, `nearestErasable` on `lookup`, camera on `cameraState`, resize fit on
   `fitWorld`), plan-b's B2 blocks (polygon body, spatial hash scaling, SAT contacts), plan-e's
   landed clock-batching/cap, step-mean and accessible-control-name blocks (per shared design
   `plan-b-B3+plan-e-coding-done` rule 1, whose relative order B2 -> plan-e -> B3 is kept), then
   plan-b's B3 blocks (materials/solver, stack/sleep, held-body collision). Every assertion from
   every branch stays; none is dropped or weakened. The header line 1 names all coverage:
   `// Headless deterministic check for the opening world state, ids, outlines, masses, floor settle, the grab pull, recorded drag and tool events, grabbable and erasable lookup, camera pan and zoom mapping, resize fit and kind colors, polygon bodies, spatial hash pairs, SAT contacts, materials, the impulse solver, stacks, sleeping, held-body collisions, the fixed-tick clock, step timing and accessible control names.`
   The top imports are the deduplicated union, with no side-effect `./js/cloth.js` import because
   cloth loads through `js/world.js`: `readFileSync` from `node:fs`; `createRng` from
   `./js/rng.js`; `createWorld, stepWorld, FIXED_DT, SEED` from `./js/world.js`;
   `advanceClock, recordStepMs, MAX_CATCHUP_TICKS` from `./js/clock.js`; `bodyOutline, bodyBounds,
   makeFallingCircle, makePolygon, MATERIALS, fitBodiesInWorld` from `./js/bodies.js`;
   `candidatePairs, CELL_SIZE` from `./js/spatialHash.js`; `contactBetween` from `./js/sat.js`;
   `recordEvent, applyEvent` from `./js/events.js`; `nearestGrabbable, outlineContains,
   nearestErasable` from `./js/interaction.js`; `KIND_COLORS` from `./js/render.js`;
   `createCamera, panCamera, zoomCamera, screenToWorld, CAMERA_PAN_STEP, CAMERA_ZOOM_FACTOR,
   CAMERA_MIN_ZOOM, CAMERA_MAX_ZOOM` from `./js/camera.js`. The script adds zero functions beyond
   the existing `snapshot`.
2. **`square` ownership and unique locals:** plan-b keeps `square` as the point-array polygon
   vertices used by its B2/B3 blocks; plan-c's C1 outline object is renamed `square` ->
   `outlineSquare` (its declaration and the two `outlineContains` uses only) in plan-c's minimal
   resolution phase `C2r3`. C2's new blocks must not declare `square` and use only its named
   locals (`toolsWorld`, `toolBody`, `toolClothBefore`, `erasedParticle`, `cameraState`,
   `cameraCenter`, `fitWorld`) alongside C1 locals (`lookup`, `freeParticle`, `pinnedParticle`,
   `nearBody`, `dragged`, `draggedBody`, `startPoint`, `startGap`, `afterGap`, `movedPoint`,
   `colors`), which are distinct from plan-b's B3r additions (`CONTACT_TOLERANCE`,
   `materialNames`, ..., `heldContact`) and plan-e's landed names (`single`, `batched`, ...,
   `readAttributes`, `html`, `controls`). Cross-pair note: plan-a's shared design
   `plan-a-coding-done+plan-c-C2` rule 2 replaces the starting single-particle pin/unpin block and
   its `pinned` declaration with plan-a's per-kind `pinned` block; plan-b's baseline pin/unpin
   block is superseded the same way at the release merge so `pinned` is declared once, and
   plan-c's assertions do not reference `pinned`. `colors` keeps passing because plan-b's
   material colors (`#ececf2`, `#f0a35e`, `#7fd4f0`) are distinct from `KIND_COLORS` and
   `#232434`.
3. **`js/render.js` after the merge** is plan-c's C1/C2 file: `KIND_COLORS`, `traceOutline` for
   circle and polygon outlines, the grabbed target mark, C2's camera transform and camera-inclusive
   `drawWorld` doc comment. Plan-b's inline polygon branch in `drawWorld` is dropped;
   `traceOutline` already renders polygon bodies from `bodyOutline` in `MATERIALS` colors, so
   plan-b's polygon drawing behavior is preserved.
4. **`js/bodies.js` after the merge** is plan-b's `js/bodies.js` (rigid circle and convex polygon
   makers, `MATERIALS` `default`/`rubber`/`ice`, `restTime`/`sleeping`, `bodyOutline`,
   `bodyBounds`, `wakeBody` resetting sleeping and rest timer, `stepRigidBodies` and its solver
   path), with plan-c's exported `fitBodiesInWorld(world)` added for the merge. `bodyBounds(body)`
   returns world-space `{ minX, minY, maxX, maxY }`. The merged `fitBodiesInWorld` shifts each
   body's position once by `dx = bounds.minX < 0 ? -bounds.minX : bounds.maxX > world.width ? world.width - bounds.maxX : 0`
   and the analogous `dy` for `minY`/`maxY`, leaving already-inside bodies and velocity unchanged,
   and works for circles and polygons (assuming the view is at least a body's size across each
   axis); `js/main.js` keeps its `fitBodiesInWorld` import. Because plan-b's code is not on
   plan-c's branch, plan-c's C2 keeps its circle `body.radius` clamp on its branch and the release
   merge switches `fitBodiesInWorld` to the `bodyBounds` clamp; C2's resize-fit check on opening
   circles still passes. C2's other body-side uses (`makeFallingCircle(world, point, 16)` for
   addBody, `wakeBody(body)` on erase waking sleeping bodies and resetting the rest timer,
   `bodyOutline`/`MATERIALS` in pointer and render paths) work unchanged against plan-b's makers
   and exports; C2's erase check marks bodies sleeping with `sleeping = true` and erase wakes them
   through `wakeBody`.
5. **Resolution phases:** plan-b has no held coding phase (B3r has started, counts as implemented,
   and keeps its branch contract), so plan-b writes no resolution phase file; its side's
   deliverable is rules 1-4 and the release-merge `fitBodiesInWorld` contract. Plan-c's resolution
   phase `C2r3` (minimal, branch `plan-c`) renames `square` -> `outlineSquare` in plan-c's
   `check.mjs` (declaration and the two `outlineContains` uses only) and changes nothing else;
   `C2r` and `C2r2` are already used ids. After `C2r3` lands, the held C2 is freshly detailed
   against this design, keeping its existing C1 assertions, adding only its named locals and no
   `square`, and ending with one `console.log("ok");`.
6. **What each plan may rely on:** plan-b's branch is unchanged by this settlement and resumes
   B3r; plan-c may rely on plan-b branch's `bodyBounds`, `bodyOutline` polygon branch,
   `MATERIALS` names/colors, `wakeBody` reset and sleeping semantics at the release merge only.
   At the release merge rules 1-4 resolve the `check.mjs`, `js/render.js` and
   `fitBodiesInWorld`/`bodies.js` conflicts. Other touched files remain disjoint.
