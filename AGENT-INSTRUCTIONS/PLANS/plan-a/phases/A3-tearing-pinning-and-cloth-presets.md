## Phase A3 - Tearing, pinning and cloth presets

**Status:** active.
**Depends on:** A3r frozen contract (`phases/done/A3r-particle-ids.md`: every particle carries an `id` from `world.nextId`), A2 frozen contract (`phases/done/A2-soft-bodies-and-ropes.md`), A1 frozen contract (`phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md`), and A2r frozen contract (`phases/done/A2r-check-script-blocks-independent.md`), which declares the `check.mjs` blocks after the replay loop independent and merge-ready. Shared design: `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-c-coding-done.md` (particle shape `{ id, kind, position, previous, pinned }`, one `nextId` counter).
**Scope:** breakable constraints past a stretch limit in world settings, applied to every constraint in `world.constraints`; runtime pin and unpin helpers `pinParticle(world, particle)` and `unpinParticle(world, particle)` created in `js/cloth.js`; cloth drape and settle assertions in `check.mjs`, including a no-tear assertion on the opening scene and tearing and pin blocks inside the A2r region; and `docs/cloth.md` describing particles, cloth, soft bodies, ropes, pinning and tearing as built. Items 8, 9 and 14 in `docs/requirements.md`, and the `docs/cloth.md` part of item 67.
**Gate level:** standard - bounded simulation behavior in the DOM-free core, no durable state, config migration or security seam. Targeted headless checks, the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase adds one setting, one filter pass at the head of the constraint solver, two three-line helpers and two assertion blocks. It does not handle partial tearing, constraint healing or repair, per-kind stretch limits, pin groups, undo, runtime pin gestures or pointer grab interplay. A pointer grab lives in `world.grab` under the interaction plan and is never a member of `world.constraints`, so tearing never meets it. The helpers carry no argument validation. The `id` field and `nextId` counter are untouched by this phase.

**Current state (verified):**
- `js/cloth.js:81` - `solveClothConstraints(world, iterations)` runs the iteration loop over `world.constraints` with no stretch check. `js/cloth.js:2` already imports `distance(a, b)` from `js/vec2.js:22`. No `pinParticle` or `unpinParticle` exists.
- `js/world.js:23` - `createWorld(seed, width, height)` builds settings `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, windX: 120 }`. No `stretchLimit` exists. `nextId: 1` sits at `js/world.js:27` (A3r).
- `js/world.js:111` - `stepWorld(world)` calls `solveClothConstraints(world, world.settings.constraintIterations)` in each substep. This phase changes no step order and no signature.
- `js/cloth.js:11,43,61-67` - makers stamp `id: world.nextId` then kind, position, previous and pinned (A3r). `js/world.js:48` and `js/world.js:65` skip pinned particles in integration and in `collideParticles`. `js/cloth.js:91` to `102` moves only the free endpoint when one endpoint is pinned, so a particle pinned at runtime stays at its position through a step.
- `check.mjs:38` to `40` carry the A2r comment declaring the blocks after the replay loop independent and merge-ready. The region holds the A3r particle-id block at lines 41 to 58, the A2 kind-count and closed-loop assertions at lines 59 to 80, the pinned-at-tick-zero loop at lines 81 to 86, the all-constraints-within-2-pixels loop at lines 87 to 94, the zero-gravity override block at lines 95 to 109, and the single final `console.log("ok");` at line 110. `check.mjs:4` imports `{ makeRope, makeSoftBody }` from `./js/cloth.js` (A3r).
- A probe against the current tree (A3r head) measured the largest post-step constraint stretch in the opening scene over 600 ticks at a ratio of 1.003 of rest length (0.08 pixels of excess), with 188 constraints and 118 particles in the opening world and `nextId` at 119. The ratio limit of 2 in this phase sits far above normal drape stretch, so the opening scene tears nothing.
- `docs/cloth.md` does not exist. `docs/` holds only `requirements.md`. `README.md` states no counts, placements, settings or link to `docs/cloth.md`. `AGENT-INSTRUCTIONS/LOCAL/project.md:11` states documentation is none beyond `README.md` and `docs/requirements.md`.
- `js/render.js:15-19` draws every constraint in the world each frame and `js/render.js:23` renders pinned particles with a larger radius, so tearing and pinning need no render change.

