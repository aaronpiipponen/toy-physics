## Phase A4 - Closing survey remediation

**Status:** active.
**Depends on:** A1, A2 and A3 frozen contracts in `phases/done/`.
**Scope:** Fix the stale step doc comment in `js/world.js`; extend the script-level assertions in `check.mjs`, with zero new test functions, for opening counts and two-patch layout, per-kind damping override, zero wind delta on pinned particles, tearing of a both-pinned constraint and rest lengths of remaining constraints, and soft-body and rope unpin through `recordEvent`; align `docs/cloth.md` and the A2 and A3 done contracts with the tested behavior; record the remediation outcome in the closing survey note. No behavior, settings, opening placement, step order, rendering or UI change.
**Gate level:** standard - bounded production-module comment, headless assertion and documentation changes with no runtime behavior, configuration, schema or data change.
**Simplicity statement:** No new test framework, test function, helper module or product code path is added. Assertions stay inline in the existing script-level `check.mjs`. No speculative edge cases, legacy support or defensive re-checks are added, and no code is deleted.

**Current state (verified):**
- `js/world.js`, `stepWorld` doc comment (around line 153) says the step "solves cloth constraints `settings.constraintIterations` times", while `solveClothConstraints` in `js/cloth.js` solves every distance constraint in `world.constraints`, including cloth, soft-body and rope constraints. The step order is integration, `pullGrab`, `stepFallingBodies`, `solveClothConstraints(world, world.settings.constraintIterations)`, `collideParticles`, `collideBodies`, with two substeps per tick.
- `js/world.js`, `integrateParticles(world, dt)`: skips pinned particles and applies `settings.kinds[particle.kind]` overrides through `??` for `gravityY` and `damping`. `check.mjs` currently exercises only `kinds.cloth = { gravityY: 0 }`; per-kind damping is not asserted.
- `js/world.js`, `createOpeningState(world)`: two cloth patches through `makeClothPatch`, the first 10 columns by 6 rows at `{ x: 120, y: 60 }` with spacing 28 (60 particles) and the second 8 columns by 6 rows at `{ x: 120, y: 260 }` with spacing 28 (48 particles), both with pinned top rows. With the seeded soft body (8), rope (8) and three falling circles the opening world holds 3 bodies, 124 particles and 209 constraints. `check.mjs` currently asserts none of these counts or patch layouts.
- `check.mjs` is a script with no test functions. It has helpers `snapshot`, `hasConstraintIn` and `windDeltas`.
- `check.mjs` wind loop (`windDeltas` loop, around lines 220-233): `if (slow[index].pinned) continue;` silently skips pinned particles instead of asserting their displacement is zero.
- `check.mjs` tearing fixture (around lines 129-184): creates 22 constraints across a torn rope, a kept rope, a torn 2x2 cloth patch and a torn soft body. It stretches no both-pinned constraint, and it asserts rest length only for the kept rope constraint; remaining soft and cloth constraints are checked only by count or existence.
- `check.mjs` soft-body and rope pin/unpin block (around lines 268-280): pins with `recordEvent`, steps, then unpins with `applyEvent` directly.
- `js/events.js`, `recordEvent(world, event)` stamps the current tick, appends the event to `world.recordedEvents`, applies it and returns it. `applyEvent(world, event)` throws on an unknown event type.
- `docs/cloth.md`: line 39 says pinned particles "hold their position" after skipping integration and the particle wall clamp, while `js/world.js` `pullGrab` moves a particle target without checking `pinned`. The `## Headless checks` sentence (line 47) says movement is "below 0.01 pixels per tick" while `check.mjs` measures only the transition from tick 1199 to tick 1200, and it claims "per-kind overrides" and "through recorded events" beyond what the script currently asserts.
- `phases/done/A2-soft-bodies-and-ropes.md` check bullet claims wind "skips pinned particles". `phases/done/A3-tearing-pinning-and-cloth-presets.md` check bullet claims the drape settles under "zero wind and zero gravity override", claims tearing "removes 7 of 22 constraints" while "keeping unstretched constraints satisfied", and says a pinned particle stays at its position across a step without noting the grab-target exception.
- `AGENT-INSTRUCTIONS/LOCAL/project.md` Documentation slot already lists `README.md`, `docs/requirements.md` and `docs/cloth.md`; no edit is needed there, only verification.
- `AGENT-INSTRUCTIONS/TOOLS/humanized docs/cloth.md` reports `not humanized`, so no humanized paragraph restricts the wording changes on that page.

