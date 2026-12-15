## Phase A4 - Sustained sway in the breeze

**Status:** active.
**Depends on:** UT report (`user-stories/report.md`, problems P1 to P5, all confirmed real and non-interactive); A2 and A3 frozen contracts in `phases/done/`.
**Scope:** Deterministic gusting wind and a hanging, deformable opening soft-body loop, so cloth lower rows, the rope free end and the soft loop visibly sway at settled ticks (thousands of ticks after load), the rope bends while swaying, and the loop reads as hanging from its pinned top particle. No change to makers' signatures, pinning, tearing, rendering or controls.
**Gate level:** standard - bounded runtime behavior change inside the particle step core of one plan, with headless deterministic proof plus the browser-load conditional gate. No contract, schema, security or data surface changes.
**Simplicity statement:** The gust is a pure function of simulation time (tick and substep) and the existing `settings.wind.x` base value. No new settings key, no random source, no wall-clock input, no per-particle machinery and no animation layer in the renderer. A zero wind setting still produces zero wind force at every tick, so the existing zero-wind checks keep their meaning. Nothing legacy is deleted beyond the two soft-body constraint loops named below, whose removal is the deformability fix.

**Current state (verified):**
- `js/world.js:23` - `createWorld` sets `settings: { gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: 140, y: 0 }, stretchLimit: 1.5 }`. Wind is a constant force.
- `js/world.js:47-62` - `integrateParticles(world, dt)` applies `wind.x * dt * dt` and gravity to every unpinned particle, with verlet velocity scaled by `damping` (0.99) once per substep. At 240 substeps per second a free oscillation loses most of its amplitude within a second, and the constant wind settles against gravity at one static lean angle (atan(140/900), about 9 degrees).
- `js/world.js:99-109` - `stepWorld(world)` runs 2 substeps per tick, calls `integrateParticles(world, dt)`, then `stepFallingBodies`, `solveClothConstraints(world, world.settings.constraintIterations)`, then the wall clamps, then increments `world.tick`.
- `js/world.js:36-39` - `createOpeningState` places the soft body at `softX = 780 + rng.next() * 120`, `softY = 280 + rng.next() * 80` (seeded tick-zero center (789, 336) at width 960), radius 28, 8 segments, then the rope at `740 + rng.next() * 140`, y 40 (seeded x 866). The loop's pinned top particle therefore sits in mid-air at y 308 with nothing at that height, which is the detached look in P4.
- `js/cloth.js:34-62` - `makeSoftBody(world, center, radius, segments)` pins particle 0 at the top of the circle, then adds 8 ring constraints, 8 chord constraints (two apart) and 4 diameter constraints (opposite pairs). The chord and diameter sets hold the circle rigid, which is the motionless perfect circle in P5.
- `js/cloth.js:65-82` - `makeRope(world, origin, segments, spacing, pinStart, pinEnd)` builds a vertical chain with consecutive constraints only. The opening rope has 10 particles at spacing 24 with the start pinned. The rope maker needs no change.
- `js/cloth.js:5-31` - `makeClothPatch(world, origin, columns, rows, spacing)` pins the top row and links grid neighbors. The cloth makers need no change.
- Measured on current code (`node check.mjs` inputs, world 960 by 540, seeded): after 3600 ticks, the x of the last cloth particle, the rope free end and soft particle 4 each vary by 0.00 px over the next 1200 ticks. Every settled position is static. This confirms P1 to P5 at the particle level.
- Steps 1 to 4 and 6 of the build plan below are present at `HEAD` (commit `1627efb`) and verified against the tree: damping 0.995, `gustFactor`, ring-only `makeSoftBody`, the raised radius-40 soft placement, and the `docs/cloth.md` updates. This re-detail changes only the settled-sway block in step 5 and the one `docs/cloth.md` threshold sentence in step 6. The remaining work is that block plus that sentence.
- The pin-to-bottom distance of the opening loop cannot range under wind, by construction: each side of the perimeter-only loop carries four ring constraints, so the distance from pinned particle 0 to particle 4 is capped at four rest lengths along either taut side. Measured at ticks 2400 to 4800 in the seeded 960 by 540 world, that distance stays at 122.46 px and ranges 0.35 px, because both sides hang taut. Probed on the same run, the side bow (perpendicular distance from soft particles 1, 2, 3, 5, 6 and 7 to the straight line from particle 0 to particle 4) reaches a maximum of 3.94 px over the window. That bow is the deformation measure the sway block asserts.
- `check.mjs:52-54` - asserts 237 opening constraints after 600 ticks. `check.mjs:81-88` - asserts the soft-body maker builds 20 constraints per loop. Both numbers change with step 3 below.
- `js/render.js:15-19` - the renderer draws every constraint in `world.constraints` and every particle, so a deformable loop and a bending rope show on screen with no renderer change (reference element for any visual judgment: the existing canvas drawing in `drawWorld`).

