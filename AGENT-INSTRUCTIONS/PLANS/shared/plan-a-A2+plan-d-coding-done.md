# Shared design: pair plan-a-A2+plan-d-coding-done

Settlement between plan-d (coding-done at the overlap, held phase D3, resolution phase D3r) and plan-a (held phase A2, resolution phase A2r3). Each plan reaches this design with its own code on its own branch. Commits never move between plan branches, no branch is merged, rebased or cherry-picked onto another, and the release merge resolves textual conflicts by this design.

## 1. `js/world.js` release-merge target

- Plan-d's already-landed serialization seam stays verbatim: `clonePlain`, `serializeWorld`, `deserializeWorld`, the module header naming the step loop and plain-data serialization, and `createWorld` with `grab: null` and `recordedEvents: []`.
- Plan-a/A2 adds the `pinParticle` import from `./cloth.js`, `makeSoftBodyLoop` from `./softbody.js` and `makeRope` from `./rope.js`; sets `settings` to `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, windX: 120, windY: 0 }`; adds the seeded soft-body loop and rope in `createOpeningState`; adds `settings.windX * dt * dt` and `settings.windY * dt * dt` to unpinned particle integration in `integrateParticles` beside the per-kind `gravityY`/`damping` overrides; and updates the doc comments its edits make stale.
- The merged `createOpeningState` target is plan-a's A1 two cloth patches (`makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28)` and `makeClothPatch(world, { x: 120, y: 280 }, 8, 5, 28)`) before the three falling circles (`{ x: 200, y: 80 }` radius 18, `{ x: 320, y: 40 }` radius 14, `{ x: 420, y: 120 }` radius 22), then A2's seeded soft-body loop (`center = { x: 240 + world.rng.next() * 80, y: 460 + world.rng.next() * 40 }`, `makeSoftBodyLoop(world, softCenter, 36, 12)`, top particle pinned through `pinParticle`) and seeded rope (`ropeOrigin = { x: 40 + world.rng.next() * 50, y: 240 + world.rng.next() * 40 }`, `makeRope(world, ropeOrigin, 8, 24, true, false)`), in the A2 rng draw order, alongside plan-d's serialization seam verbatim. The merged opening world is therefore 3 bodies, 120 particles and 190 constraints.
- The `stepWorld` substep order follows `plan-a-A2+plan-b-B2.md` section 1 (plan-a's branch keeps its `stepFallingBodies` call; the release merge may adopt `stepRigidBodies` per that design).
- No change to `serializeWorld` or `deserializeWorld` is needed for A2: the seam already copies `settings` whole and every plain particle, constraint and body field, so `kind`, soft-body and rope particles, their constraints, `settings.kinds`, `windX` and `windY` round-trip unchanged. Plan-d's `assertScenarioShape` in `js/scenarios.js` accepts extra fields and preserves them, so the save format and validation need no change.
- After the merge plan-d's `Opening` preset delegates to `createOpeningState`, so it inherits the merged opening; every other plan-d preset calls `prepareWorld` (clears the scene, resets `nextId`, reseeds `rng`) so its builds stay deterministic and independent of opening counts. Plan-d's D3 replay rebuilds through `createWorld` + preset `build` + `stepWorld` + `applyEvent`, inheriting wind, soft bodies and ropes deterministically with no `js/scenarios.js` change for A2.

## 2. Branch assignments

- Plan-d makes no branch code change before its resolution; its branch stays at `6364eb6`. Plan-d's D3 (held, active) will edit only `js/scenarios.js`, `index.html`, `js/app.js`, `js/main.js`, `check.mjs` and `docs/scenarios.md`, and never `js/world.js`.
- Plan-a/A2 makes the edits its detailed phase specifies: creates `js/softbody.js` and `js/rope.js`, edits `js/world.js` as section 1 states, and edits its branch-local `check.mjs` with the A2 assertions; it changes no scenarios code and no serialization seam.

## 3. `check.mjs` merge

- At the release merge, one script keeps every assertion additively: plan-d's D1 preset / `Stress` / exact-reset blocks, D2r serialization / slot / JSON / bad-input blocks, and D3 replay block (`replayPreset`, `live`, `looseReplay`, `record`, `replayed`), plus plan-a's A1/A2 blocks as `plan-a-A2+plan-b-B2.md` section 4 and `plan-a-A2+plan-e-coding-done.md` section 1 state.
- Plan-d's branch-local `check.mjs` keeps its `import "./js/cloth.js";`; the release merge drops the side-effect cloth import.
- The two branches share the starting base assertion local names (`first`, `second`, `a`, `b`, and the other starting checks). The release merge-resolution pass resolves those shared-base duplicates by renaming or block-scoping each plan's added blocks without dropping or weakening any assertion; plan-d's D1/D2/D3 blocks and plan-a's A1/A2 blocks keep their own distinct added locals and do not assume the other's opening counts beyond the merged 3 bodies, 120 particles and 190 constraints stated in the existing designs.

## 4. Resolution phases

- Plan-d's resolution phase is `D3r` (held phase D3), a no-code conformance phase confirming plan-d branch `6364eb6` and D3's contract match plan-d's side of this design and that the release merge-resolution pass owns the combined `check.mjs` and the `js/world.js` target. After D3r passes, held D3 returns to `planned` with its phase file cleared and is detailed fresh citing this design.
- Plan-a's resolution phase is `A2r3` (A2r and A2r2 are taken), a no-code conformance phase confirming plan-a's branch and A2 edits match plan-a's side of this design and that the release merge-resolution pass owns the combined `check.mjs` and the `js/world.js` target. After A2r3 passes, held A2 returns to `planned` with its phase file cleared and is detailed fresh citing this design and the earlier two.
- Neither branch merges, rebases or cherry-picks the other; the release merge-resolution pass resolves the combined files by this design.
