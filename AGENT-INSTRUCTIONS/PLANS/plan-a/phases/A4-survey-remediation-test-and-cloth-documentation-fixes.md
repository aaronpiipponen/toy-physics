## Phase A4 - Survey remediation: test and cloth documentation fixes

**Status:** active.
**Depends on:** A3 (done) and A1 (done).
**Scope:** fix only the clear in-scope defects in `findings/survey-2026-12-20.md`: remove the dead soft-body assertion in `check.mjs`, stop asserting exact error-message wording there, add the listed requirement-coverage assertions by extending the single `check.mjs` script, qualify the pin wording in `docs/cloth.md` against `pullGrab`, and update the check description in `docs/cloth.md`. No product module changes and no new test functions.
**Gate level:** standard - `check.mjs` and `docs/cloth.md` change, and the test script must pass its fast gate, while no runtime product behavior changes.
**Simplicity statement:** The phase edits only `check.mjs` and `docs/cloth.md`: it does not change `js/world.js`, `js/cloth.js`, `js/events.js`, `js/vec2.js`, `js/render.js`, `js/app.js` or `js/main.js`, does not change grab or pin behavior, does not add a test script, framework or test function, and does not touch the survey observations or deferred findings.

**Current state (verified):**
- `check.mjs:95-108` filters `first.constraints` to `softConstraints` whose endpoints are both in `softSet`, then the loop at lines 102-108 asserts `softSet.has(constraint.a) && softSet.has(constraint.b)`, which is always true for the filtered list.
- `check.mjs:197-203` catches an unknown event type from `applyEvent(pinned, { tick: 0, type: "unknown" })` and sets `unknownThrew = error.message.startsWith("unknown event type")`, asserting exact error-message wording forbidden by `REPO-RULES.md` §3a. `js/events.js:19-29` still throws on an unknown event type.
- `check.mjs:46-74` runs the opening world 600 ticks, loops over `first.constraints` checking stretch within 2 pixels, but never checks the constraint count; the opening world has 221 constraints (two 10 by 6 cloth patches with 104 constraints each, an 8-particle soft loop, and a 5-constraint rope) and default `settings.stretchLimit` is 24.
- `check.mjs:75-92` exercises only a `gravityY: 0` kind override on cloth; `js/world.js:75-77` applies `settings.kinds[kind].damping ?? settings.damping`, so per-kind damping is untested.
- `check.mjs` never changes `settings.constraintIterations`; `js/world.js:148-155` calls `solveClothConstraints(world, world.settings.constraintIterations)` twice per tick.
- `check.mjs:207-241` tears a soft body and checks an intact rope, but does not test the documented compression boundary or a stretched pair with both endpoints pinned; `js/cloth.js:103-108` tests `current - rest > world.settings.stretchLimit` before the pinned-pinned skip, so a compressed pair survives and a stretched pinned-pinned pair is removed.
- `check.mjs:158-175` sets nonzero wind and asserts free rope particles move along it, but never asserts a pinned particle ignores wind. `js/world.js:73-74` skips pinned particles in `integrateParticles`.
- `js/world.js:93-108` `pullGrab` moves a grabbed particle target without checking `pinned`; `docs/cloth.md:11` says pinned particles stay at their positions and `docs/cloth.md:39` says a pin holds a particle until an unpin, neither stating the grab exception. `docs/cloth.md:45` lists what `check.mjs` checks and must match the extended script.

**Read first (do not invent):**
- `check.mjs` - the single test script; all edits are in this file, no new functions.
- `js/world.js` - `createWorld(seed, width, height)`, `stepWorld(world)`, `integrateParticles(world, dt)` and `pullGrab(world)`; confirms settings defaults, per-kind damping, iteration count, wind and grab behavior.
- `js/cloth.js` - `makeClothPatch(world, origin, columns, rows, spacing)`, `makeRope(world, origin, count, spacing, pinStart = false, pinEnd = false)`, `solveClothConstraints(world, iterations)`; confirms constraint teardown order and the pinned-pinned correction skip.
- `js/events.js` - `applyEvent(world, event)` throws on unknown type; the throw stays tested without matching its message.
- `docs/cloth.md` - lines 11, 39 and 45 are the edited statements; line 29 is the tearing contract the new assertions prove.
- `findings/survey-2026-12-20.md` - the exact in-scope findings this phase closes; do not implement its observations or deferred items.

