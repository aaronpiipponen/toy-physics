## Phase A4 - User-test scene remediation

**Status:** active.
**Depends on:** A1, A2 and A3 (`phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md`, `phases/done/A2-soft-bodies-and-ropes.md`, `phases/done/A3-tearing-pinning-and-cloth-presets.md`).
**Scope:** the opening scene's soft-body loop, wind motion of the loop, rope and cloth patches, and the floor height under the falling circles. It touches `js/cloth.js`, `js/world.js`, `js/bodies.js`, `js/render.js`, `check.mjs`, `docs/cloth.md` and `docs/requirements.md`.
**Gate level:** standard - bounded product behavior in existing modules, no security, durable-data or API-shape change.
**Simplicity statement:** The phase adds no validation or special path for a non-positive `windPeriod` or for soft-body loops with fewer than three particles. It adds no render-only ring workaround and no per-body clipping offset. No defensive code is deleted.

**Current state (verified):**
- `js/cloth.js` - `makeSoftBodyLoop(world, center, count, radius)` appends `count` `softBody` particles around `center` and adds `count` closed-loop constraints joining each particle to the next; the loop has only those neighbour constraints, so with its top particle pinned it folds under gravity and wind into a narrow strand about 21 px wide and 64 px tall.
- `js/world.js` - `createWorld(seed, width, height)` builds `settings: { gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, windX: 300, windY: 0, stretchLimit: 1.5 }`; `integrateParticles(world, dt)` adds the constant `windX * dt * dt` and `windY * dt * dt` to every unpinned particle, and damping 0.99 per substep makes the loop, rope and cloth patches reach a fixed pose within a few hundred ticks and then hold it.
- `js/world.js` - `collideParticles`, `collideBodies` and `stepWorld` clamp the floor at `world.height`, and `js/bodies.js` `stepFallingBodies(world, dt)` bounces circles at `world.height`, the same height as the bottom canvas edge. `js/render.js` `drawWorld(ctx, world, width, height)` draws the floor line at `height - 1`. The three opening circles therefore rest against the bottom edge of the canvas.
- `js/world.js` - `FIXED_DT` is `1 / 120`, `SUBSTEPS` is `2`, and `stepWorld` increments `world.tick` after both substeps; `world.tick` is the deterministic tick time available to integration.
- `check.mjs` - one inline assertion script with no test functions. It asserts 95 opening particles, 146 opening constraints (128 cloth, 10 soft-body, 8 rope), 3 bodies, 10 soft-body constraints with each soft-body particle touching 2 constraints, and 600-tick constraint lengths within 2 px of rest.
- `docs/cloth.md` - describes particles, movement and walls, cloth patches, soft-body loops, ropes, distance constraints, pinning, tearing and the world settings table. `docs/requirements.md` item 10 states that wind direction and strength come from world settings.