**Read first (do not invent):**
- `js/world.js` - `createWorld` settings defaults, `integrateParticles(world, dt)` at line 47, `stepWorld(world)` at line 99. The gust and the damping default change here.
- `js/cloth.js` - `makeSoftBody(world, center, radius, segments)` at line 34. Remove the chord loop (lines 51-55) and the diameter loop (lines 56-60) only. `makeClothPatch` and `makeRope` stay as they are.
- `js/rng.js` - `createRng(seed)`, `next()`. Placement stays seeded and consumes `next()` in the same order: soft x, soft top y, rope x.
- `check.mjs` - the settled-sway block added by this phase goes beside the existing wind block (lines 59-70) and the maker block (lines 76-88), in the same plain script style. No test framework exists in this file.
- `docs/cloth.md` - settings table (line 17 to 23), soft-body section (lines 33-37), seeded placement and headless check section (lines 57-61). Exact edits in step 5.
- `docs/requirements.md` items 6, 10 and 12 - a soft loop with internal constraints, a wind force from world settings, and seeded placement. This phase keeps all three true and changes no requirement text.

**Build plan:**
1. `js/world.js`, `createWorld` settings - change the `damping` default from 0.99 to 0.995. Reason: 0.99 per substep at 240 substeps per second damps a pendulum swing to rest in under a second, so even a gusting wind has to fight the integrator. 0.995 keeps the same character with visibly longer swing decay. Leave `gravityY`, `constraintIterations`, `wind` and `stretchLimit` defaults unchanged. Falling circles do not read `settings.damping` (`js/bodies.js`), so their behavior is unchanged.
2. `js/world.js`, `integrateParticles` and `stepWorld` - make the horizontal wind gust with simulation time. Exact change:
   - Add a module-private function `gustFactor(seconds)` returning `1 + 1.2 * Math.sin((2 * Math.PI * seconds) / 3.7) + 0.45 * Math.sin((2 * Math.PI * seconds) / 1.3 + 1.7)`. The factor ranges roughly from -0.65 to 2.65, so the breeze strengthens, weakens and briefly reverses, which is what keeps a settled pendulum moving instead of parked at one lean angle.
   - Change the signature `integrateParticles(world, dt)` to `integrateParticles(world, dt, substep)`. Inside, compute `const seconds = world.tick * FIXED_DT + substep * dt;` and `const windStepX = world.settings.wind.x * gustFactor(seconds) * dt * dt;`. Leave `windStepY = world.settings.wind.y * dt * dt` ungusted. Gravity, per-kind overrides and the verlet update stay byte-for-byte the same.
   - In `stepWorld`, change the call to `integrateParticles(world, dt, substep)`. This is the only caller of `integrateParticles`.
   - Keep the gust a function of `world.tick` and the substep index only. No `Date`, no `performance.now`, no range from `js/rng.js`: two worlds with the same seed stepped the same number of ticks still produce identical positions, and a saved tick reproduces the same wind.
   - Load-bearing edge: with `settings.wind.x` equal to 0 the gust term is 0 at every tick, so the zero-wind blocks in `check.mjs` (lines 59-70 and 125-137) keep their current meaning. At tick 0 the factor is about 1.45, positive, so the first-tick wind displacement check still moves every unpinned particle in +x.