**Read first (do not invent):**
- `docs/requirements.md` items 1, 2, 5, 6, 7, 8, 9, 11 and 14.
- `phases/done/A3r-particle-ids.md` - the stamped particle shape `{ id, kind, position, previous, pinned }` this phase builds on and must not change.
- `phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md` - the constraint pass driver and the settle tolerance.
- `phases/done/A2-soft-bodies-and-ropes.md` - `makeRope` spacing and the pinned rope start the check blocks rely on, plus the module-header carry-over into A3.
- `js/cloth.js` - `solveClothConstraints`, the particle shape and the constraint shape `{ a, b, rest }`.
- `js/world.js` - `createWorld` settings, `nextId`, and `stepWorld`.
- `js/vec2.js:22` - `distance(a, b)`.
- `check.mjs` - the A2r comment at lines 38 to 40, the A3r id block at lines 41 to 58, and every block after it.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.
- `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` - binding prose rules for `docs/cloth.md` and code comments.

**Build plan:**

1. `js/cloth.js` - three edits, no signature change:
   - At the head of `solveClothConstraints(world, iterations)`, before the iteration loop, remove every constraint stretched past the limit. The statement reads `world.constraints = world.constraints.filter((constraint) => distance(constraint.a.position, constraint.b.position) <= constraint.rest * world.settings.stretchLimit);`. A constraint breaks exactly when its current length is greater than `rest * settings.stretchLimit`. The filter covers cloth, soft and rope constraints alike because it reads `world.constraints` only. Keep the iteration loop body unchanged. The filter runs once per `solveClothConstraints` call, at its head, not per iteration.
   - After `solveClothConstraints`, add `export function pinParticle(world, particle)`. The body sets `particle.pinned = true` and then `particle.previous.x = particle.position.x` and `particle.previous.y = particle.position.y`, so the verlet velocity resets to zero at the pin position. The `world` parameter stays in the signature named by the plan and the body does not read it. `pinParticle` touches no `id`, `kind` or `nextId`.
   - Add `export function unpinParticle(world, particle)` beside it. The body sets `particle.pinned = false` and touches nothing else, so the particle resumes from rest at its pin position.
   - Doc comments open with one imperative sentence each: "Pin a particle at its current position." and "Release a particle from its pin." `solveClothConstraints` keeps its doc comment, extended by the tearing sentence "Constraints stretched past `settings.stretchLimit` times their rest length leave the world before the iterations run."
   - Rewrite the module header at `js/cloth.js:1` as one sentence naming everything the module holds after this phase, in the form "Cloth patches, soft bodies, ropes, pinning and distance constraint solving for the world." (A2 carry-over, recorded in `phases/done/A2-soft-bodies-and-ropes.md`).
2. `js/world.js` - one edit, no signature change: `createWorld` settings gain `stretchLimit: 2` beside `windX: 120` at line 23, ahead of the closing brace of the settings literal. The value is a unitless ratio, so a constraint breaks when its length passes twice its rest length. No other line in `js/world.js` changes. In particular `nextId: 1` at line 27 and the `stepWorld` doc comment at lines 96 to 105 stay byte-identical.
3. `check.mjs` - adapt assertions in place inside the A2r region. Add no test functions and keep exactly one final `console.log("ok");`:
   - Change line 4 from `import { makeRope, makeSoftBody } from "./js/cloth.js";` to `import { makeRope, makeSoftBody, pinParticle, unpinParticle } from "./js/cloth.js";`. Import nothing else. No `js/clock.js` import and no `node:fs` import.
   - In the kind-count assertions at the head of the region, add a constraint count assertion reading `first`: exactly 188 constraints. Throw an error naming the expected and actual counts otherwise. The count proves the default limit tears nothing during the 600 tick drape already run above the region. Place it after the `pinnedRopeParticles` assertion and before the `firstSoft` lookup, so no existing block moves.
   - Keep the A3r particle-id block, the pinned-at-tick-zero loop, the all-constraints-within-2-pixels loop and the zero-gravity override block unchanged. They are the drape and settle proof of item 14 and they now run under the tearing filter.
   - Append a tearing block after the override block and before the final `console.log("ok");`. The block builds its own world with `createWorld(SEED, 960, 540)`, takes the last particle of `kind === "rope"`, records `torn.constraints.length`, adds 200 to that particle `position.x` and sets `previous.x` to the same value so the displacement carries no verlet velocity, runs one `stepWorld(torn)`, and throws unless no constraint in `torn.constraints` has that particle as `a` or `b` and unless `torn.constraints.length` equals the recorded length minus 1. Rope spacing is 24, so the displaced constraint stretches past 200 pixels against a limit of `24 * 2`. The block's own world keeps `first` and the A3r block untouched.
   - Append a pin block after the tearing block and before the final `console.log("ok");`. The block builds its own world with `createWorld(SEED, 960, 540)`, takes the first particle of `kind === "rope"` with `pinned === false`, records its `position.x` and `position.y`, calls `pinParticle(pinWorld, particle)`, runs one `stepWorld(pinWorld)`, and throws if either coordinate changed. It then calls `unpinParticle(pinWorld, particle)`, runs one `stepWorld(pinWorld)`, and throws if `position.y` equals the recorded value, because gravity moves the released particle in that step.
