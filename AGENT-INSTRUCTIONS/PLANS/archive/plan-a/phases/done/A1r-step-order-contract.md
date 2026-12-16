## Phase A1r - Step order contract (done)

**Frozen contract:**

- Each `stepWorld` substep runs, in order: 1. `integrateParticles(world, dt)`, 2. the one body step, 3. `solveClothConstraints(world, world.settings.constraintIterations)`, 4. `collideParticles(world)`, 5. `collideBodies(world)`. The tick increments by one after the substeps.
- Between steps 1 and 2 sits the grab call slot, and the slot holds no call. No `pullGrab` call exists in `js/world.js`.
- The constraint pass in step 3 runs `settings.constraintIterations` times in each substep, driven by world settings.
- No executable line changed in this phase. `integrateParticles`, `settings.kinds`, the constraint call, both wall clamps, `createWorld` and `createOpeningState` are unchanged.

**Carry-over into A2 (fix alongside A2 work, no extra tests):**

- `js/world.js:6,9,12` - the doc comments above the exported constants `FIXED_DT`, `SUBSTEPS` and `SEED` open with the imperative "Return", which the documentation style guide reserves for functions. Rewrite each as a noun phrase stating what the constant is, in the same change that edits `js/world.js` for wind.