3. `js/cloth.js`, `makeSoftBody(world, center, radius, segments)` - delete the chord loop and the diameter loop. Keep the ring loop (neighbors, including the closing pair) and keep rest lengths from `distance(a.position, b.position)`. Signature, particle placement, `kind: "soft"` and the pinned particle 0 are unchanged. A perimeter-only loop under gravity stretches into a hanging teardrop from its top pin and leans and deforms in gusts, instead of holding a rigid circle. Opening constraint total becomes 225 (two cloth patches at 104 each, rope 9, soft ring 8), down from 237.
4. `js/world.js`, `createOpeningState` - raise the soft body so its pinned top particle sits at the same height band as the other pinned rows, and enlarge it so deformation reads at rendered size:
   - Replace `const softY = 280 + world.rng.next() * 80;` with `const softTopY = 56 + world.rng.next() * 16;`.
   - Replace `makeSoftBody(world, { x: softX, y: softY }, 28, 8);` with `makeSoftBody(world, { x: softX, y: softTopY + 40 }, 40, 8);`.
   - Keep the `world.rng.next()` call order: soft x first (780 + next * 120, seeded 789), soft top y second (56 to 72, seeded about 67), rope x third (740 + next * 140 at y 40, seeded 866). The rope call and every other placement line stay unchanged. At width 960 the loop (center x about 789, radius 40) hangs clear of the rope line at x 866, and its pinned top particle at y 56 to 72 reads as the anchor point the same way the rope's pinned top dot at y 40 does.
5. `check.mjs` - adapt two existing assertions and add one settled-sway block:
   - Line 53-54: expected opening constraint count 237 becomes 225 (message text updated to match).
   - Lines 81-88: `softConstraintCount !== 20` becomes `!== 8`, and the error message becomes `soft body maker does not build a pinned top loop with 8 ring constraints`. The pinning assertions in the same block stay.
   - Add one block after the wind block (lines 59-70), in the file's existing block style, headed by a comment stating the scenario. It builds `createWorld(SEED, 960, 540)`, tracks four particles by kind index (cloth particle 59, the first patch bottom corner; rope particle 9, the free end; soft particle 0, the pin; soft particle 4, the bottom of the loop), steps 2400 ticks, then samples 2400 further ticks while recording: min and max x for the cloth corner, the rope end and soft particle 4; the maximum distance of any rope particle from the straight line between rope particle 0 and rope particle 9 (the bend); and the maximum distance of any side soft particle (indices 1, 2, 3, 5, 6 and 7) from the straight line between soft particle 0 and soft particle 4 (the loop bow), computed with the same cross-product form as the rope bend and guarded by a positive chord length. It throws unless all of these hold: cloth corner x range at least 30 px, rope end x range at least 50 px, soft bottom x range at least 15 px, rope bend at least 6 px at some sampled tick, loop bow at least 2 px at some sampled tick. The bow replaces the earlier pin-to-bottom distance range, which cannot range in a taut perimeter-only loop (both sides hang at four rest lengths, pin to bottom 122.46 px, range 0.35 px measured; see Current state). The five thresholds sit well under the values this design produces, measured at ticks 2400 to 4800 on the seeded world at `HEAD`: cloth corner x range 83.51 px, rope end x range 130.19 px, soft bottom x range 74.48 px, rope bend 9.33 px, loop bow 3.94 px. If a threshold fails, report the measured values and stop; do not retune the gust, raise `stretchLimit`, or widen a threshold to pass.
   - Do not touch the tearing block, the runtime pinning block, or the zero-gravity cloth override block. Under the gust design no constraint stretches past rest times 1.5 in normal running (probed max stretch ratio about 1.00), so no constraint tears in the opening scene and the count of 225 holds after 600 ticks.
