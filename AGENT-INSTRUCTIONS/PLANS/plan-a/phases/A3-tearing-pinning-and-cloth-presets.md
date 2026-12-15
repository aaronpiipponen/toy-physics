## Phase A3 - Tearing, pinning and cloth presets

**Status:** active.
**Depends on:** A2 (done, `phases/done/A2-soft-bodies-and-ropes.md`).
**Scope:** add constraint tearing past a stretch limit in world settings, runtime `pinParticle` and `unpinParticle` helpers for every particle, the cloth drape and settle proof in `check.mjs`, and a `docs/cloth.md` page describing particles, cloth, soft bodies, ropes, pinning and tearing as built (requirements items 1, 2, 5, 8, 9 and 14). Tearing applies to every constraint in `world.constraints`. Pinning stays the `pinned` flag on the particle, set at runtime by the helpers and at maker time by the makers. This phase adds no UI element, tool, preset builder or page wiring. Interaction controls belong to the interaction plan.
**Gate level:** standard - bounded simulation behavior in the DOM-free core plus one documentation page. No durable state, config file, security seam or user interface change. Targeted headless checks, the fast gate and the browser load gate bound the risk.
**Simplicity statement:** tearing removes the stretched constraint and keeps both particles in the world. It adds no repair, no reconnection, no per-kind or per-constraint stretch limit, no pinned-pairing exception and no break event record. The pin helpers set one flag each, and `pinParticle` also zeroes the particle velocity by copying the position into `previous`. No validation of the particle argument, no particle search by id and no world lookup is added, because particles carry no id in this tree and every caller already holds the particle object.

**Current state (verified):**
- `js/world.js:16-30` - `createWorld(seed, width, height)` builds settings `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: 140, y: 0 } }` and calls `createOpeningState(world)`. There is no stretch-limit key and no pin helper call anywhere in the tree.
- `js/world.js:99-109` - `stepWorld(world)` runs two substeps per tick. Each substep integrates particles, steps falling bodies, calls `solveClothConstraints(world, world.settings.constraintIterations)`, then clamps particles and bodies to the walls.
- `js/cloth.js:85-109` - `solveClothConstraints(world, iterations)` loops every entry in `world.constraints` for `iterations` passes, skipping pairs with both ends pinned and pairs at zero current length. It never removes a constraint. Constraints hold particle object references in `a` and `b` plus a numeric `rest` length, whatever the maker.
- `js/cloth.js:5-82` - `makeClothPatch`, `makeSoftBody` and `makeRope` stamp `kind` on each particle and set maker-time `pinned` flags. No `pinParticle` or `unpinParticle` function exists.
- `js/render.js` draws every constraint in `world.constraints` and every particle in `world.particles`, and `js/app.js` counters read those two array lengths. Tearing needs no render or app change because removal from `world.constraints` is what both already read.
- `check.mjs:46-51` - the 600-tick drape sweep asserts every surviving constraint sits within 2 pixels of its rest length. That sweep is the requirement 14 settle proof and stays in force. A scratch copy of this phase design with `stretchLimit` 1.5 held all 237 opening constraints through 600 ticks, and the measured worst post-tick stretch ratio in the opening scene is 1.003, so a default of 1.5 breaks nothing at settle.
- `docs/` holds only `requirements.md`. No `docs/cloth.md` exists. `README.md` names `docs/requirements.md` only and states nothing this phase turns false.

