## Phase P2 - User-test remediation: visible wind motion of cloth, rope and soft-body loop

**Status:** active.
**Depends on:** UT (done, user-test report accepted, not retried) and the frozen contracts of A1, A2r, A2, A3 and P1.
**Scope:** fix the three non-interactive user-test problems in `AGENT-INSTRUCTIONS/PLANS/plan-a/user-stories/report.md` so the opening cloth patches, rope and soft-body loop visibly move in the wind: a deterministic wind strength cycle in `js/world.js` driven by two new world settings (`windGust`, `windPeriod`), across-loop internal constraints in `makeSoftBodyLoop` in `js/cloth.js` so the loop ring stays open, updated inline assertions and one bare wind-motion block in `check.mjs`, and an accurate `docs/cloth.md`. No tools, camera, scenarios, UI or unrelated features. No change to opening particle counts, cloth placement or seeded loop and rope placement. Zero new test functions.
**Gate level:** standard - bounded runtime behavior in the DOM-free particle core and one technical page, with the fast gate, the browser-load conditional gate and deterministic headless motion evidence; no security, durable-data or cross-plan API decision.
**Simplicity statement:** the wind cycle is one deterministic function of `world.tick`, `settings.wind`, `settings.windGust` and `settings.windPeriod`, with no turbulence framework, no random wind draw, no per-kind wind override and no legacy constant-wind fallback. The loop gets the minimum across-loop bracing that keeps the ring open, not a general rigid-body truss or extra cross-bracing. Unusual loop counts use the same `floor(count / 2)` pairing with no special-cased validation branch. No legacy or defensive code exists to delete in these functions.

**Current state (verified):**
- `js/world.js` - `createWorld(seed, width, height)` lines 43-50: `settings` is `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: -200, y: 0 }, stretchLimit: 8 }`; `integrateParticles(world, dt)` lines 79-95 applies constant `settings.wind.x * dt * dt` and `settings.wind.y * dt * dt` to every unpinned particle; `stepWorld` line 167 increments `world.tick` after the two substeps.
- `js/world.js` - with constant wind and `damping` 0.99 per substep at 240 Hz, the velocity decay is about 2.4 per second. Cloth patches, rope and loop reach a static pose by tick 480. Probe at tick 3000: maximum motion over the next 120 ticks is 0 px for cloth, rope and loop. This is the root cause of the static cloth patches and the rope lean that stands still.
- `js/cloth.js` - `makeSoftBodyLoop(world, center, radius, count, pinTop)` lines 95-116 adds only `count` constraints joining consecutive particles with rest equal to the initial chord. The opening loop has 10 particles, 10 constraints, every particle in degree 2 and no constraint opposing the ring's collapse. Probe: loop bounding width collapses from 45.6 px to 16.1 px and height grows from 48 px to 72.4 px by tick 3000. This is the root cause of the collapsed loop.
- `js/cloth.js` - `makeClothPatch`, `pinParticle`, `unpinParticle`, `solveClothConstraints` and `makeRope` signatures and behavior are unchanged by this phase. `solveClothConstraints(world, iterations)` tears constraints past `rest + settings.stretchLimit` and treats pinned endpoints as anchors.
- `check.mjs` - opening world holds 225 constraints (208 cloth, 10 loop, 7 rope); lines 42-79 expect 10 loop constraints and perimeter degree 2; lines 234, 236 and 294 expect 225 total constraints; the drape block lines 298-333 zeroes `settings.wind` and expects 208 cloth constraints; there is no wind-motion block.
- `docs/cloth.md` - settings table lines 13-20 states `settings.wind` as a constant acceleration; Soft-body loops lines 30-34 state only the consecutive-pair constraints; Ropes lines 36-40 state the pinned first end and free last end; Cloth drape check lines 58-60 state the requirement 14 check.
- Frozen shared contracts: `plan-b-coding-done+plan-a-coding-done.md` and `plan-a-coding-done+plan-b-B3.md` assign `integrateParticles` and plan-a's settings keys to plan-a and record the release merge of settings defaults and `check.mjs` counts; `P1r` records `check.mjs` as one top-level script with zero test functions and plan-a's top-level names.