**Read first (do not invent):**
- `js/world.js` - `createWorld(seed, width, height)`, `createOpeningState(world)`, `integrateParticles(world, dt)`, `pullGrab(world)`, `stepWorld(world)` and the `FIXED_DT`, `SUBSTEPS` constants; exact step comment and override behavior.
- `js/cloth.js` - `makeClothPatch(world, origin, columns, rows, spacing)`, `makeSoftBody(world, center, radius, count)`, `makeRope(world, origin, count, spacing, pinnedStart = false, pinnedEnd = false)`, `pinParticle`, `unpinParticle` and `solveClothConstraints(world, iterations)`; exact fixture rest lengths and tearing rule `distance(a.position, b.position) > rest * settings.stretchLimit` before the solve loop.
- `js/events.js` - `recordEvent(world, event)` and `applyEvent(world, event)`; event stamping and recording.
- `check.mjs` - the whole script, especially the opening setup, drape, tearing, wind, override, grab and pin blocks and existing helpers.
- `docs/cloth.md` - the whole page, especially the `Pinning` and `Headless checks` sections.
- `docs/requirements.md` - items 1 to 12 and 14, especially item 4 (per-kind damping override).
- `AGENT-INSTRUCTIONS/PLANS/plan-a/phases/done/A2-soft-bodies-and-ropes.md` and `AGENT-INSTRUCTIONS/PLANS/plan-a/phases/done/A3-tearing-pinning-and-cloth-presets.md` - the frozen contracts whose check-coverage and wording are aligned.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/findings/2026-12-20-survey.md` - the confirmed findings and remediation decision.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - fast gate commands and the browser-load port (`8911`) and lock name (`toy-physics-serve`).
- `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` - binding prose rules for the changed comment and documentation.

**Build plan:**
1. `js/world.js`, `stepWorld` doc comment - replace "solves cloth constraints `settings.constraintIterations` times" with "solves the world's distance constraints `settings.constraintIterations` times". Leave the rest of the comment and all code unchanged.
2. `check.mjs`, import line - add `FIXED_DT` and `SUBSTEPS` to the existing import from `./js/world.js` (`createWorld, stepWorld, SEED`). Keep all other imports.
3. `check.mjs`, opening assertions - before the 600-tick loop (use `first` while it is still at tick zero), assert:
   - `first.bodies.length === 3`, `first.particles.length === 124` and `first.constraints.length === 209`;
   - for each row 0 to 5 and column 0 to 9, `first.particles[column + row * 10]` has `kind === "cloth"`, position `{ x: 120 + column * 28, y: 60 + row * 28 }` and `pinned === (row === 0)`;
   - for each row 0 to 5 and column 0 to 7, `first.particles[60 + column + row * 8]` has `kind === "cloth"`, position `{ x: 120 + column * 28, y: 260 + row * 28 }` and `pinned === (row === 0)`;
   - the second patch's top row (`first.particles[60].position.y` = 260) is below the first patch's lowest row (`first.particles[50].position.y` = 200), so the patches hang clear.
   Throw an `Error` naming the mismatch on failure. Do not add a helper function for this loop unless an existing helper fits; keep it inline.
4. `check.mjs`, per-kind damping override - add a script block after the existing cloth gravity-override block:
   - create `const damped = createWorld(SEED, 960, 540)`, set `damped.settings.wind = { direction: 0, strength: 0 }`, `damped.settings.kinds.cloth = { damping: 0 }` and `damped.constraints = []`; keep world `gravityY` at 900 and world `damping` at 0.99;
   - pick the first unpinned cloth particle and the first unpinned rope particle; record their start positions; set each particle's `previous` to `{ x: position.x - 10, y: position.y }` so each has initial horizontal verlet velocity 10 while vertical velocity is zero;
   - call `stepWorld(damped)`;
   - with `dt = FIXED_DT / SUBSTEPS`, assert the cloth particle's x is unchanged (within `1e-9`) because `damping: 0` replaced world damping, and its y equals `start.y + damped.settings.gravityY * dt * dt * SUBSTEPS` within `1e-9` because the missing `gravityY` field in the kind override fell back to world gravity;
   - assert the unoverridden rope particle's x equals `start.x + 10 * d + 10 * d * d` within `1e-9`, where `d = damped.settings.damping`, proving world damping applied to a kind with no override;
   - assert `damped.settings.damping === 0.99` so the override did not mutate world settings.
5. `check.mjs`, zero wind delta on pinned particles - inside the existing wind loop headed `for (let index = 0; index < slow.length; index += 1)`, assert before the loop body that `slow.some((particle) => particle.pinned)`; in the `slow[index].pinned` branch, instead of `continue`, assert `Math.abs(slow[index].dx) <= 1e-9`, `Math.abs(slow[index].dy) <= 1e-9`, `Math.abs(fast[index].dx) <= 1e-9` and `Math.abs(fast[index].dy) <= 1e-9` before continuing, throwing an `Error` that names the pinned wind leak on failure.
6. `check.mjs`, tearing of a both-pinned constraint and all remaining rest lengths:
   - add a `const pinnedRope = makeRope(tearing, { x: 100, y: 300 }, 2, 10, true, true);` fixture before `stepWorld(tearing)`, set `pinnedRope[1].position` and `pinnedRope[1].previous` to `{ x: 100, y: 330 }` (rest 10, current 30, stretch limit 2 so it breaks), and assert `pinnedRope.every((particle) => particle.pinned)` before stepping. The tearing fixture now starts with 23 constraints;
   - after `stepWorld(tearing)`, keep the existing `tearing.constraints.length === 15` check and the existing torn rope, torn cloth-patch and torn soft-body checks; add a check that `hasConstraintIn(tearing.constraints, pinnedRope[0], pinnedRope[1])` is false;
   - keep the check that the kept rope constraint exists; replace its single rest-length check (or extend past it) with a loop over every constraint in `tearing.constraints` asserting `Math.abs(distance(constraint.a.position, constraint.b.position) - constraint.rest) <= 1e-6`, throwing an `Error` naming the failed constraint; this covers the remaining cloth, soft-body and rope constraints.
7. `check.mjs`, recorded soft-body and rope unpins - in the existing `for (const kind of ["soft", "rope"])` block, replace the direct `applyEvent(pinWorld, { tick: pinWorld.tick, type: "unpin", targetId: target.id })` call with `const unpinned = recordEvent(pinWorld, { type: "unpin", targetId: target.id })`. Assert `target.pinned` is false after it, `pinWorld.recordedEvents.length === 2`, `pinWorld.recordedEvents[1] === unpinned`, `unpinned.type === "unpin"` and `unpinned.tick === pinWorld.tick` (tick 1 after the step). Keep the existing pin assertions and the separate cloth unpin/unknown-event `applyEvent` assertions.
8. `docs/cloth.md`, `Pinning` section - replace "Pinned particles skip integration and the particle wall clamp, so they hold their position." with "Pinned particles skip integration and the particle wall clamp. A pointer grab in `world.grab` moves its particle target even when the target is pinned." Keep the rest of the section unchanged.
9. `docs/cloth.md`, `Headless checks` section - replace the single sentence after "`check.mjs` imports the DOM-free modules and runs script-level assertions with no test functions." with accurate coverage of the scripted assertions, including: ids and circle outline; opening counts 3 bodies, 124 particles and 209 constraints with the 10 by 6 and 8 by 6 cloth patch layouts at `{ x: 120, y: 60 }` and `{ x: 120, y: 260 }` with spacing 28 and pinned top rows; identical positions between two worlds after 600 ticks and constraint lengths within 2 pixels of rest; the cloth drape pinned at one corner under zero wind with movement between ticks 1199 and 1200 below 0.01 pixels, constraints within 0.2 pixels of rest, no torn constraints, the pinned corner unmoved and the lowest particle below y 300; tearing past `settings.stretchLimit` including a both-pinned constraint, leaving 15 remaining constraints each within 1e-6 pixels of rest; soft-body and rope structure and pinned ends, seeded placement, wind direction and strength with zero displacement on pinned particles; per-kind gravity and damping overrides with world values unchanged; pinning and unpinning every particle kind by id through `recordEvent` and `applyEvent`, the grab pull and unknown event rejection. Follow the documentation style guide (present tense, no semicolons or dashes, bullets allowed for the parallel items). Do not state any check that `check.mjs` does not assert.
10. `AGENT-INSTRUCTIONS/PLANS/plan-a/phases/done/A2-soft-bodies-and-ropes.md` - align the check-coverage bullet and opening count wording: wind "gives pinned particles zero displacement" instead of "skips pinned particles"; opening state holds 3 bodies, 124 particles and 209 constraints with the two cloth patch layouts; per-kind gravity and damping overrides are asserted; keep the other guarantees unchanged.
11. `AGENT-INSTRUCTIONS/PLANS/plan-a/phases/done/A3-tearing-pinning-and-cloth-presets.md` - align the contract wording: qualify "A pinned particle stays at its position across a step" with "unless it is the live grab target"; rewrite the check bullet to state zero wind with world gravity 900, movement between ticks 1199 and 1200 below 0.01 pixels, tearing removes 8 of 23 constraints including a both-pinned constraint with every remaining constraint within 1e-6 pixels of rest, opening counts and patch layouts, per-kind gravity and damping overrides, and soft-body and rope pin/unpin by id through `recordEvent` while cloth unpin and unknown event rejection use `applyEvent`. Keep all other guarantees unchanged.
12. `AGENT-INSTRUCTIONS/PLANS/plan-a/findings/2026-12-20-survey.md` - append a short `## Remediation outcome` section after the existing sections recording that the stale step comment, missing headless assertions and doc/contract wording were fixed, and that `AGENT-INSTRUCTIONS/LOCAL/project.md` already names `docs/cloth.md` in its Documentation slot. Keep the survey findings above it unchanged.
13. Verify `AGENT-INSTRUCTIONS/LOCAL/project.md` still lists `docs/cloth.md` in its Documentation slot. It already does, so no edit is expected. If it does not, add `docs/cloth.md` to that slot.