**Build plan:**
1. `check.mjs`, soft-body loop at lines 102-108 - delete only the dead `if (!softSet.has(constraint.a) || !softSet.has(constraint.b))` throw block from the `for (const constraint of softConstraints)` loop. Keep the `appearances` increments and the final count check.
2. `check.mjs`, unknown-event block at lines 197-203 - keep the `try`/`catch` around `applyEvent(pinned, { tick: 0, type: "unknown" })` and the final `if (!unknownThrew) throw ...`, but set `unknownThrew = true` in the catch without inspecting `error.message`. Do not remove the call or the throw check.
3. `check.mjs`, opening-run constraint check at lines 71-74 - before the constraint stretch loop, add `if (first.constraints.length !== 221) throw new Error(...)` reporting the observed count, so the 600-tick opening run proves all 221 constraints survived under the default stretch limit.
4. `check.mjs`, per-kind damping assertion after the existing gravity override block (lines 75-92) - create a fresh world, capture `worldDamping = world.settings.damping`, set `world.settings.gravityY = 0`, `world.settings.wind = { x: 0, y: 0 }`, and `world.settings.kinds = { rope: { damping: 0 } }`. Add a free rope with `makeRope(world, { x: 700, y: 200 }, 2, 10)`, move both rope particles' `position.x` by `+10` while leaving `previous` at the original x, and call `stepWorld(world)`. Assert `world.settings.damping === worldDamping` and each rope particle remains at its offset position (x increased by 10, same y), proving the kind damping override replaced the world damping without changing the world value.
5. `check.mjs`, constraint iteration assertion after the damping block - create a fresh world, set `settings.gravityY = 0`, `settings.wind = { x: 0, y: 0 }`, and `settings.constraintIterations = 0`. Add a rope with `makeRope(world, { x: 200, y: 200 }, 2, 10, true, false)`, stretch the free particle's `position.y` by `+20`, sync its `previous` to its position, and call `stepWorld(world)`. Assert the stretched pair's constraint remains at distance 30 from its pinned partner (no correction with 0 iterations). Set `settings.constraintIterations = 1`, call `stepWorld(world)`, and assert the constraint length is within `1e-6` of its rest length 10, proving `settings.constraintIterations` drives the pass.
6. `check.mjs`, tearing boundary assertions after the existing tearing block (lines 207-241) and after `joined` is defined - create a fresh world with `settings.wind = { x: 0, y: 0 }`, `settings.stretchLimit = 5`, and zero-gravity kind overrides for cloth, soft and rope. Add two pinned-pinned two-particle ropes with `makeRope(world, origin, 2, 10, true, true)`: for the compressed pair, move the second particle 8 units toward the first so its length is 2 (rest 10), sync `previous`; for the stretched pair, move the second particle `+20` in y so its length is 30 (rest 10), sync `previous`. Call `stepWorld(world)` once. Assert the compressed pair's constraint is still in `world.constraints` and the stretched pair's constraint is gone, proving compression does not tear while a stretched pinned-pinned pair tears.
7. `check.mjs`, pinned wind assertion in the `windy` block (lines 158-175) - before the `stepWorld(windy)` call at line 170, add a two-particle rope pinned at its start with `makeRope(windy, { x: 600, y: 300 }, 2, 10, true, false)` and capture its pinned particle position. After the step, assert the pinned particle's x and y are unchanged while the existing `drifting` loop asserts the free rope particles moved along the wind.
8. `docs/cloth.md`, line 11 - qualify the pinned-particle statement to match the code: pinned particles are skipped by integration, the wall clamps, and constraint corrections of that endpoint, and a pointer grab in `world.grab` moves its target through `pullGrab` regardless of its `pinned` flag.
9. `docs/cloth.md`, line 39 - qualify the pin hold sentence: a pin holds a particle's position against integration, wall clamps and constraint corrections until an unpin, while a pointer grab in `world.grab` moves its target in `pullGrab` independently of the pin.
10. `docs/cloth.md`, line 45 - update the sentence listing what `check.mjs` checks to include per-kind gravity and damping overrides, the constraint iteration setting, the opening constraint count (221) and stretch at tick 600, pinned particles ignoring wind, and the tearing boundaries of a compressed pair and a stretched pair with both endpoints pinned. Keep the statement in present tense and current behavior only.