**Read first (do not invent):**
- `js/world.js` - `createWorld(seed, width, height)`, `createOpeningState(world)`, `integrateParticles(world, dt)`, `collideParticles(world)`, `collideBodies(world)`, `stepWorld(world)`, constants `FIXED_DT`, `SUBSTEPS`, `SEED`, `GRAB_EASE`, `GRAB_PULL_RATE`; exact place for settings, wind integration and floor clamps.
- `js/cloth.js` - `makeSoftBodyLoop(world, center, count, radius)` and constraint shape `{ a, b, rest }`; `solveClothConstraints` and `breakStretchedConstraints` consume every constraint in `world.constraints`.
- `js/bodies.js` - `makeFallingCircle`, `bodyOutline`, `wakeBody`, `MATERIALS`, and `stepFallingBodies(world, dt)` floor bounce.
- `js/render.js` - `drawWorld(ctx, world, width, height)` floor line and drawing order.
- `js/main.js` - initial `sizeCanvas` and resize handler update `world.width` and `world.height`; it calls `drawWorld(ctx, world, canvas.width, canvas.height)`. It is not edited.
- `check.mjs` - current opening count, soft-body constraint, determinism and tolerance assertions to adapt.
- `docs/cloth.md`, `docs/requirements.md` - exact prose and settings table rows to update.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md`, `A2-soft-bodies-and-ropes.md`, `A3-tearing-pinning-and-cloth-presets.md` - frozen contracts this phase extends only where stated.

**Build plan:**
1. `js/cloth.js`, `makeSoftBodyLoop` - keep the existing closed-loop next-neighbour constraints unchanged and add cross-loop internal constraints as plain `{ a, b, rest }` entries after them. For `const half = Math.floor(count / 2)` and `const crossCount = count % 2 === 0 ? half : count`, loop `index` from `0` to `crossCount - 1` and push a constraint between `particles[index]` and `particles[(index + half) % count]` with rest length `distance(a.position, b.position)`. For the opening count of 10 this adds five constraints between particles 0 and 5, 1 and 6, 2 and 7, 3 and 8, 4 and 9 (rest 44 px each), giving 15 soft-body constraints and 151 opening constraints. Update the doc comment to say closed-loop constraints and cross-loop internal constraints. Do not pin or move any particle and do not change the returned particle order.
2. `js/world.js`, `FLOOR_INSET` - export a constant `FLOOR_INSET = 48` with doc comment "Return the gap in pixels between the world floor and the bottom of the canvas." after `GRAB_PULL_RATE`.
3. `js/world.js`, `createWorld` settings - add `windGust: 0.6` and `windPeriod: 4` to the `settings` literal, immediately after `windY: 0`, so the literal is `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, windX: 300, windY: 0, windGust: 0.6, windPeriod: 4, stretchLimit: 1.5 }`.
4. `js/world.js`, `integrateParticles(world, dt)` - compute the gust factor once before the particle loop as `const gust = 1 + world.settings.windGust * Math.sin((world.tick * FIXED_DT * Math.PI * 2) / world.settings.windPeriod);` and use `world.settings.windX * gust * dt * dt` and `world.settings.windY * gust * dt * dt` as the wind position steps. Both substeps of one tick share the factor because `world.tick` changes after the substep loop. Update the doc comment to state the formula for wind and the gust factor.
5. `js/world.js`, floor clamps and step call - in `collideParticles` and `collideBodies`, replace the `world.height` floor limit with `world.height - FLOOR_INSET` for the test and clamp. In `stepWorld`, change the call from `stepFallingBodies(world, dt)` to `stepFallingBodies(world, dt, world.height - FLOOR_INSET)`. Update the `collideBodies` doc comment to name the floor.
6. `js/bodies.js`, `stepFallingBodies` - change signature from `stepFallingBodies(world, dt)` to `stepFallingBodies(world, dt, floorY)`, where `floorY` is the floor height in pixels. Replace both `world.height` uses in the floor bounce with `floorY`: bounce when `body.position.y + body.radius > floorY` and set `body.position.y = floorY - body.radius`. Update the doc comment to name `floorY`.
7. `js/render.js`, `drawWorld` - import `FLOOR_INSET` from `./world.js` and draw the floor line at `height - FLOOR_INSET` instead of `height - 1`.
8. `check.mjs` - adapt existing assertions and add inline assertions in the existing script (no new test function):
   - Opening counts: change 146 to 151 in the opening constraint assertion and the `stretchLimit` 0 removal assertion; change the per-kind expectation in the `allTorn` loop from `["softBody", 10]` to `["softBody", 15]`.
   - Soft-body structure: change the soft constraint count from 10 to 15, and each soft-body particle's touched constraint count from 2 to 3. Assert exactly 5 of the soft-body constraints have rest length greater than 30 px (the cross-loop constraints, rest 44 px).
   - Ring shape: after the 600-tick constraint tolerance loop for `first`, compute the bounding spans of the `softBody` particles and require both x span and y span to be at least 30 px. Repeat the check after the motion step below.
   - Floor clearance: after the 600-tick checks, for each body in `first.bodies` require `body.position.y + body.radius < first.height - 1`, so every falling circle rests clear of the bottom canvas edge.
   - Motion: from `first.particles`, take the particles with `kind === "softBody"` and record the x of index 5, take the particles with `kind === "rope"` and record the x of the last particle, and take the particles with `kind === "cloth"` and record the mean x of indices 50 through 59 (the bottom row of the larger patch). Step `first` 240 more ticks (from tick 600 to tick 840, the opposite gust phase). Require each of the three x values to differ by more than 5 px for the loop bottom, more than 10 px for the rope free end and more than 10 px for the cloth bottom row mean. Require `first.constraints.length` still to be 151 and every constraint length still within 2 px of rest. The observed changes are about 16 px, 41 px and 48 px.
9. `docs/cloth.md` - update the Movement and walls, Soft-body loops and World settings sections.
   - Movement and walls: state that wind adds `windX * gust * dt * dt` to the x delta and `windY * gust * dt * dt` to the y delta, with gust `1 + windGust * sin(2π * tick / (120 * windPeriod))` shared by both substeps of a tick. State that the floor sits 48 pixels above the bottom of the world and the renderer draws its line there.
   - Soft-body loops: state that the loop adds closed-loop neighbour constraints and internal constraints joining particles halfway around the loop, one per opposite pair for an even count and one per particle for an odd count; the opening loop has 10 particles and 15 constraints and pins its top particle.
   - World settings table: describe `windX` and `windY` as base accelerations scaled by the gust factor, and add rows for `windGust` default `0.6` (amount by which the sinusoidal gust factor varies wind strength around 1) and `windPeriod` default `4` seconds (period of the wind gust).
10. `docs/requirements.md` - update item 10 to state that the periodic gust's strength fraction and period are also world settings. Do not touch other lines or the deferred semicolon prose in `docs-pass.md`.

**Callers / wiring to update:**
- `js/world.js` `stepWorld` - update the `stepFallingBodies` call to pass `world.height - FLOOR_INSET`.
- `js/world.js` `collideParticles` and `collideBodies` - use the same `world.height - FLOOR_INSET` floor limit.
- `js/render.js` `drawWorld` - import `FLOOR_INSET` from `./world.js` and draw the floor line at `height - FLOOR_INSET`.
- `js/bodies.js` `stepFallingBodies` - sole caller is `js/world.js` `stepWorld`; no other caller exists in the repository.
- `check.mjs` - adapt the counts and soft-body structure assertions listed above.
- `js/main.js` - no change. Its resize handler updates `world.height`, so the floor derived from `world.height - FLOOR_INSET` follows resizes.

**Config / schema / migrations:**
- New world setting keys in `world.settings`: `windGust` default `0.6` (unitless sinusoidal gust fraction) and `windPeriod` default `4` (seconds). They save with the scenario because settings save whole. `FLOOR_INSET = 48` is an exported constant, not a setting.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/cloth.js` - changed: add cross-loop internal constraints and doc comment to `makeSoftBodyLoop`.
- `js/world.js` - changed: add `FLOOR_INSET`, wind gust settings and integration, and floor clamps and step call.
- `js/bodies.js` - changed: pass `floorY` into `stepFallingBodies` and use it for the floor bounce.
- `js/render.js` - changed: draw the floor line at `FLOOR_INSET` above the canvas bottom.
- `check.mjs` - changed: adapt opening counts and soft-loop assertions and add ring, floor clearance and motion assertions.
- `docs/cloth.md` - changed: document loop internal constraints, gust wind, floor height and the two settings rows.
- `docs/requirements.md` - changed: item 10 names the gust settings.
- Adds: world settings keys `windGust` and `windPeriod`; exported constant `FLOOR_INSET`.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- No second constraint list, solver or constraint shape. The internal loop constraints stay plain `{ a, b, rest }` entries in `world.constraints`, so `breakStretchedConstraints` and `solveClothConstraints` apply to them unchanged. Default `stretchLimit` 1.5 stays and no opening constraint breaks.
- `js/world.js` changes stay within this phase's named edits: gust settings and integration in `integrateParticles`, `FLOOR_INSET` floor clamps in `collideParticles` and `collideBodies`, and the `stepFallingBodies` call in `stepWorld`. `js/vec2.js` stays unchanged.
- No render-only ring workaround and no per-body or per-radius clipping offset. The floor inset applies to every particle and body through the shared floor height.
- No new wind path: keep wind as the existing per-particle acceleration in `integrateParticles`, keep no per-kind wind override and keep wind off bodies. At `tick` 0 the gust factor is 1.
- Do not change `js/vec2.js`, `js/events.js`, `js/app.js`, `js/main.js`, the opening placement or RNG call order. Do not add a second pin path, and keep the grab out of `world.constraints`.
- No fake fallback: a non-positive `windPeriod` or a soft-body loop with fewer than three particles gets no special branch. No hardcoded body radius or fixed body resting position.
- No history, plan ids or report prose in permanent docs or comments. Follow the documentation style guide for the new comments and prose. Keep docs updated in the same change as the code.
- Keep the test budget: no new test files or test functions. Adapt `check.mjs` inline assertions only. No line or count gates.