**Callers / wiring to update:**
- `check.mjs` - import line adds `FIXED_DT` and `SUBSTEPS` from `./js/world.js`; no production caller changes.
- No exported signature, settings shape, world structure or event contract changes.

**Config / schema / migrations:**
- none.
- Retained records and their named consumer/owner: none added. `world.recordedEvents` is the existing in-memory event list consumed by replay and verified by `check.mjs`; no new stored record, receipt or configuration key is added.

**Touched files:**
<!-- touched-files:start -->
- `js/world.js` - changed: `stepWorld` doc comment names distance constraints rather than cloth constraints only.
- `check.mjs` - changed: script assertions extended with zero new test functions; imports `FIXED_DT` and `SUBSTEPS`.
- `docs/cloth.md` - changed: pinning wording and headless-check coverage aligned with source and assertions.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/phases/done/A2-soft-bodies-and-ropes.md` - changed: frozen-contract check wording aligned with tested behavior.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/phases/done/A3-tearing-pinning-and-cloth-presets.md` - changed: frozen-contract check and pinning wording aligned with tested behavior.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/findings/2026-12-20-survey.md` - changed: remediation outcome recorded.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not add a test function, test framework, new helper module or new source file; keep `check.mjs` as one script with script-level assertions.
- Do not change runtime behavior, exported signatures, settings keys or defaults, opening placement, `createOpeningState`, `pullGrab`, the step order in `stepWorld`, or `js/render.js`.
- Do not add UI or page controls for pinning, unpinning or anything else; the live interaction tool belongs to the interaction plan. Do not edit `index.html`, `style.css`, `js/main.js`, `js/app.js`, `docs/requirements.md` or `README.md`.
- Do not write plan or phase identifiers into permanent product files (`js/world.js`, `check.mjs`, `docs/cloth.md`). Plan files under `AGENT-INSTRUCTIONS/PLANS/` may name phases.
- Do not document, claim or assert in docs or contracts anything that `check.mjs` does not actually assert. Every claim must match current source and the script.
- Do not add legacy-format support, speculative recovery, defensive duplicate checks, hashing, receipts or copied configuration. Preserve the seeded generator, relative asset paths, fixed ticks and single constraint and pin paths.
- Do not edit `AGENT-INSTRUCTIONS/LOCAL/project.md` if its Documentation slot already lists `docs/cloth.md`; verify it only.

**Tests:**
- New/changed/deleted: `check.mjs` - no test functions added (zero new, zero deleted). Script assertions extended for opening counts 3 bodies, 124 particles and 209 constraints and the 10 by 6 and 8 by 6 patch layouts; per-kind damping override with missing-field gravity fallback and world damping; zero wind delta on pinned particles; a both-pinned rope constraint tearing with every remaining constraint within 1e-6 pixels of rest; and soft-body and rope unpin through `recordEvent` with recorded tick and length. (REPO-RULES §3a: maximum 3 new test functions, not a quota; adapt existing assertions first; zero new when unjustified; no line or count gates.)
- Fast gate: `node check.mjs`; `node --check` for every `js/*.js` file; `python3 -m py_compile serve.py`; `git diff --check`; changed-file reread for accuracy; documentation style self-check on the changed comment and docs.
- Conditional gates: Browser load - run because `js/world.js` changed, even though only its doc comment changes. Serve the root from the worktree on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` (`8911`) with `python3 serve.py --port 8911` under the `toy-physics-serve` lock, capture the server PID, open the page at desktop width and phone width, confirm the counters move, confirm zero console errors, and inspect a screenshot at both widths; stop only the server PID started in this session and confirm the port no longer listens before releasing the lock. Agent generation gate: `none` - no agent instructions or model assignment changed.
- Slow gate (>2 minutes): `none`.

**Acceptance test:**
- **Executor:** not required.
- Not required - automated phase gates prove acceptance; the browser-load conditional gate proves page load, moving counters, zero console errors and screenshots at desktop and phone widths.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied for a standard product phase.
- [ ] `stepWorld` doc comment names distance constraints, not cloth constraints only, and no runtime behavior changed.
- [ ] `check.mjs` asserts the opening counts and two-patch layout, per-kind damping override, zero wind delta on pinned particles, both-pinned tearing with remaining constraints at rest length, and recorded soft-body and rope unpins, with zero new test functions.
- [ ] `docs/cloth.md` pinning and headless-check wording matches source and tested assertions; A2 and A3 done contracts match tested behavior; the closing survey note records the remediation outcome; `AGENT-INSTRUCTIONS/LOCAL/project.md` Documentation slot lists `docs/cloth.md`.
- [ ] Named script assertions pass (`node check.mjs` prints `ok`).
- [ ] Test budget respected (REPO-RULES §3a); receipt reports zero functions added and zero deleted.
- [ ] Fast phase gate and the browser-load conditional gate from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` §1 pass; no slow gate applies.
- [ ] The named docs page and contract notes are updated in this change, none is stale or wrong, and none refers to a plan in permanent product files.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence only when separate acceptance was required.
- [ ] On passing evidence: compress this file into `phases/done/A4-closing-survey-remediation.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** the stale step comment is fixed; `check.mjs` asserts opening counts and patch layouts, per-kind damping override, zero wind delta on pinned particles, both-pinned tearing and remaining rest lengths, and recorded soft-body and rope unpins with zero new test functions; `docs/cloth.md`, the A2 and A3 done contracts and the closing survey note match the tested behavior; `AGENT-INSTRUCTIONS/LOCAL/project.md` Documentation slot names `docs/cloth.md`; gates are green.