**Callers / wiring to update:**
- `check.mjs` - the single script can read all needed symbols from existing imports `makeClothPatch`, `makeRope`, `makeSoftBody`, `distance`, `createWorld`, `stepWorld`, and `applyEvent`; no new imports or exports.
- `docs/cloth.md:45` - the check description must list the extended `check.mjs` coverage so it stays accurate.

**Config / schema / migrations:**
- none.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `check.mjs` - changed: remove the dead soft-body assertion, drop the error-wording assertion, add damping, constraint-iteration, opening-count, tearing-boundary and pinned-wind checks.
- `docs/cloth.md` - changed: qualify pin wording against `pullGrab` and update the `check.mjs` description.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Change no product behavior and edit no `js/` module. In particular do not edit `js/world.js` (including `pullGrab`), `js/cloth.js`, `js/events.js`, `js/vec2.js`, `js/render.js`, `js/app.js` or `js/main.js`.
- Add no new test function, test file, assertion library or test framework; extend the single `check.mjs` script.
- Do not assert error-message wording anywhere; keep the unknown-event throw tested without matching its text.
- Do not implement the survey's observations, user-review items, deferred rendering/docs items or process notes. Do not edit `findings/survey-2026-12-20.md`.
- Keep `docs/cloth.md` prose current-behavior only, using the documentation style guide: no survey ids, plan references, history or backstory.
- Do not commit unrelated files or use `git commit -a`.

**Tests:**
- New/changed/deleted: `check.mjs` - no test functions added or deleted (0 new, 0 deleted); the script now contains the six coverage assertions and the two corrected assertions described in the build plan.
- Fast gate: `node check.mjs`; `node --check js/main.js`; `python3 -m py_compile serve.py`; `git diff --check`; re-read changed `check.mjs` and `docs/cloth.md`.
- Conditional gates: none. The page, a `js/` module, the stylesheet and the server do not change, so the browser-load gate is not required.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** not required - automated phase gates prove acceptance.

**Completion checklist (gate):**
- [ ] Gate level requirements for `standard` from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `check.mjs` has no dead soft-body endpoint re-check and no error-message wording assertion, while still throwing a failure if an unknown event type does not throw.
- [ ] `check.mjs` asserts per-kind damping override, `settings.constraintIterations` driving the pass, 221 opening constraints surviving 600 ticks, compressed and stretched pinned-pinned tearing boundaries, and a pinned particle ignoring wind.
- [ ] `docs/cloth.md` qualifies pin wording against `pullGrab` and its check description lists the new coverage; both edited prose passages follow the documentation style guide.
- [ ] Named tests pass (`node check.mjs` prints `ok`).
- [ ] Test budget respected (REPO-RULES §3a); receipt reports 0 test functions added and 0 deleted.
- [ ] Fast phase gate and justified affected conditional gates from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` §1 pass; no slow gate.
- [ ] No `js/` module changed and the named `docs/` page is updated in this change, none is stale or wrong, and none refers to a plan.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; acceptance test is `not required`.
- [ ] On passing evidence: compress this file into `phases/done/A4-survey-remediation-test-and-cloth-documentation-fixes.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session; the next row after A4 is the user-test phase (`UT`), so leave its row `ready` and report it without writing a phase document.

**Exit:** `check.mjs` passes with the dead and wording assertions corrected and the listed coverage assertions in place; `docs/cloth.md` matches `js/world.js` and `js/cloth.js` on pins and lists the actual check coverage; zero new test functions and no product module changed.