4. `docs/cloth.md` - create the page in the same change. One H1 in sentence case naming the subject, one opening sentence of at most 30 words with no links and no formatting, then H2 sections covering: particles and distance constraints with the particle fields the code sets (`id`, `kind`, `position`, `previous`, `pinned`) and the constraint fields (`a`, `b`, `rest`), the `nextId` counter on the world that stamps each `id`, the constraint iteration setting, and per-kind gravity and damping overrides; cloth patches with pinned top rows; soft-body loops as closed perimeter loops; ropes as chains with a pinned or free start; wind from world settings; pinning and unpinning at runtime through `pinParticle` and `unpinParticle`; and tearing, stating the `stretchLimit` setting, its default value 2, the twice rest length break rule, and that the rule reads every constraint in `world.constraints`. State values with units where the code carries units. Follow `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md`: no history words, no dashes as punctuation, no semicolons, no first person, digits for 10 and above in prose.
5. `AGENT-INSTRUCTIONS/LOCAL/project.md` - update the Documentation slot line at line 11 to name `docs/cloth.md` beside `README.md` and `docs/requirements.md`, because the page now exists. No other line changes there. `README.md` and `docs/requirements.md` need no edit: requirements items 8, 9 and 14 already state this behavior, and the README states no counts or settings this phase changes.
6. No render, app, main, server, stylesheet, scenario, bodies or vec2 changes. `js/bodies.js` stays untouched: body ids arrive at the release merge from plan-c, per the shared design.

**Callers / wiring to update:**
- `js/world.js` `stepWorld` - the only caller of `solveClothConstraints`. Its signature and the step order stay unchanged, and `world.settings.stretchLimit` arrives through `world.settings`.
- `check.mjs` - the only caller of `pinParticle` and `unpinParticle` in this phase. No product code calls them yet. The interaction plan wires pointer gestures to them later, which is outside this plan's scope.
- `js/main.js` and `js/app.js` - unchanged signatures and wiring. `js/render.js` `drawWorld` iterates `world.particles` and `world.constraints`, so torn constraints vanish from the canvas with no render edit, and a runtime pinned particle renders through the pinned radius branch that already exists at `js/render.js:23`. No new visible element is added, so no reference element or computed-style comparison applies; the browser proof is the conditional gate below.

**Config / schema / migrations:**
- `settings.stretchLimit` joins world settings at `js/world.js:23`, default 2. World settings are a plain object that the scenarios side saves whole, per `full-plan.md`, so `stretchLimit` saves with a scenario with no further step.
- Retained records: none added. No schema or migration exists in this static tree. The `id` and `nextId` records are A3r's, unchanged here.

