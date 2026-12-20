## Phase A2r - Shared step-core conformance

**Status:** done (frozen contract only).

**Outcome:** plan-a's branch files and its scoped A2 work are confirmed against plan-a's side of the shared design in `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md` sections 1, 2, 4, 5 and 6, with no branch file change, no test, no doc and no commit.

**Frozen contracts:**
- Plan-a branch baseline at confirmation: `js/world.js` keeps `stepFallingBodies` in `stepWorld`, settings with `kinds` and no wind keys, per-kind `gravityY` and `damping` overrides in `integrateParticles`, two opening cloth patches and three falling circles with no rng draw in `createOpeningState`, and circle clamping in `collideBodies`. `js/vec2.js` exports the shared helpers unchanged. `js/bodies.js` is the pre-B1 module with `makeFallingCircle`, `bodyOutline`, `wakeBody` and `stepFallingBodies`; `stepRigidBodies` is absent. `js/softbody.js`, `js/rope.js`, `js/spatial-hash.js` and `js/narrowphase.js` are absent. `check.mjs` carries A1's assertions and the unused side-effect `import "./js/cloth.js";`.
- Plan-a's A2 branch assignment is shared design section 5: add `js/softbody.js` (`makeSoftBodyLoop`) and `js/rope.js` (`makeRope`); edit `js/world.js` for `settings.windX` and `settings.windY`, wind in `integrateParticles`, the seeded opening soft-body loop and rope, imports and doc comments while keeping `stepFallingBodies`; edit `check.mjs` with A2 assertions using plan-distinct local names (`softParticles`, `ropeParticles`, `other`, `ropeCheck`, `windX`/`windY` variants), zero wind in the A1 override check and removal of the unused side-effect cloth import. `js/vec2.js` and plan-b's modules stay untouched.
- Release merge-resolution ownership: the pass resolves `js/world.js` to the section 1 target shape, including the `stepRigidBodies` call between `pullGrab` and `solveClothConstraints`, and resolves `check.mjs` to one script keeping both branches' assertion blocks with the combined imports in section 4. Plan-a implements neither on its branch.
- The shared design remains the authority for A2's fresh detail in `phases/A2-soft-bodies-and-ropes.md`.