6. `docs/cloth.md` - update in the same change:
   - Settings table: `damping` default 0.99 becomes 0.995. The `wind` row meaning gains one clause: the x component is scaled each substep by a deterministic gust factor computed from simulation time, so the effective breeze strengthens, weakens and briefly reverses over periods of 3.7 seconds and 1.3 seconds, and a wind x of 0 stays 0.
   - Soft bodies section: delete the sentence fragment about chord and diameter constraints so the paragraph states ring constraints join neighboring particles. Change "radius of 28 pixels" to "radius of 40 pixels". Add one sentence: the opening loop's pinned top particle sits between 56 and 72 pixels from the top of the world, seeded, and the loop hangs below that point.
   - Seeded placement section: center y formula `280 + next * 80` becomes the top-point formula `56 + next * 16` with the center 40 pixels below it, keeping the call order soft x, soft top, rope x.
   - Headless check paragraph: constraint count 237 becomes 225, the settle tolerance and maker assertions stay, and add one sentence naming the settled-sway ranges checked at ticks 2400 to 4800 (cloth corner, rope end, soft bottom, rope bend, loop bow) with the threshold values from step 5. At `HEAD` the paragraph already carries this sentence with "a loop stretch range of at least 6 pixels" as its last clause; only that clause changes, to "a loop bow of at least 2 pixels". No other line of the page changes in this re-detail.
   - No other docs page changes. `docs/requirements.md` items 6, 10 and 12 stay true as written. `README.md` names no wind, damping or constraint value.

**Callers / wiring to update:**
- `js/world.js:102`, `integrateParticles(world, dt)` inside `stepWorld` - becomes `integrateParticles(world, dt, substep)` per step 2. Only caller.
- `js/world.js:38`, `makeSoftBody(world, { x: softX, y: softY }, 28, 8)` inside `createOpeningState` - becomes the raised, radius-40 placement per step 4. Signature unchanged, so no other caller moves. The other caller, `check.mjs:76`, passes its own center and radius and needs no change beyond the constraint-count assertion.
- `js/cloth.js`, `makeSoftBody` internal loops - deletion only, no signature or export change, so `js/world.js` imports stay as they are.
- `js/render.js`, `js/app.js`, `js/main.js`, `index.html` - no change. The renderer already draws the surviving constraints, and the counters already count particles and constraints.

**Config / schema / migrations:**
- None. No new settings key: the gust periods and amplitudes are fixed constants behind the existing `settings.wind` base value, part of the same settings shape the scenarios side saves whole. No migration, no format version change.
- Retained records and their named consumer/owner: none introduced.

**Touched files:**
<!-- touched-files:start -->
- `js/world.js` - changed: damping default 0.995, gust-scaled wind in `integrateParticles`, soft-body placement raised to a seeded top anchor at radius 40
- `js/cloth.js` - changed: `makeSoftBody` keeps ring constraints only (chord and diameter loops deleted)
- `check.mjs` - changed: constraint count 225, soft ring count 8, one settled-sway block with range, rope bend and loop bow thresholds
- `docs/cloth.md` - changed: damping default, gust description, ring-only soft body at radius 40, seeded top placement, sway check thresholds (loop bow clause in this re-detail)
- `AGENT-INSTRUCTIONS/PLANS/plan-a/full-plan.md` - changed at completion only: A4 row flips to done
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT use wall-clock time, `Math.random`, or extra `world.rng.next()` calls for the gust. Wind at a tick is a pure function of tick, substep and `settings.wind`, so replay and the two-world equality check in `check.mjs` still hold.
- MUST NOT add a settings key, a config file, or a setup step for gust strength. The base strength stays `settings.wind.x`.
- MUST NOT touch `js/world.js` step order beyond step 2: integration, falling bodies, constraint pass, wall clamps, tick increment, in that order. `js/vec2.js` does not change.
- MUST NOT reintroduce chord or diameter constraints, a shape-locking pass, or any second constraint set for the soft loop. The loop deforming under gravity and gusts is the requirement (P5), not a defect.
- MUST NOT weaken, delete or skip the tearing, pinning or zero-wind blocks in `check.mjs` to make the sway block pass. A failed sway threshold is reported with measured ranges, not tuned away.
- MUST NOT assert a range for the pin-to-bottom distance in the sway block, and MUST NOT widen the loop bow threshold past 2 px. The bow threshold in step 5 is settled by the probed measurement there.
- MUST NOT change the renderer to fake motion (no trail smearing, no drawn curve). The movement must be in particle positions, which the headless block measures directly.
- MUST NOT change cloth or rope makers, pinning behavior, or `stretchLimit` defaults. Scope is the wind, the damping default, the soft loop constraints and its opening placement.

