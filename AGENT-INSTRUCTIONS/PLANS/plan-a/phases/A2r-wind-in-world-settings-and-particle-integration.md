## Phase A2r - Wind in world settings and particle integration

**Status:** active.
**Depends on:** A1 (frozen cloth, kind, per-kind override and step-order contract in `phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md`).
**Scope:** add `settings.wind = { x: -200, y: 0 }` to `createWorld` in `js/world.js` and apply it as acceleration to every unpinned particle in `integrateParticles` while keeping the per-kind gravity and damping overrides and the pinned-particle skip; adapt `check.mjs` so its zero-gravity override block isolates gravity from the default wind and prove the wind direction. This phase changes no `stepWorld` call, adds no body step call, changes no `js/bodies.js` or `js/vec2.js` helper, and adds no soft-body loop, rope maker, opening placement or other A2 check assertion; those remain in the held phase A2, detailed fresh after this resolution lands.
**Gate level:** standard - one bounded acceleration term in the DOM-free particle step and one world settings object, with no durable state, schema or security seam; the targeted headless check, the fast gate and the browser-load gate bound the risk.
**Simplicity statement:** this phase adds one world settings object and one acceleration term in `integrateParticles`. Wind is a constant acceleration in pixels per second squared applied to every unpinned particle of every kind. It adds no per-kind wind, no lock or body wind, no gust or wind-damping model, no wind UI and no argument validation. Soft-body loops, ropes, their makers, the opening soft-body loop and rope, their imports, the `js/render.js` doc comment and the remaining `check.mjs` assertions belong to the held phase A2. No legacy or fallback path is added.