**Read first (do not invent):**
- `docs/requirements.md` - items 6 (closed loop with internal constraints), 7 (rope with pinned or free ends), 10 (wind in direction and strength from world settings), 12 (seeded placement) and 14 (drape check).
- `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` - §2 hard invariants: no build step or dependency, all randomness from `js/rng.js` in fixed ticks, no fluid or cloth self-collision, never defer a phase.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` - fast phase gate commands and the browser-load conditional gate, including the `toy-physics-serve` lock and own-PID server rule.
- `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - `base_url` port 8912 and the `toy-physics-serve` lock.
- `js/world.js` - `createWorld`, `createOpeningState(world)` lines 60-71, `integrateParticles(world, dt)` lines 79-95, `stepWorld(world)` lines 157-168, `FIXED_DT = 1 / 120`, `SUBSTEPS = 2`.
- `js/cloth.js` - `makeSoftBodyLoop(world, center, radius, count, pinTop)` lines 95-116, `solveClothConstraints(world, iterations)` lines 51-87, `distance` helper imported from `./vec2.js`.
- `check.mjs` - line 1 header, imports lines 2-7, loop assertions lines 36-79, 600-tick block lines 105-153, constraint-count sites lines 231-237 and 281-296, drape block lines 298-333, final `console.log("ok")` line 334.
- `docs/cloth.md` - whole page, especially the settings table, Soft-body loops, Ropes and Cloth drape check.
- `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` - content rules, writing rules, numbers and units, and technical-page rules.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-a-coding-done.md` and `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-b-B3.md` - plan-a ownership of `integrateParticles` and settings keys and the release merge expectations for settings defaults and `check.mjs` counts.

**Build plan:**
1. `js/world.js`, `createWorld` settings literal - add `windGust: 1` and `windPeriod: 4` between `wind` and `stretchLimit`, giving `settings` exactly `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: -200, y: 0 }, windGust: 1, windPeriod: 4, stretchLimit: 8 }`. Update the `createWorld` doc comment so `settings.wind` is the wind acceleration in pixels per second squared at full strength, `settings.windGust` is the fraction from 0 to 1 of the wind strength that falls away at the low point of a cycle and `settings.windPeriod` is the cycle duration in seconds. Keep the existing `kinds`, `stretchLimit`, opening scene and id doc sentences.
2. `js/world.js`, `integrateParticles(world, dt)` - signature unchanged `integrateParticles(world, dt)` (not exported, no caller change). Replace the two constant wind step lines with:
   ```js
   const seconds = world.tick * FIXED_DT;
   const gust =
     1 -
     (world.settings.windGust * (1 - Math.cos((2 * Math.PI * seconds) / world.settings.windPeriod))) / 2;
   const windXStep = world.settings.wind.x * gust * dt * dt;
   const windYStep = world.settings.wind.y * gust * dt * dt;
   ```
   At tick zero `gust` is 1, at half of `windPeriod` it is `1 - windGust`, and at the full period it is 1 again. Both substeps in a tick use the current `world.tick` and therefore the same wind strength. Update the `integrateParticles` doc comment to state the wind strength cycle, that the wind direction stays along `settings.wind`, and that pinned particles still do not move. Change nothing else in `js/world.js`: keep the imports, `createOpeningState`, `pullGrab`, `collideParticles`, `collideBodies`, `stepWorld` substep order and `stepFallingBodies` call unchanged.
3. `js/cloth.js`, `makeSoftBodyLoop(world, center, radius, count, pinTop)` - signature unchanged. After the existing consecutive-pair constraint loop, add the across-loop constraints:
   ```js
   const half = Math.floor(count / 2);
   for (let index = 0; index < half; index += 1) {
     const a = particles[index];
     const b = particles[index + half];
     world.constraints.push({ a, b, rest: distance(a.position, b.position) });
   }
   ```
   For `count = 10` this adds five constraints joining particles 0 to 5, 1 to 6, 2 to 7, 3 to 8 and 4 to 9 at the initial 48 px diameter. Update the `makeSoftBodyLoop` doc comment to name the across-loop constraints joining each particle in the first half of the loop to the particle `Math.floor(count / 2)` positions later, with rest equal to the initial distance. Keep perimeter constraints first and internal constraints second. No caller changes: `js/world.js` line 67 keeps `makeSoftBodyLoop(world, loopCenter, 24, 10, true)`, and the opening loop holds 15 constraints.
4. `check.mjs`, loop structure assertions lines 42-79 - update without adding top-level declarations or functions:
   - `loopConstraints.length` becomes 15 with the error message `opening soft-body loop does not hold 15 constraints`; the rest-length mismatch message becomes `soft-body loop constraint rest length does not match its initial distance`.
   - Replace the degree check with the same `for (const particle of loop)` loop computing `index = loop.indexOf(particle)`, `before = loop[(index + loop.length - 1) % loop.length]`, `after = loop[(index + 1) % loop.length]` and requiring exactly two loop constraints joining `particle` to `before` or `after`, error `soft-body loop particle is not in exactly two perimeter constraints`. In the same loop compute `opposite = loop[(index + loop.length / 2) % loop.length]` and require exactly one loop constraint joining `particle` to `opposite`, error `soft-body loop particle is not joined to the particle across the loop`.
   - Keep the existing ring walk and its top-level `visitedLoop`, `currentLoop` and `previousLoop` names. Before `neighbours.find(...)`, filter to ring neighbours with a block-scoped `ringNeighbours` keeping particles whose `loop.indexOf` distance from `currentLoop` is `1` or `loop.length - 1`. All new locals are block-scoped inside the `for` bodies and add no top-level declarations.
5. `check.mjs`, constraint counts - change `225` to `230` at lines 234, 236 and 294 (the start count, the count after 600 ticks and the raised-stretch-limit count) and update the error messages to `230`. Keep the cloth constraint count `208` and every other assertion unchanged.
6. `check.mjs`, line 1 header - extend the single-sentence header to name wind motion, for example `// Headless deterministic check for the opening world state, ids, outlines, the grab pull, recorded events, cloth constraints, per-kind overrides, wind, soft-body loops, ropes, seeded placement, constraint tearing, runtime pinning, cloth drape and wind motion.`
7. `check.mjs`, add one bare `{ ... }` block before `console.log("ok")`, using existing imports only and adding zero top-level declarations, helpers, imports or test functions:
   - Create a fresh `motionWorld = createWorld(SEED, 960, 540)` and collect `motionCloth`, `motionRope` and `motionLoop` particles by kind. Use the bottom-left particle of each patch (`motionCloth.slice(0, 60)[50]` and `motionCloth.slice(60, 120)[50]`, block-scoped), the rope free last particle `motionRope[7]`, the loop bottom particle `motionLoop[5]` opposite the pinned top, and the tick-zero positions of `motionRope[0]` and `motionLoop[0]`.
   - Step `motionWorld` from tick 1 through tick 2400. At each tick from 600 through 2400 where `tick % 120 === 0` (16 samples): update the min and max x of each cloth bottom-left particle, the rope free last particle and the loop bottom particle; assert both pinned anchors (`motionRope[0]` and `motionLoop[0]`) keep their tick-zero x and y exactly; compute the loop bounding width and height over `motionLoop` and require both greater than `40` pixels; require `motionWorld.constraints.length === 230`; and for every constraint require `Math.abs(distance(constraint.a.position, constraint.b.position) - constraint.rest) <= 2`.
   - After the loop require the x range (maximum minus minimum) of each cloth patch bottom-left particle to be greater than `20` pixels, the rope free last particle x range greater than `10` pixels and the loop bottom particle x range greater than `8` pixels, with errors naming the cloth patch, rope or loop respectively. The block comment states that the sampled opening world shows visible wind motion with pinned anchors held and the loop ring open. Exact expected sampled ranges from the design are about 30.4 px for each cloth patch, 16.7 px for the rope free end, 11.3 px for the loop bottom and loop width 46.7 to 47.9 px, with maximum constraint stretch 0.08 px.