**Tests:**
- New/changed/deleted: `check.mjs` - the single inline script has no test functions, so 0 new and 0 deleted test functions. Adapted inline assertions: opening constraints 146 to 151, soft-body constraints 10 to 15 and degree 2 to 3, soft-body cross-constraint rest count 5. Added inline assertions: soft-body ring x and y spans at least 30 px at ticks 600 and 840, every falling circle's bottom is less than `height - 1` (clear of the bottom edge), loop bottom x, rope free-end x and larger cloth bottom-row mean x change between tick 600 and tick 840 by more than 5 px, 10 px and 10 px respectively, and all 151 constraints stay within 2 px of rest at tick 840.
- Fast gate: `node check.mjs`, `node --check` on every `js/` file (`js/app.js`, `js/bodies.js`, `js/cloth.js`, `js/events.js`, `js/main.js`, `js/render.js`, `js/rng.js`, `js/vec2.js`, `js/world.js`) and on `check.mjs`, `python3 -m py_compile serve.py`, `git diff --check`, changed-file reread for `docs/cloth.md` and `docs/requirements.md`.
- Conditional gates: Browser load required because the page's `js/` modules and rendering changed. Serve the root at the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` under the `toy-physics-serve` lock, open the page, confirm the counters move, confirm zero console errors, and inspect screenshots at desktop width (1280 by 800) and phone width (390 by 844) per `AGENT-INSTRUCTIONS/LOCAL/gates.md`. Stop only the server PID this session started while holding the lock. Agent generation gate: none, no instruction or generator change.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent - run the browser load gate against the local static server.
- 1. With the `toy-physics-serve` lock held and the root served at `http://127.0.0.1:8911/` (the `base_url` in `AGENT-INSTRUCTIONS/LOCAL/user-test.json`), open the page at 1280 by 800.
- 2. Confirm zero console errors and readout counters showing tick advancing, bodies 3, particles 95 and constraints 151.
- 3. Capture a screenshot, wait at least 2 seconds (half of the 4 second gust period), capture another, and confirm on screen that the soft-body loop is a closed ring at least 30 px wide and 30 px tall with its top dot held rather than a narrow strand, and that the loop, rope and both cloth patches change position between the two captures.
- 4. Confirm all three white circles are fully visible with their bottoms clear of the bottom edge of the canvas.
- 5. Click Reset, confirm tick returns to 0, click Pause and Play once each to confirm the readout stops and resumes, and repeat the width and motion check at 390 by 844 with zero console errors.
- 6. Stop only the server PID started for this check under the lock, and save or name the screenshot evidence.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `makeSoftBodyLoop` adds the 5 cross-loop internal constraints for the 10-particle opening loop as plain constraints in `world.constraints`, and the loop keeps a closed ring at least 30 px wide and tall.
- [ ] Wind uses `windX`, `windY`, `windGust` and `windPeriod` as specified, with factor 1 at tick 0, and the loop, rope and cloth patches move between the two gust phases at ticks 600 and 840.
- [ ] All floor collisions use `world.height - FLOOR_INSET`, the floor line draws there, and every opening circle rests fully visible above the canvas bottom edge.
- [ ] Named tests pass: `check.mjs` assertions above.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports 0 test functions added and deleted.
- [ ] Fast phase gate and the browser load conditional gate from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` §1 pass; slow gates: none.
- [ ] The named `docs/` pages (`docs/cloth.md`, `docs/requirements.md`) are updated in this change, none is stale or wrong, and none refers to a plan.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; browser load evidence exists at desktop and phone widths and no separate user-only acceptance is required.
- [ ] On passing evidence: compress this file into `phases/done/A4-user-test-scene-remediation.md` (frozen contract only) and flip the `full-plan.md` A4 status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: leave the `UT` row `ready` and report it, because it has no phase document.

**Exit:** The opening scene stays visibly in motion, the soft-body loop hangs as a closed ring and swings with the rope and cloth patches, the three falling circles rest fully visible above the bottom edge, the counters read 3 bodies, 95 particles and 151 constraints, and all fast and browser-load gates pass.
