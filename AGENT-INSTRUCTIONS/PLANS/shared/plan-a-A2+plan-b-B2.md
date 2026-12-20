# Shared design: pair plan-a-A2+plan-b-B2

Settlement between plan-a (held phase A2, resolution phase A2r) and plan-b (held phase B2, resolution phase B2r). Each plan reaches this design with its own code on its own branch. Commits never move between plan branches, no branch is merged, rebased or cherry-picked onto another, and the release merge resolves textual conflicts by this design.

## 1. `js/world.js` target shape after the release merge

- Imports: `makeClothPatch, pinParticle, solveClothConstraints` from `./cloth.js`; `makeFallingCircle, stepRigidBodies, wakeBody` from `./bodies.js`; `makeSoftBodyLoop` from `./softbody.js`; `makeRope` from `./rope.js`.
- `settings`: `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, windX: 120, windY: 0 }`.
- `createOpeningState`: the two cloth patches from A1 (`makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28)` and `makeClothPatch(world, { x: 120, y: 280 }, 8, 5, 28)`), the three `makeFallingCircle` calls, then the seeded soft-body loop (`center = { x: 240 + world.rng.next() * 80, y: 460 + world.rng.next() * 40 }`, `makeSoftBodyLoop(world, softCenter, 36, 12)`, top particle pinned through `pinParticle`) and seeded rope (`ropeOrigin = { x: 40 + world.rng.next() * 50, y: 240 + world.rng.next() * 40 }`, `makeRope(world, ropeOrigin, 8, 24, true, false)`), in that rng draw order.
- `integrateParticles`: skips pinned particles, keeps per-kind `gravityY` and `damping` overrides with `??` fallback to world values, and adds `settings.windX * dt * dt` and `settings.windY * dt * dt` to unpinned particle positions alongside gravity.
- `stepWorld` substep order: `integrateParticles(world, dt)`, `pullGrab(world)`, `stepRigidBodies(world, dt)`, `solveClothConstraints(world, world.settings.constraintIterations)`, `collideParticles(world)`, `collideBodies(world)`, then `world.tick += 1`.
- `collideBodies` stays B1's circle clamp until B3.

## 2. Shared vector helpers (`js/vec2.js`)

Neither A2 nor B2 edits `js/vec2.js`. Narrowphase uses its existing helpers and inline arithmetic.

## 3. New modules

- Plan-a/A2 adds `js/softbody.js` (`makeSoftBodyLoop`) and `js/rope.js` (`makeRope`).
- Plan-b/B2 adds `js/spatial-hash.js` (`candidatePairs`) and `js/narrowphase.js` (`contactBetween`).
- The two sets are disjoint and neither plan edits the other's modules.

## 4. `check.mjs` merge

- One script. The release merge keeps every assertion from both branches and combines imports into one bodies import `{ bodyOutline, makeFallingCircle, makePolygonBody }` plus the new module imports, dropping the unused side-effect `import "./js/cloth.js";`.
- Plan-a/A2 asserts use plan-distinct local names (`softParticles`, `ropeParticles`, `other`, `ropeCheck`, `windX`/`windY` variants). Plan-b/B2 asserts use distinct local names of their own and must not assume opening particle or constraint totals from either branch: they build fresh worlds or derive counts from the bodies they add.
- The merged opening world has 3 bodies, 120 particles and 190 constraints. Plan-b/B2's branch-local acceptance still sees plan-b's 60-particle opening; that is branch-local only.
- `candidatePairs` checks use their own `createRng(SEED)` spread, independent of opening-state rng draws.

## 5. Branch assignments

- Plan-a/A2: adds `js/softbody.js` and `js/rope.js`; edits `js/world.js` (settings `windX`/`windY`, wind in `integrateParticles`, seeded opening loop and rope, imports, doc comments) while keeping its branch's `stepFallingBodies` call because B1 is not on plan-a; edits `check.mjs` (A2 assertions, zero wind in the A1 override check, removes the unused side-effect cloth import). Calling `stepRigidBodies` from plan-a is release-merge-only work, assigned to the release merge-resolution pass.
- Plan-b/B2: edits `js/bodies.js`, adds `js/spatial-hash.js` and `js/narrowphase.js`, edits `check.mjs` (B2 assertions only); leaves `js/world.js` and `js/vec2.js` untouched as its phase states, keeping B1's `stepRigidBodies` call.
- Release merge-resolution pass: resolves `js/world.js` to the target shape in section 1 (B1's `stepRigidBodies` plus A2's per-kind/wind integration and seeded opening work) and resolves `check.mjs` by keeping both branches' assertion blocks with the combined imports from section 4.

## 6. Resolution phases

- A2r and B2r are no-code conformance phases: no branch code change is needed before the held phases. Each confirms its branch's current files match its side of this design and that the release merge-resolution pass owns the `js/world.js` call-site combination and the `check.mjs` assertion-block merge.
- After a resolution, held A2 and B2 return to `planned` and are detailed fresh citing this shared design.