8. `docs/cloth.md` - update in place, technical-page style, no plan or history references, no module paths or internal symbol names, spell one to nine in prose and give units:
   - World settings table: change `settings.wind` to `The wind acceleration in pixels per second squared at full strength, applied along its direction to every unpinned particle.` Add rows for `settings.windGust` default `1` and `settings.windPeriod` default `4 seconds`, describing the fraction of wind strength that falls away at the low point (value 1 drops the wind to zero) and the duration of one wind strength cycle. Add a paragraph after the table stating the wind strength starts at full strength at tick zero, falls smoothly to `1 - settings.windGust` of full strength halfway through `settings.windPeriod`, and returns to full strength at the end of the period, with the direction fixed along `settings.wind`.
   - Cloth patches section: add one sentence that the wind keeps both opening patches within the stretch limit and both patches sway while the pinned top rows hold their positions.
   - Soft-body loops section: describe the internal constraints joining pairs of particles across the loop at the initial distance between them, which hold the ring open and keep it closed as it rocks in the wind; state the opening loop has 10 particles at radius 24 pixels, its top particle pinned and 15 constraints.
   - Ropes section: add that the pinned first particle holds its position while the free lower end swings as the wind strength cycles.
   - Add a `## Wind motion check` section after `## Cloth drape check`: state that the headless check steps a fresh opening world through tick 2400 and samples ticks 600, 720, and every 120 ticks to tick 2400; it requires a bottom-row particle of each cloth patch to move more than 20 pixels in x, the rope free lower end to move more than 10 pixels in x, the soft-body loop bottom to move more than 8 pixels in x, the pinned rope and loop tops to hold their positions, the loop to keep a width and height above 40 pixels, the world to hold 230 constraints and every constraint to stay within 2 pixels of its rest length at every sample.