**Current state (verified):**
- `js/world.js` - `createWorld(seed, width, height)` builds `settings: { gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {} }`, with `particles`, `constraints`, `bodies`, `grab`, `recordedEvents` and `rng` from `createRng(seed)`, then calls `createOpeningState(world)`.
- `js/world.js` - `integrateParticles(world, dt)` skips pinned particles, reads `world.settings.kinds[particle.kind]` overrides for `gravityY` and `damping` over the world values, computes `gravityStep = gravityY * dt * dt`, advances `previous` and adds `vx` and `vy + gravityStep` to `position`. The file header names the fixed step world and its step loop.
- `js/world.js` - `stepWorld(world)` runs two substeps of `integrateParticles`, `pullGrab`, `stepFallingBodies(world, dt)`, `solveClothConstraints(world, world.settings.constraintIterations)`, `collideParticles` and `collideBodies`, then increments `tick`. The body step call on this branch is `stepFallingBodies(world, dt)`.
- `js/cloth.js` - `makeClothPatch` stamps `kind: "cloth"` particles and constraints; `pinParticle` and `unpinParticle` set `particle.pinned`; `solveClothConstraints` satisfies every constraint in `world.constraints`. `js/vec2.js` exports the six helpers `add`, `sub`, `scale`, `dot`, `length` and `distance`.
- `js/bodies.js` - `makeFallingCircle`, `bodyOutline`, `wakeBody` and `stepFallingBodies`; this phase does not change the file.
- `check.mjs` - one headless script; it builds `first` and `second` worlds at 960 by 540, checks ids, steps 600 ticks and asserts identical positions, checks the body outline, the pinned particle and every constraint within 2 px of rest, then runs the zero-gravity override block (`overridden.settings.kinds.cloth = { gravityY: 0 }`, asserts cloth particles keep their tick-zero positions and `overridden.settings.gravityY !== 900`), the grab block and the pin/unpin event assertions. The file header names the opening world state, ids, outlines, grab pull, recorded events, cloth constraints and per-kind overrides.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md` - binding shared design: the six `stepWorld` call sites stay in order and unchanged, plan-a's A2 changes in `js/world.js` are only `integrateParticles` wind, the `createWorld` `wind` setting, the opening placements and its `./cloth.js` imports, and plan-a makes no `js/vec2.js` changes.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md` - frozen kind, per-kind override, constraint-pass and opening-patch contract this phase keeps.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/phases/A2-soft-bodies-and-ropes.md` - the held phase's detailed scope; its wind, settings and check design are split here, and its makers, opening placements, render doc comment and remaining check assertions stay for its fresh detail after this resolution.
- `js/world.js`, `js/cloth.js`, `js/vec2.js`, `js/bodies.js` and `check.mjs` - current code and wiring listed above.
- `docs/requirements.md` items 3, 4, 10 and 12 - gravity and damping with per-kind overrides, wind in world settings, and seeded placement.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md`, `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - fast gate, the conditional browser-load gate, the `toy-physics-serve` lock on port 8912 and the fixed-tick, DOM-free core invariants.

**Build plan:**
1. `js/world.js`, `createWorld` - add `wind: { x: -200, y: 0 }` to the `settings` object literal after `kinds: {}`. Update the `createWorld` doc comment to state that `settings.wind` is an acceleration in pixels per second squared applied to every unpinned particle. Keep every other field and the call to `createOpeningState(world)` unchanged.
2. `js/world.js`, `integrateParticles(world, dt)` - keep the pinned skip and the per-kind `gravityY` and `damping` override reads. Add the world wind acceleration to every unpinned particle: the x position increment becomes `vx + world.settings.wind.x * dt * dt` and the y position increment becomes `vy + gravityStep + world.settings.wind.y * dt * dt`. Compute the wind steps from `world.settings.wind` and `dt` the same way `gravityStep` is computed; the `previous` update stays before the position update. Update the `integrateParticles` doc comment to state that the world wind accelerates every unpinned particle and that a `settings.kinds` entry still replaces the world gravity or damping for its kind.
3. `js/world.js` and the other core modules - no other change. `stepWorld` keeps its exact call list and order, including the `stepFallingBodies(world, dt)` call on this branch; the shared design's `stepRigidBodies(world, dt)` call arrives only at the release merge with the rigid-body plan's landed B1 code, so this phase neither renames that call nor imports or edits body code. Do not change `js/cloth.js`, `js/vec2.js`, `js/bodies.js`, `js/render.js`, `js/events.js`, `js/main.js` or `js/rng.js`.
4. `check.mjs` - update the file header sentence to name wind beside per-kind overrides. In the zero-gravity override block, add `overridden.settings.wind = { x: 0, y: 0 };` beside `overridden.settings.kinds.cloth = { gravityY: 0 };` so the block isolates gravity from the default wind, and keep the `overridden.settings.gravityY !== 900` assertion and the cloth-stillness assertions. Add one wind-direction assertion: on a fresh `createWorld(SEED, 960, 540)` world with `settings.gravityY = 0`, record an unpinned particle's `position.x` at tick zero, call `stepWorld(world)` once, and throw unless its `position.x` is smaller than at tick zero. Keep every existing id, determinism, outline, pinned-particle, constraint-within-2-px, grab and recorded-event assertion running against the default wind. No new test functions.
5. No `docs/` page changes: `docs/requirements.md` item 10 already states the wind behavior and no published page describes the particle core yet; `docs/cloth.md` belongs to A3.

**Callers / wiring to update:**
- `js/world.js` `createWorld` - the one place the world settings shape gains `wind`, before `createOpeningState(world)` runs.
- `js/world.js` `integrateParticles` - the one place wind is applied; the `integrateParticles(world, dt)` and `createWorld(seed, width, height)` signatures do not change.
- `js/main.js` - calls `createWorld` and `stepWorld`; no change.
- `check.mjs` - extends the zero-gravity override block with `settings.wind = { x: 0, y: 0 }` and adds the wind-direction assertion; existing imports suffice.
- Held phase A2 - later adds `makeSoftBodyLoop` and `makeRope` to `js/cloth.js`, imports them and `pinParticle` in `js/world.js`, places the opening soft-body loop and rope in `createOpeningState`, updates the `drawWorld` doc comment in `js/render.js`, and adds the soft-body and rope check assertions; none of that is wired in this phase.

**Config / schema / migrations:**
- Adds the configuration key `settings.wind` with `{ x, y }` in pixels per second squared and default `{ x: -200, y: 0 }` on the world. The scenarios side saves `settings` whole, so wind saves with a scenario. `settings.kinds` is unchanged.
- New world fields: none.
- Retained records and their named consumer/owner: none. Wind is simulation settings state, read each substep by `integrateParticles`; no record, log, receipt or hash is added.

**Touched files:**
<!-- touched-files:start -->
- `js/world.js` - changed: `settings.wind` in `createWorld`, wind acceleration in `integrateParticles`, and the two doc comments.
- `check.mjs` - changed: file header names wind, the zero-gravity override block zeroes wind, and one wind-direction assertion is added.
- Adds: configuration key `settings.wind` with `x` and `y` in world settings.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not change the substep call list or order in `stepWorld`, add any call in `stepWorld`, rename the `stepFallingBodies(world, dt)` call on this branch or edit `js/bodies.js`. The shared design keeps the six existing call sites unchanged; `stepRigidBodies(world, dt)` belongs to the rigid-body plan's landed B1 code and reaches the merged tree at the release merge.
- Do not change `js/vec2.js`; this plan relies only on the existing six helpers and adds none.
- Do not add soft-body loops, ropes, `makeSoftBodyLoop`, `makeRope`, imports from `./cloth.js`, opening placements for a loop or rope, the `js/render.js` doc comment, the unused cloth side-effect import removal, or the soft-body, rope, pinned/free-end and seed-dependent placement assertions. Those belong to the held phase A2.
- Wind applies only to unpinned particles inside `integrateParticles`; pinned particles stay still and bodies in `stepFallingBodies` get no wind. The per-kind gravity and damping overrides keep their A1 behavior.
- No build step, backend, dependency, external asset or absolute path. All randomness stays in `js/rng.js`; no `Math.random`.
- Permanent comments and docs never name a plan or a phase and carry no history. No `docs/` page is created, changed or deleted in this phase.

**Tests:**
- New/changed/deleted: `check.mjs` (one script, no test functions) - adapt the zero-gravity override block with `settings.wind = { x: 0, y: 0 }`; add one wind-direction assertion on an unpinned particle in a zero-gravity world. No new test functions; the single script stays under the REPO-RULES §3a budget and all existing assertions stay.
- Fast gate: `node check.mjs`, `node --check js/world.js`, `node --check check.mjs`, `node --check` for the remaining `js/` files, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because `js/world.js` changes the opening particle motion; run it at desktop 1280x720 and phone 390x844 from the local static server under the `toy-physics-serve` lock using `python3 serve.py --port 8912`.
- Slow gate: none.

**Acceptance test:**
- **Executor:** agent.
- Run the fast gate and confirm `node check.mjs` prints `ok`, every `node --check` passes, `python3 -m py_compile serve.py` passes and `git diff --check` is clean.
- Take the `toy-physics-serve` lock, serve the root with `python3 serve.py --port 8912` capturing the server PID, run the browser checks below, then stop only that PID, confirm port 8912 no longer answers, and release the lock.
- Desktop 1280x720: load the page with zero console errors and advancing tick counter. Confirm the two cloth patches render, the three falling circles remain, the cloth hangs from its pinned top rows and drifts left under the wind, and the readout shows 3 bodies, 120 particles and 208 constraints. Save a desktop screenshot showing the unchanged panel and the wind-blown cloth.
- Phone 390x844: load the page with zero console errors, the same two cloth patches render inside the canvas and drift left under the wind, the tick counter advances, and the page has no horizontal scroll. Save a phone screenshot showing the layout.
- Report each screenshot path and what it shows.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `createWorld` settings carry `wind: { x: -200, y: 0 }`; `integrateParticles` adds `settings.wind` acceleration to every unpinned particle, keeps pinned particles still, and keeps the per-kind gravity and damping overrides.
- [ ] `stepWorld`'s call list and order are unchanged with `stepFallingBodies(world, dt)` on this branch; `js/bodies.js`, `js/cloth.js`, `js/vec2.js`, `js/render.js`, `js/events.js`, `js/main.js` and `js/rng.js` are unchanged; no soft-body, rope, opening or import work from A2 was added.
- [ ] `check.mjs` keeps every existing assertion, zeroes `wind` in the zero-gravity override block, and proves the wind direction; no new test functions were added and the receipt reports functions added and deleted.
- [ ] Fast phase gate passes; the browser-load gate passes at desktop and phone widths with zero console errors, and the `toy-physics-serve` lock and own server PID were released cleanly.
- [ ] No `docs/` page was created or changed; `docs/requirements.md` item 10 stays accurate; comments carry no plan or phase name and no history.
- [ ] Safety commit on branch `plan-a`; revision-bound verification receipt exists.
- [ ] On passing evidence: compress this file into `phases/done/A2r-wind-in-world-settings-and-particle-integration.md` (frozen contract only) and flip the `full-plan.md` `A2r` row to `done`. The held phase `A2` stays `planned` with its phase file cleared until `REVIEW AND ADVANCE` promotes and details it fresh from current code.

**Exit:** the opening world carries `settings.wind = { x: -200, y: 0 }`; every unpinned particle integrates under gravity, wind and per-kind damping overrides from world settings while pinned particles stay still; the `stepWorld` call list and the existing cloth patches, bodies and `js/vec2.js` helpers are unchanged, and the wind is proven by the headless and browser checks.