**Read first (do not invent):**
- `docs/requirements.md` items 1, 2, 5, 8, 9 and 14.
- `js/cloth.js` - makers, `pinned` maker-time flags, and `solveClothConstraints(world, iterations)` at line 85.
- `js/world.js` - `createWorld` settings shape at line 23 and the `stepWorld` substep order at lines 99-109.
- `js/vec2.js:22` - `distance(a, b)`, already imported by `js/cloth.js` at line 2.
- `js/render.js` and `js/app.js` - kind-agnostic drawing and counters over `world.constraints` and `world.particles`.
- `check.mjs` - the 600-tick twin, pinned-stillness and 2 pixel settle sweeps, and the A2 wind, maker and kinds-override blocks.
- `phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md` and `phases/done/A2-soft-bodies-and-ropes.md` - the frozen settings, kind and opening-state contracts this phase must not disturb.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md`, `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`, and `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` - gates, invariants and the binding prose rules for `docs/cloth.md` and code comments.

**Build plan:**
1. `js/world.js`, `createWorld` - the settings object gains `stretchLimit: 1.5` beside `wind`. The value is a ratio. A constraint breaks when its current length passes `rest * settings.stretchLimit`. No other settings change.
2. `js/cloth.js`, `solveClothConstraints(world, iterations)` - at the top of the function, before the iteration loops, filter `world.constraints` in place of the current array assignment: `world.constraints = world.constraints.filter((constraint) => distance(constraint.a.position, constraint.b.position) <= constraint.rest * world.settings.stretchLimit);`. The filter reads `world.settings.stretchLimit` on every call, so a caller that sets the setting before stepping gets the stated limit with no other wiring. The existing iteration loops then run unchanged over the survivors. Because `stepWorld` calls this function once per substep, tearing is evaluated once per substep inside the fixed tick. Update the doc comment on `solveClothConstraints` to state that constraints stretched past `rest * settings.stretchLimit` leave `world.constraints` at the start of the pass, and that removed constraints never return. No new import: `distance` is already imported at `js/cloth.js:2`.
3. `js/cloth.js` - add two exported helpers after `makeRope` and before `solveClothConstraints`:
   - `pinParticle(particle)` - sets `particle.pinned = true`, then `particle.previous.x = particle.position.x` and `particle.previous.y = particle.position.y`. The particle stops at its current position with zero velocity. Returns nothing.
   - `unpinParticle(particle)` - sets `particle.pinned = false` and touches nothing else. Returns nothing.
   Give each helper a doc comment in the file style, one sentence each, describing current behavior only.
4. `check.mjs` - extend the import from `./js/cloth.js` to `{ makeRope, makeSoftBody, pinParticle, unpinParticle }`. Then, with zero new test functions:
   - After the 2 pixel settle sweep, assert the default limit broke nothing in the opening scene: `first.constraints.length` equals 237. The count is the A2 opening count, and a stretched-past-limit removal in 600 ticks makes it fail.
   - Tearing block, after the A2 maker block: build a fresh world with `createWorld(SEED, 960, 540)`, call `makeRope(world, { x: 100, y: 100 }, 4, 20, true, false)` and keep the returned array. Move the second particle with `rope[1].position.x += 100`, leaving its `previous` alone. Step one tick with `stepWorld`. Assert exactly one constraint whose ends both sit in the rope particle set survives, and that the survivor joins the third and fourth rope particles. The displaced particle stretches past `20 * 1.5` from both of its neighbors, so its two constraints break in the first substep pass. The third-to-fourth constraint at rest 20 survives. The vertex particles stay in `world.particles`.
   - Pinning block, after the tearing block: build a fresh world, call `makeRope(world, { x: 100, y: 100 }, 4, 20, false, false)`, take the third returned particle, and record its position. Call `pinParticle` on it and assert `pinned` is true. Step five ticks and assert its position equals the recorded position in both fields. Call `unpinParticle` on it and assert `pinned` is false. Step one tick and assert its y is greater than the recorded y, under the default gravity of 900.
   - Leave the twin determinism, pinned tick-zero, 2 pixel settle, soft and rope count, wind displacement, maker pinning and kinds-override blocks unchanged. The settle sweep is the requirement 14 drape proof for both cloth patches.
5. `docs/cloth.md` - create the page. Title (H1, sentence case): `Cloth, soft bodies and ropes`. First paragraph: one sentence of at most 30 words, no links and no formatting, stating what the page covers. Developer-page content in H2 sections named for the subjects, covering as built at the end of this phase:
   - Particles and constraints: verlet particles carry `position`, `previous`, a `kind` (`cloth`, `soft` or `rope`) and a `pinned` flag. Constraints hold two particle references and a `rest` length. `js/world.js` holds the fixed-tick step with substeps, and `solveClothConstraints` in `js/cloth.js` runs `settings.constraintIterations` passes per substep.
   - World settings for the particle core: `gravityY`, `damping`, the `settings.kinds` per-kind `gravityY` and `damping` overrides, `wind` as an `{ x, y }` acceleration applied to every particle, and `stretchLimit` as a ratio with default 1.5. State units and the fallback to world values in one short table or list per the style guide.
   - Cloth: `makeClothPatch(world, origin, columns, rows, spacing)` places the grid, pins the top row, and adds horizontal and vertical neighbor constraints. The opening state holds two patches.
   - Soft bodies: `makeSoftBody(world, center, radius, segments)` places particle 0 at the top with `pinned` set, then ring, chord and diameter constraints. The opening state holds one loop of 8 segments at radius 28.
   - Ropes: `makeRope(world, origin, segments, spacing, pinStart, pinEnd)` places a vertical chain with consecutive constraints at `rest: spacing` and independent end pins. The opening state holds one rope of 10 segments at spacing 24, start pinned and end free.
   - Pinning: maker-time flags from the three makers, plus `pinParticle(particle)` and `unpinParticle(particle)` from `js/cloth.js`. State that `pinParticle` copies the position into `previous` so the particle holds still with zero velocity, and that pinned particles skip integration and act as anchors in the constraint pass.
   - Tearing: a constraint leaves `world.constraints` when its current length passes `rest * settings.stretchLimit`, checked at the start of each constraint pass, once per substep. Removed constraints never return. Both particles stay in `world.particles`. The renderer and the counters read `world.constraints`, so a tear shows at once. State the default ratio 1.5.
   - Seeded placement and the headless check: the opening soft body and rope positions come from `world.rng.next()` in the order the A2 frozen contract records, and `check.mjs` drapes the patches for 600 ticks and asserts the settle tolerance.
   Follow `DOCUMENTATION-STYLE-GUIDE.md`: present tense, no dashes as punctuation, no semicolons, digits for values with units, one topic per paragraph, every link root-relative if a link appears. Link to `/docs/requirements.md` at most once and only where it helps. No diagram and no screenshot in this phase.
6. Docs beyond `docs/cloth.md`: no other page changes. `README.md` names `docs/requirements.md` only and states no claim this phase turns false, so it gains no edit. `docs/requirements.md` gains no edit because items 8, 9 and 14 state the behavior this phase builds.

**Callers / wiring to update:**
- `js/world.js:104` - `stepWorld` already calls `solveClothConstraints(world, world.settings.constraintIterations)` per substep. The tearing filter inside that call is the only wiring. No signature change.
- `js/cloth.js` makers - unchanged signatures and rest lengths. Tearing reads the same `rest` values the makers stamp.
- `check.mjs` - imports `pinParticle` and `unpinParticle` by name. No other caller of the helpers exists in this phase. No UI, tool or event wiring is added, because interaction controls belong to the interaction plan.
- `js/render.js`, `js/app.js`, `index.html`, `style.css` - no change. Both draw and count from `world.constraints` and `world.particles`, so tearing and pinning show through the existing paths.

**Config / schema / migrations:**
- `settings.stretchLimit` joins world settings as `1.5`, a unitless ratio against each constraint rest length, read by `solveClothConstraints` on every pass. Saved scenarios carry settings whole per the A2 contract, so the value persists with a scenario at no extra cost.
- Migrations: none. Retained records: none. A torn constraint keeps no record anywhere, because no consumer reads a break history.

**Touched files:**
<!-- touched-files:start -->
- `js/world.js` - changed: `settings.stretchLimit: 1.5` in `createWorld`.
- `js/cloth.js` - changed: tearing filter and doc comment in `solveClothConstraints`, plus exported `pinParticle` and `unpinParticle` helpers with doc comments.
- `check.mjs` - changed: helper imports, opening constraint count assertion, tearing block, pinning block. The 600-tick drape and settle sweep stays unchanged.
- `docs/cloth.md` - created: particles, cloth, soft bodies, ropes, settings, pinning, tearing and the headless check as built.
- Adds: configuration key `settings.stretchLimit`.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Tearing applies to every constraint in `world.constraints` with no kind exception, no pinned-pair exception and no per-constraint or per-kind limit.
- A broken constraint leaves `world.constraints` and never returns. No repair, reconnection, record or event for a break.
- `pinParticle` and `unpinParticle` touch only the `pinned` flag, plus the `previous` copy in `pinParticle`. No helper searches the world, addresses a particle by id, or reads `world.grab`. None of those exist in this tree.
- No `js/vec2.js` change. The shared step-core edit stays inside the phase scope for `js/world.js` and `js/cloth.js`.
- All randomness stays in `world.rng`. Tearing and the pin helpers consume no randomness. No `Math.random` in the core.
- No build step, backend, dependency, external asset, absolute path, new UI element, page element or stylesheet rule.
- Permanent comments and `docs/cloth.md` describe current behavior only. No comment or page names a plan or a phase. Prose follows `DOCUMENTATION-STYLE-GUIDE.md`.

**Tests:**
- Adapt `check.mjs` in place with the assertions in build step 4. Zero new test functions. The 600-tick settle sweep over all kinds is the requirement 14 drape proof and stays unchanged apart from the constraint count assertion beside it.
- Fast gate: `node check.mjs`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load, because the step changes. Serve the root with `python3 serve.py --port <port>` under the `toy-physics-serve` lock, open the page at desktop width, confirm the counters read 138 particles and 237 constraints with the tick advancing and zero console errors, and inspect a screenshot. Repeat at phone width for zero console errors and an advancing tick. Stop only the server process started in the session, by its own PID, while holding the lock.
- Documentation check for `docs/cloth.md`: reread the page against the built code and run `git diff --check`. This workspace has no documentation checker command in `AGENT-INSTRUCTIONS/LOCAL/gates.md`, so the reread is the check.
- Slow gate: none.

**Acceptance test:**
- Executor: agent. Run `node check.mjs` and confirm it prints `ok`. The tearing block proves a stretched constraint breaks under the default limit while a neighbor at rest survives, and the pinning block proves a runtime-pinned particle holds still and falls after unpinning. Serve the root under the `toy-physics-serve` lock and confirm at desktop width that both cloth patches, the soft-body loop and the rope hang as in A2, the counters read 138 particles and 237 constraints, the tick advances and the console carries no error. Repeat the load at phone width for zero console errors and an advancing tick.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `settings.stretchLimit` defaults to 1.5 in `createWorld`, and `solveClothConstraints` removes every constraint stretched past `rest * settings.stretchLimit` at the start of each pass, for every kind, with neither particle removed.
- [ ] `pinParticle` pins a particle at its current position with zero velocity, `unpinParticle` clears the flag, and both work on particles of every kind through the one `pinned` flag.
- [ ] `check.mjs` proves the 600-tick drape settle, the untouched opening constraint count under the default limit, tearing of a stretched constraint beside a surviving one, and runtime pin hold and release, with zero new test functions.
- [ ] `docs/cloth.md` describes particles, cloth, soft bodies, ropes, settings, pinning, tearing and seeding as built, to the documentation style guide.
- [ ] Named checks pass and the browser load shows the A2 opening scene unchanged at 138 particles and 237 constraints.
- [ ] Safety commit on branch `plan-a` and a verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/<id>-<title>.md` and flip the `full-plan.md` status row to `done`.

**Exit:** every constraint in the opening scene settles in fixed ticks, a constraint stretched past the stated limit tears and stays torn, and any particle pins and unpins at runtime, with `docs/cloth.md` recording the behavior.