**Callers / wiring to update:**
- `js/world.js:67` - `makeSoftBodyLoop(world, loopCenter, 24, 10, true)` stays unchanged in arguments and now adds 15 loop constraints; `createOpeningState` stays the only opening-scene builder.
- `js/world.js` callers of `createWorld` (`js/main.js:16`, `js/main.js:21`, `check.mjs` blocks) - no signature change; the new settings defaults travel in the world settings object.
- `js/cloth.js` exports - no signature, name or import change; `js/world.js` needs no new import.
- `check.mjs` - the loop structure block, three constraint-count sites, line-1 header and new bare motion block above; existing imports `createWorld`, `stepWorld`, `SEED` and `distance` cover every new assertion.
- `docs/cloth.md` - all edits above; no other documentation page changes.
- Release merge carry-over - the two new settings defaults belong in the merged `createBaseWorld` settings union, and the merged `check.mjs` counts take 230 total constraints and 15 loop constraints from this branch; record these facts in the compressed done contract so the release merge-resolution pass picks them up.

**Config / schema / migrations:**
- World settings keys added with defaults: `settings.windGust = 1` (dimensionless fraction from 0 to 1 of wind strength that falls away at the low point of the cycle) and `settings.windPeriod = 4` (seconds, positive, duration of one wind strength cycle). They are read from `world.settings` and saved whole with settings by the scenarios side. No scenario format version, schema or migration changes in this phase.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/world.js` - changed: add `windGust` and `windPeriod` settings defaults, cycle wind strength in `integrateParticles`, update the `createWorld` and `integrateParticles` doc comments
- `js/cloth.js` - changed: add across-loop internal constraints in `makeSoftBodyLoop` and update its doc comment
- `check.mjs` - changed: update loop structure and constraint-count assertions, update the line-1 header and add one bare inline wind motion block
- `docs/cloth.md` - changed: document the wind cycle settings, loop internal constraints, wind motion and the wind motion check
- Adds: settings keys `settings.windGust` and `settings.windPeriod`; nothing else
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Add zero test functions and keep `check.mjs` one top-level script; the motion block is bare-scoped and the loop edits stay block-scoped inside existing `for` bodies; add no new top-level declarations, imports, helpers or files.
- Keep `world.settings.wind` as the wind direction and full strength; the cycle only scales that vector down to `1 - settings.windGust` and never reverses it; apply wind to every unpinned particle of every kind; add no per-kind wind override and no second wind path.
- Do not draw from `world.rng` in the wind calculation. All randomness stays in the one seeded generator. Seeded loop and rope placement, fixed cloth placement, ids and opening particle counts stay unchanged; fixed ticks, `SUBSTEPS = 2` and the `stepWorld` substep call order stay unchanged; no fluid simulation and no cloth self-collision.
- Confine the `js/world.js` edit to plan-a-owned `settings` keys and `integrateParticles` plus their doc comments. Do not change `createOpeningState`, `pullGrab`, `collideParticles`, `collideBodies`, `stepWorld`, imports or `stepFallingBodies`; do not touch `js/vec2.js`, `js/bodies.js`, `js/events.js`, `js/render.js`, `js/main.js`, `js/app.js`, `index.html`, `style.css`, `serve.py`, `docs/requirements.md` or `README.md`.
- Pinned particles skip integration and wall clamps and hold their positions exactly; no new pin path and no change to tearing or constraint solving order beyond the added loop constraints.
- Keep opening counts consistent as 3 bodies, 138 particles, 230 constraints (208 cloth, 15 loop, 7 rope) everywhere they appear in `check.mjs`; do not change opening placement or the number of particles.
- The user test is closed and is not retried; do not add tools, camera, scenarios, UI or unrelated features, and do not edit other status rows of `full-plan.md`.
- `docs/cloth.md` stays a technical page: no plan, phase, user-test or history wording, no file paths or internal symbol names, no absent-feature wording, American English, no semicolons or dash punctuation in prose, numbers one to nine spelled in prose and units given for values; headers and comments follow `DOCUMENTATION-STYLE-GUIDE.md`.
- No test-size quotas or scenario packing; no speculative validation or fallback branches for unusual settings or loop counts.

**Tests:**
- New/changed/deleted: `check.mjs` - no test functions added or deleted (0 new, 0 deleted, within REPO-RULES §3a). Changed inline assertions: loop constraint count 15, perimeter degree 2, across-loop join count 1 and perimeter ring walk; constraint counts 225 to 230 at the three sites; line-1 header. New inline bare block: deterministic wind motion proof for both cloth patches (>20 px x range each), rope free end (>10 px x range) with pinned top fixed, soft-body loop (>8 px bottom x range, width and height >40 px, pinned top fixed), 230 intact constraints within 2 px of rest at 16 samples from tick 600 to 2400 every 120 ticks. No other test file.
- Fast gate: `node check.mjs` prints `ok`; `node --check check.mjs` and `node --check` on every `js/` file (`js/world.js`, `js/cloth.js`, `js/bodies.js`, `js/events.js`, `js/render.js`, `js/rng.js`, `js/vec2.js`, `js/app.js`, `js/main.js`); `python3 -m py_compile serve.py`; `git diff --check`.
- Conditional gates: browser-load gate required because `js/world.js` and `js/cloth.js` and visible canvas motion change. Take the `toy-physics-serve` lock, serve the root on port 8912 from the worktree with the server's own PID captured, open `http://127.0.0.1:8912/`, confirm counters move, confirm zero console errors, inspect screenshots at desktop width 1280x800 and phone width 390x844, and stop only the own PID, confirm the port no longer listens and release the lock. Also capture desktop screenshots a couple of seconds apart and confirm both cloth patches change pose, the rope free end moves while its top stays fixed, and the soft-body loop stays a closed ring that sways with its top fixed. Other conditional gates not applicable.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- 1. Run the fast gate commands from `AGENT-INSTRUCTIONS/LOCAL/gates.md`; `node check.mjs` prints `ok`.
- 2. Run the browser-load gate at `http://127.0.0.1:8912/` under the `toy-physics-serve` lock with the worktree server's own PID captured: tick, bodies, particles and constraints counters move and read 3 bodies, 138 particles and 230 constraints; zero console errors and page errors; desktop 1280x800 and phone 390x844 screenshots show both cloth patches, the rope, the soft-body loop and the circles. Take desktop screenshots about two seconds apart: both cloth patches change pose, the rope free lower end changes position while its top dot holds, and the soft-body loop stays a closed ring with its top dot fixed and moves in the wind. Stop the own PID, confirm port 8912 refuses connections and release the lock.
- 3. Confirm the user test is not retried and only `js/world.js`, `js/cloth.js`, `check.mjs` and `docs/cloth.md` changed.

