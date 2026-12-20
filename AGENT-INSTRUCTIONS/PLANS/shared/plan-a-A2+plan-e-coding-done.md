# Shared design: pair plan-a-A2+plan-e-coding-done

Settlement between plan-e (coding-done for `check.mjs`, no held phase, no resolution phase) and plan-a (held phase A2, resolution phase A2r2). This complements `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md`; section 4 there is extended here with plan-e's landed assertions. Each plan reaches this design with its own code on its own branch. Commits never move between plan branches, no branch is merged, rebased or cherry-picked onto another, and the release merge resolves textual conflicts by this design.

## 1. `check.mjs` merge target

At the release merge, the one `check.mjs` script keeps every plan's assertion blocks additively:

- Plan-e's already-landed E1/E2 blocks stay fixed: imports `readFileSync` from `node:fs`, `FIXED_DT` from `./js/world.js`, and `{ MAX_CATCHUP_TICKS, advanceClock, recordStepMs }` from `./js/clock.js`; the batching-independence equality after 120 ticks, the catch-up cap of `MAX_CATCHUP_TICKS` with the dropped remainder, the rolling step mean over 60 samples, and the accessible-name check over `index.html` for every `button`, `select` and `input`.
- Plan-a's A1/A2 blocks are kept: the existing opening/id/outline/grab/event checks, the pinned-particle assertion, the constraint rest tolerance over the merged opening's 190 constraints, the cloth override block zeroing wind, the opening structure, seeded placement, rope-end and wind-direction assertions.
- Plan-b's B2 and plan-d's D1/D2 blocks stay additive as their own designs require.

Combined import block after the merge: `readFileSync` from `node:fs`, `createRng` from `./js/rng.js`, `{ createWorld, stepWorld, SEED, FIXED_DT }` from `./js/world.js`, `distance` from `./js/vec2.js`, `{ MAX_CATCHUP_TICKS, advanceClock, recordStepMs }` from `./js/clock.js`, `makeRope` from `./js/rope.js`, the combined bodies import `{ bodyOutline, makeFallingCircle, makePolygonBody }` from `./js/bodies.js`, events exports, and the scenarios exports. The unused side-effect `import "./js/cloth.js";` is dropped.

Each plan's blocks stay self-contained with plan-distinct local names. Plan-a/A2 keeps its names and plan-distinct names from `plan-a-A2+plan-b-B2.md` section 4 (`softParticles`, `ropeParticles`, `other`, `ropeCheck`, `windX`/`windY` variants). Plan-e's locals (`single`, `batched`, `singleClock`, `batchedClock`, `runSingle`, `runBatched`, `singleSnap`, `batchedSnap`, `cappedClock`, `cappedTicks`, `cappedCount`, `stats`, and the loop-scoped `page`, `match`, `tag`, `rest`, `close`, `label`, `text`) do not collide with A2's names. The merged opening world has 3 bodies, 120 particles and 190 constraints; plan-a's opening-structure, seeded-placement and constraint-tolerance assertions address that merged opening, while plan-e's clock assertions use their own fresh worlds and plan-b's use fresh worlds or their own counts. The accessible-name check must pass on the merged `index.html`, including plan-d D2's controls.

## 2. Branch assignments

- Plan-e: its branch `check.mjs` is fixed as landed; its remaining rows (E4, E5, E3) do not touch `check.mjs`. E4's detail stays unaffected. Plan-e has no held phase and writes no resolution phase.
- Plan-a/A2: its branch-local `check.mjs` edits stay exactly as its detailed phase specifies with no `js/clock.js` imports or clock/accessibility assertions (plan-a has no `js/clock.js` on its branch). Plan-a's A2 edits are detailed but not yet landed while A2 is held at implementer start; the branch is at A1 head `6767717`.
- Release merge-resolution pass: owns combining the assertions and imports into the one script above, dropping the unused cloth side-effect import, and preserving the merged opening totals for plan-a's checks. Neither plan branch imports the other's missing modules.

## 3. Resolution phase

- Only plan-a has a resolution phase: `AGENT-INSTRUCTIONS/PLANS/plan-a/phases/A2r2-shared-check-conformance.md`, a no-code conformance phase confirming plan-a's branch and A2 check edits match its side of this design and that the release merge-resolution pass owns the combined `check.mjs`. `A2r` is already taken by the earlier plan-b pair.
- Because plan-e has no held phase id and needs no branch change, plan-e writes no resolution phase. A2's status is reset to `planned` with its Phase file cleared so plan-a runs A2r2 and then re-details A2 fresh citing both shared designs.