**Tests:**
- New/changed/deleted: `check.mjs` - adapted: opening constraint count 237 to 225; soft maker constraint count 20 to 8. New (1 block, in the file's existing plain-script style, counting as the phase's one new test): settled-sway block asserting cloth corner x range at least 30 px, rope end x range at least 50 px, soft bottom x range at least 15 px, rope bend at least 6 px, and loop bow at least 2 px, sampled over ticks 2400 to 4800. Deleted: none. Total new test functions added: 1 block of the 3 allowed; the rest of the file is adapted, not extended (REPO-RULES §3a).
- Fast gate: `node check.mjs` prints `ok`; `node --check` once per `js/` file (main, app, render, world, cloth, bodies, events, vec2, rng); `python3 -m py_compile serve.py`; `git diff --check`.
- Conditional gates: browser load (a `js/` module changed) - serve the root on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` under the `toy-physics-serve` lock, confirm counters move, zero console errors, and take the acceptance screenshots at desktop width and phone width.
- Slow gate (>2 minutes): none. The sway block steps 4800 ticks of a 138-particle world, which runs in seconds; the implementer owns it once per revision.

**Acceptance test:**
- **Executor:** agent.
- Serve the root with `python3 serve.py --port <port from AGENT-INSTRUCTIONS/LOCAL/user-test.json>` while holding the `toy-physics-serve` lock. Open the page at desktop width, let it run past tick 2400 (about 20 seconds), then take screenshots several seconds apart. Expected on screen: the lower rows of both cloth patches visibly shift sideways between frames; the rope's free end travels sideways and the chain bends into a curve at some captures while its top dot stays fixed; the soft loop hangs below its top point near the top of the canvas, leaning and changing shape between frames rather than holding a perfect circle. Repeat one screenshot pair at phone width. Stop only the server process started in this session, by its own PID, before releasing the lock.

**Completion checklist (gate):**
- [ ] Gate level standard requirements from `PLAN-PHASE-DETAILING.md` section 3a are satisfied.
- [ ] `node check.mjs` prints `ok`, including the settled-sway block thresholds, with no constraint torn or missing in the opening scene at tick 600 (count 225).
- [ ] Fast phase gate passes: `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- [ ] Browser-load conditional gate passes: counters move, zero console errors, acceptance screenshots at desktop and phone width show settled-tick movement of cloth lower rows, rope end and loop.
- [ ] `docs/cloth.md` updated in this change; no docs page is stale or wrong; `docs/requirements.md` still matches behavior.
- [ ] Test budget respected: 1 new block, 2 adapted assertions, 0 deleted; receipt reports functions added and deleted.
- [ ] Safety commit on branch `plan-a` with the tested head named in the verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/A4-sustained-sway-in-the-breeze.md` (frozen contract only) and flip the `full-plan.md` A4 row to `done`. The UT row returns to `ready` through the orchestrator and the release flow, not in this phase.

**Exit:** In the opening scene at settled ticks (2400 and beyond), both cloth patches sway in their lower rows, the rope swings and bends from its pinned top, and the soft loop hangs from its pinned top particle, leaning and deforming in the breeze, all deterministic per tick and proven headlessly by `check.mjs` and on screen by the acceptance screenshots.