**Completion checklist (gate):**
- [ ] Gate level `standard` requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `settings` carries `windGust: 1` and `windPeriod: 4`; `integrateParticles` cycles wind strength deterministically from `world.tick` and settings; `stepWorld` substep order and `createOpeningState` are unchanged.
- [ ] `makeSoftBodyLoop` adds 5 across-loop constraints for the opening loop, so the opening world holds 230 constraints (208 cloth, 15 loop, 7 rope) and the loop ring stays open.
- [ ] `check.mjs` prints `ok` with the updated loop structure assertions, 230 constraint counts and the bare wind-motion block proving deterministic motion of both cloth patches, the rope free end and the soft-body loop with pinned tops fixed and constraints intact.
- [ ] Named tests pass with zero new test functions and zero deleted test functions; receipt reports functions added 0, deleted 0.
- [ ] Fast phase gate and the browser-load conditional gate from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` §1 pass, including own-PID server cleanup and contract evidence; no slow gate applies.
- [ ] `docs/cloth.md` is updated in this change with the wind cycle settings, internal loop constraints, wind motion and wind motion check, matches the code, follows the style guide and refers to no plan or history.
- [ ] Safety commit on branch `plan-a`.
- [ ] Revision-bound verification receipt exists with browser-load evidence and acceptance evidence.
- [ ] On passing evidence: compress this file into `phases/done/P2-user-test-remediation-visible-wind-motion-of-cloth-rope-and-soft-body-loop.md` (frozen contract only, including the new settings defaults, 230/15 constraint counts and release merge carry-over) and flip the `full-plan.md` P2 row to `done`.
- [ ] `REVIEW AND ADVANCE` then reports the plan ready for release: `UT` is already `done`, `REL` is the next row and stays `ready` with no phase document, and the release archives the plan only after its user gates.

**Exit:** the opening cloth patches, rope free end and soft-body loop visibly sway in the wind with deterministic headless motion evidence in `check.mjs`, the rope top and loop top stay pinned, the loop stays a closed open ring, opening counts read 3 bodies, 138 particles and 230 constraints, `docs/cloth.md` is accurate, and the fast and browser-load gates pass with zero new test functions.
