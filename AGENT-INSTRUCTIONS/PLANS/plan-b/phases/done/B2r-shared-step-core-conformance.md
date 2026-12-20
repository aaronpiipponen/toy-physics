## Phase B2r - Shared step-core conformance

**Frozen contract.** Later phases build on these decisions and guarantees.

**Shared design settlement.** `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md` governs the shared step-core work. On plan-b, `js/world.js` and `js/vec2.js` stay unchanged through B2. `js/world.js` keeps B1's `stepRigidBodies` call and circle-only `collideBodies`, its settings without `kinds`, `windX` or `windY`, and its opening of one cloth patch and three circles with no rng draw. `js/vec2.js` keeps its existing helpers and gains no cross-product helper. Plan-b adds none of plan-a's modules or plan-a's wind, per-kind or second cloth patch work.

**B2 branch work.** B2 edits `js/bodies.js`, adds `js/spatial-hash.js` with `candidatePairs` and `js/narrowphase.js` with `contactBetween`, and edits `check.mjs` with B2 assertions only. B2 leaves `js/world.js` and `js/vec2.js` untouched and implements no `js/world.js` call-site changes.

**check.mjs merge rule.** Plan-b/B2 assertions use distinct local names of their own, build fresh worlds or derive counts from the bodies they add, assert no opening particle or constraint totals from either branch, and build the `candidatePairs` seeded spread with `createRng(SEED)` independent of opening-state rng draws. Plan-b's branch-local opening holds 60 particles; this is branch-local acceptance only and the shared script does not assert it.

**Release merge-resolution ownership.** The release merge-resolution pass owns the `js/world.js` target shape in shared design section 1 (cloth, soft-body and rope imports, `kinds`, `windX` and `windY`, the seeded soft-body loop and rope opening, per-kind and wind `integrateParticles`, the `stepRigidBodies` call site and the substep order) and the `check.mjs` merge in shared design section 4 (both branches' assertion blocks, one bodies import `{ bodyOutline, makeFallingCircle, makePolygonBody }` plus the new module imports, dropping the unused side-effect `import "./js/cloth.js";`, and the merged opening of 3 bodies, 120 particles and 190 constraints).

**Invariants and boundaries.**
- B2r changes no branch file and creates no commit; the branch head stays the tested head.
- A conformance mismatch is reported to the orchestrator, never patched in B2r.
- No test, doc, config or migration changes; the test budget is unchanged.

**Known carry-over.** none.

**Exit state.** Plan-b's branch and B2 scope confirm plan-b's side of the shared design with no branch file change. B2 is detailed fresh citing the shared design, and the release merge-resolution pass owns the `js/world.js` target shape and the `check.mjs` assertion-block merge.
