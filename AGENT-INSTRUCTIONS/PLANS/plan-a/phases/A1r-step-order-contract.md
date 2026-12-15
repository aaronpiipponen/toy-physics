## Phase A1r - Step order contract

**Status:** active.
**Depends on:** A1 at `2f027de` (frozen contract in `phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md`) and the shared design in `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-b-coding-done.md`.
**Scope:** on branch `plan-a`, state the settled `stepWorld` order in the `stepWorld` doc comment in `js/world.js`, naming the one body-step slot in place without importing or calling any other plan's body step. Keep the settings-driven constraint pass and `settings.kinds` behaviour unchanged. No behaviour change. This phase is completable on branch `plan-a` alone, with no code from the rigid-body plan.
**Gate level:** minimal - a doc comment only edit with no runtime behaviour change.
**Simplicity statement:** this phase handles one comment. It adds no `pullGrab` call, no grab bracket code, no body step and no import. A bracketed slot between particle integration and the body step is a placeholder for a later grab owner in prose only, and this phase writes no code for it.

**Current state (verified):**
- `js/world.js:92` - the `stepWorld` doc comment reads "Advance the world by exactly one fixed tick. The constraint pass runs `settings.constraintIterations` times in each substep." It names no step order.
- `js/world.js:93` - `stepWorld(world)` runs `SUBSTEPS` (2) substeps of `FIXED_DT / SUBSTEPS`, then `tick += 1`. Each substep runs `integrateParticles(world, dt)` (line 96), `stepFallingBodies(world, dt)` (line 97), `solveClothConstraints(world, world.settings.constraintIterations)` (line 98), `collideParticles(world)` (line 99) and `collideBodies(world)` (line 100).
- `js/world.js:16` - `createWorld(seed, width, height)` settings carry `kinds: {}`, landed by A1. `js/world.js:43` - `integrateParticles(world, dt)` reads `settings.kinds?.[particle.kind]` with `??` fallback to `world.settings.gravityY` and `world.settings.damping`.
- `js/bodies.js:4` - on this branch `makeFallingCircle(world, position, radius)` takes 3 arguments and bodies carry `position` and `velocity`. No `pullGrab` call exists in `js/world.js`.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-b-coding-done.md` - the settled step order, ownership split and the placeholder-only grab bracket.
- `js/world.js` - `createWorld`, `integrateParticles` and `stepWorld` at the lines above.
- `docs/requirements.md` items 1 and 2 - fixed ticks with substeps, and a world setting for the constraint pass count.

**Build plan:**
1. `js/world.js`, the `stepWorld` doc comment at line 92 - replace the one line comment with a doc comment that states the settled order exactly, in this substance:
   - the opening sentence stays: advance the world by exactly one fixed tick,
   - the substep list, in order: 1. `integrateParticles(world, dt)`, 2. the one body step, 3. `solveClothConstraints(world, world.settings.constraintIterations)`, 4. `collideParticles(world)`, 5. `collideBodies(world)`,
   - the constraint pass runs `settings.constraintIterations` times in each substep (step 3),
   - a bracketed future grab call between steps 1 and 2 is a placeholder for a later grab owner, and no such call runs today.
   Name the body-step slot as "the one body step". Do not name, import or call the rigid-body plan's step function. Do not add a `pullGrab` call or any bracket code.
2. No other edit. `integrateParticles`, `settings.kinds`, the constraint call, both wall clamps, `createWorld` and `createOpeningState` stay byte-identical in behaviour and code.

**Callers / wiring to update:**
- None. The edit is comment text inside `js/world.js`. `js/main.js`, `js/app.js` and `js/render.js` keep calling `createWorld`, `stepWorld` and `drawWorld` with unchanged signatures.

**Config / schema / migrations:**
- None. No settings key is added, removed or renamed. Retained records: none.

**Touched files:**
<!-- touched-files:start -->
- `js/world.js` - changed: `stepWorld` doc comment states the settled five step order and the placeholder grab bracket, with no code change
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not change any executable line in `js/world.js` or any other file.
- Do not import, name as code or call a body step owned by another plan. The doc comment names the slot in words only.
- Do not add a `pullGrab` call. The bracketed slot is placeholder prose for a later grab owner, and no grab code exists on this branch today.
- Do not touch `js/bodies.js`, `js/cloth.js`, `js/vec2.js`, `integrateParticles` or `settings.kinds` on this plan.
- Permanent comments never name a plan or a phase.

**Tests:**
- New/changed/deleted: none. Zero new test functions. `check.mjs` is not edited because behaviour does not change and the existing deterministic replay, pinned particle, constraint settle and zero gravity override assertions already cover the unchanged step order.
- Fast gate: re-read the changed comment for accuracy, `node --check js/world.js`, `node check.mjs`, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: none. No page, module behaviour, stylesheet or server logic changes, so the browser-load gate does not run for this comment only edit.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Re-read the `stepWorld` doc comment and confirm it lists the five steps in the settled order, names the bracketed grab slot as a placeholder with no call today, and names no other plan's function. Confirm `node check.mjs` prints `ok` on the unchanged behaviour.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] The `stepWorld` doc comment states the settled order: particle integration, the one body step, the constraint pass driven by `settings.constraintIterations`, particle wall clamps, body wall clamps, then `tick += 1` after the substeps.
- [ ] No executable line changed, no `pullGrab` call added, and no other plan's body step imported or called.
- [ ] Named checks pass with zero new test functions.
- [ ] Safety commit on branch `plan-a` and a verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/A1r-step-order-contract.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** the `stepWorld` doc comment on branch `plan-a` records the settled step order and the placeholder grab bracket, and every behaviour of the step loop is unchanged.