**Touched files:**
<!-- touched-files:start -->
- `js/cloth.js` - changed: tearing filter at the head of `solveClothConstraints`, `pinParticle` and `unpinParticle` helpers after it, module header rewrite
- `js/world.js` - changed: `settings.stretchLimit` default 2 in `createWorld`
- `check.mjs` - changed: named cloth import gains the pin helpers, opening constraint count assertion, tearing block and pin block inside the A2r region
- `docs/cloth.md` - created: particles, constraints, cloth, soft bodies, ropes, wind, pinning and tearing as built
- `AGENT-INSTRUCTIONS/LOCAL/project.md` - changed: Documentation slot line names `docs/cloth.md`
- Adds: `settings.stretchLimit` key on world settings in `js/world.js`; `docs/cloth.md`; nothing else
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Shared step-core files `js/world.js` and `js/vec2.js` change only through a coordinator resolution with the rigid-body plan, per plan scope. This phase touches `js/world.js` at the settings line only and does not touch `js/vec2.js`. The shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-c-coding-done.md` settles the particle shape and step order this phase builds on.
- No build step, backend, dependency, external asset or absolute path. Every asset path stays relative.
- All randomness comes from `js/rng.js`. No `Math.random` anywhere in the core.
- Tearing reads `world.constraints` only. No grab state joins the constraint list in this phase, no `pullGrab` call is added, and no constraint healing, per-kind limit or argument validation is added.
- MUST NOT change the particle `id` stamping, `nextId`, or the `stepWorld` doc comment. A3r's frozen contract binds the particle shape.
- No assertion in `check.mjs` deleted or altered beyond build step 3. The A2r comment lines stay at the head of the declared region, the A3r id block stays unchanged, and exactly one final `console.log("ok");` stays the last line.
- No plan identifiers in permanent comments or in `docs/cloth.md`. No `js/clock.js` or `node:fs` import in `check.mjs`.

**Tests:**
- New/changed/deleted: `check.mjs` only, adapted in place as in build step 3. Zero new test functions (the script has none; the REPO-RULES section 3a cap of 3 stays unused). No existing test function is adapted because the script holds none.
- Fast gate: `node check.mjs` prints `ok`; `node --check` once per `js/` file; `python3 -m py_compile serve.py`; `git diff --check`.
- Conditional gates: browser load, because `js/` modules change. Serve the root under the `toy-physics-serve` lock per `AGENT-INSTRUCTIONS/LOCAL/gates.md`, confirm moving counters and zero console errors, and look at a screenshot at desktop width and at phone width.
- Slow gate (over two minutes): none, and no command in this phase is expected to reach that bound.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Serve the root with `python3 serve.py` under the `toy-physics-serve` lock on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json`, open the page at desktop width, and confirm both cloth patches, the soft loop and the rope render as in A2, the counters move, and the console carries no error. At phone width confirm zero console errors and moving counters.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `solveClothConstraints` removes every constraint longer than `rest * settings.stretchLimit` before its iterations, across cloth, soft and rope constraints, and `createWorld` defaults `stretchLimit` to 2.
- [ ] `pinParticle` pins a particle at its current position with zero verlet velocity and `unpinParticle` releases it from rest, both exported from `js/cloth.js` under the named signatures, with `id` stamping and `nextId` untouched.
- [ ] `check.mjs` asserts the opening constraint count of 188, tearing past the limit, pinning in place and movement after unpinning, with the A2r comment and the A3r id block intact and one final `console.log("ok");` last.
- [ ] `docs/cloth.md` exists and describes particles, cloth, soft bodies, ropes, pinning and tearing as built, and the Documentation slot line in `AGENT-INSTRUCTIONS/LOCAL/project.md` names it. No other `docs/` page is created, updated or deleted.
- [ ] No `js/clock.js` or `node:fs` import in `check.mjs`.
- [ ] Named checks pass, including the browser load at desktop width and phone width with zero console errors.
- [ ] Test budget respected (REPO-RULES section 3a); the receipt reports functions added and deleted as zero and zero.
- [ ] Safety commit on branch `plan-a` and a verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/A3-tearing-pinning-and-cloth-presets.md` (frozen contract only) and flip the `full-plan.md` status row for A3 to `done`.

**Exit:** constraints break past twice their rest length under the world `stretchLimit` setting, particles pin and unpin at runtime through the two helpers, the opening drape settles untorn in the headless check, and `docs/cloth.md` describes the particle core as built.
