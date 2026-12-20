## Phase P1 - Survey remediation: cloth drape check and cloth documentation

**Status:** active.
**Depends on:** SV (`findings/2026-12-21-closing-survey.md`, findings 1 to 3 accepted for remediation) and completed A1, A2, A2r, A3 and the shared check/world contracts.
**Scope:** Only the in-scope closing-survey fixes: (1) strengthen the requirement 14 cloth drape block in `check.mjs` so it starts from the sheared opening cloth patches, proves real draping motion back to rest and states the `0.1 px` tolerance in its comment; (2) correct `docs/cloth.md` to technical-page style, behavior-level wording, units, spelled-out small counts, and the wind and tearing wording; (3) correct the `js/world.js` opening-state doc comment at line 59 so it names the fixed cloth patches and circles separately from the seeded loop and rope. No other finding, shared seam, file or behavior changes. The check remains inside the existing single `check.mjs` script with zero new top-level declarations, zero new imports and zero new test functions.
**Gate level:** standard - the phase changes a headless check's assertions, a permanent technical page and one source doc comment; there is no schema, security, data-access or deploy boundary, while the changed `js/` module still requires the browser-load conditional gate.
**Simplicity statement:** The phase adds no new worlds, helpers, imports, test functions, settings, defaults or simulation behavior. It does not handle hypothetical cloth shapes beyond the opening sheared cloth patches, does not add per-kind wind overrides, does not touch the shared grab or event seams, and deletes nothing from product code. Findings 4 to 13 and every other file remain untouched.

**Current state (verified):**
- `check.mjs:298-320` - the requirement 14 drape block is one bare `{ ... }` block before `console.log("ok")`. It builds `createWorld(SEED, 960, 540)`, sets `drapeWorld.settings.wind = { x: 0, y: 0 }`, steps 600 ticks, filters the 208 cloth constraints (`constraint.a.kind === "cloth" && constraint.b.kind === "cloth"`), asserts each endpoint distance is within `0.1` of `constraint.rest`, records settled positions, steps one more tick and asserts each cloth particle moves no more than `0.1` in x or y. The opening cloth starts at rest, so there is no displacement, no motion assertion, and the tolerance exists only as inline literals at `check.mjs:309` and `check.mjs:318`.
- `js/cloth.js:8-34` - `makeClothPatch(world, origin, columns, rows, spacing)` builds a row-major grid of `cloth` particles with `pinned: row === 0` and adds horizontal and vertical constraints whose `rest` is the initial neighbor distance.
- `js/cloth.js:51-87` - `solveClothConstraints(world, iterations)` removes every constraint whose endpoint distance exceeds `rest + world.settings.stretchLimit` before solving; `js/cloth.js:14` creates every particle with `previous` equal to `position`, and `js/world.js:43-50` sets default `gravityY: 900`, `damping: 0.99`, `constraintIterations: 3`, `kinds: {}`, `wind: { x: -200, y: 0 }` and `stretchLimit: 8`.
- `js/world.js:59` - the doc comment is exactly `/** Populate a world with the seeded opening cloth patches, falling circles, soft-body loop and rope. */`. The opening builder at `js/world.js:61-69` places two cloth patches at fixed origins `{ x: 120, y: 60 }` and `{ x: 120, y: 260 }` and three falling circles at fixed centers, while `loopCenter` and `ropeOrigin` come from four `world.rng.next()` calls.
- `docs/cloth.md:1-56` - the technical page has valid structure and accurate behavior, but names internal symbols and paths (`js/rng.js`, `world.rng.next()`, `pinParticle`, `unpinParticle`, `js/cloth.js`, `world.constraints`, `world.grab`), uses digits for small counts ("2 substeps", "6 rows", "8 particles"), omits pixel units for spacing, radius and coordinate ranges, states the absence of a per-kind wind override at line 19, and does not state the drape check's `0.1 px` tolerance.
- `docs/requirements.md:22` - item 14 requires a headless check that drapes a cloth patch and verifies the patch settles with constraint lengths at their rest lengths within a stated tolerance.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/plan-a/full-plan.md` - status table (P1 is the sole `active` row), binding design rules and carry-overs.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/findings/2026-12-21-closing-survey.md` - findings 1, 2 and 3 and the remediation boundary (only those findings; 4 and 5 are shared-seam no-change).
- `docs/requirements.md` - item 14 and the particle/cloth/soft-body/rope section, lines 7-22.
- `check.mjs` - file header, imports at lines 1-7, and the existing drape block at lines 298-320; `distance` is already imported at line 7 and `createWorld`, `stepWorld` and `SEED` at line 3.
- `js/cloth.js` - `makeClothPatch`, standard constraint solving and `solveClothConstraints` tearing condition.
- `js/world.js` - `createWorld`, `createOpeningState` (lines 55-71), default settings (lines 43-50) and the line 59 doc comment.
- `docs/cloth.md` - the full technical page that is being corrected.
- `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` and `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-WORKFLOW.md` - binding prose, code-comment and same-change documentation rules.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - fast gate, browser-load conditional gate, `toy-physics-serve` lock and port 8912.

**Build plan:**
1. `check.mjs:298-320`, existing cloth drape bare block - replace only the block body with the strengthened requirement 14 check. Keep the surrounding `{ ... }` block, reuse existing imports only, and add no top-level declarations, imports, helper functions or test functions.
   - Start with a new `createWorld(SEED, 960, 540)` world, set only `drapeWorld.settings.wind = { x: 0, y: 0 }`, and keep the default `gravityY` and `constraintIterations`.
   - Filter the cloth particles (`kind === "cloth"`, 120 particles in row-major order from the two 10-column by six-row patches) and capture each cloth particle's resting position before any displacement (`clothStart`).
   - Shear every unpinned cloth row sideways by `4` pixels per row: for each cloth particle index, compute `row = Math.floor(index / 10) % 6`; skip pinned row 0; add `row * 4` to `particle.position.x`; set `particle.previous.x` and `particle.previous.y` to the shifted `position.x` and `position.y` so the patches start displaced with zero velocity. The maximum shear is 20 pixels at row 5 and every initial constraint stays below `rest + 8` pixels (about 0.28 pixels maximum stretch), so no constraint tears at the displaced start. Capture the sheared positions (`sheared`).
   - Step the world wind-free for 600 ticks with `stepWorld(drapeWorld)`.
   - Filter surviving cloth constraints (`constraint.a.kind === "cloth" && constraint.b.kind === "cloth"`) and assert there are still 208 (none tore). For every cloth constraint assert `Math.abs(distance(a.position, b.position) - constraint.rest) <= 0.1`; this is the stated `0.1 px` rest-length tolerance.
   - Compute the maximum distance any cloth particle moved from its `sheared` position to its position at tick 600 and assert it is greater than `10` pixels (the deterministic value is about 19.95 pixels; a gravity-disabled world moves only about 1.4 pixels and fails). Compute the maximum distance any cloth particle is from its `clothStart` resting position at tick 600 and assert it is at most `0.1` pixels (the deterministic value is about 0.068 pixels; a gravity-disabled world stays about 19.85 pixels away and fails). These two assertions prove real draping motion from the sheared patches back to the hanging rest shape.
   - Capture the settled positions at tick 600, step one more tick with `stepWorld(drapeWorld)`, and assert every cloth particle moves no more than `0.1` pixels in x or y on that next tick.
   - Put a comment immediately above or at the start of the block stating the displaced/sheared setup, the values used (4 px per row, 600 ticks, more than 10 px of motion) and the `0.1 px` tolerance on constraint lengths, resting positions and next-tick motion. Use present-tense, plain comments with no plan or finding references. The required comment content is equivalent to: "The drape check shifts each unpinned cloth row 4 px sideways per row and steps 600 ticks with zero wind. It requires more than 10 px of motion, return within 0.1 px of the resting positions, every constraint length within 0.1 px of rest, and no cloth particle moving more than 0.1 px on the next tick."
   - Keep every error a thrown `Error` with a clear message at the failing assertion; no try/catch or silent fallback.
2. `docs/cloth.md` - update only this technical page to technical-page style and state the tolerance. Exact edits:
   - Line 7: change "2 substeps" to "two substeps".
   - Line 9: change "a pinned flag" to "a pinned state".
   - Line 19 (world settings table, `settings.wind` row): replace the effect with "An acceleration in pixels per second squared applied to every unpinned particle of every kind." Remove the sentence "Wind has no per-kind override."
   - Cloth patches, line 26: state the spacing has units: "at a spacing in pixels with distance constraints between horizontal and vertical neighbors."
   - Cloth patches, line 28: change "6 rows" to "six rows", give the spacing as "28 pixels", and state the origins in pixels without object-literal or symbol framing: "with origins at 120 pixels from the left and 60 pixels from the top, and at 120 pixels from the left and 260 pixels from the top."
   - Cloth patches, after line 28: add one short paragraph stating the check and its tolerance at behavior level and with no symbols or paths, equivalent to: "A headless check shears the two opening cloth patches sideways and steps the world with zero wind for 600 ticks. It verifies that the cloth moves more than 10 pixels as it drapes back to within 0.1 px of its resting positions, that every cloth constraint length is within 0.1 px of its rest length, and that no cloth particle moves more than 0.1 px on the next tick."
   - Soft-body loops, line 32: change "at a radius" to "at a radius in pixels"; line 34: change "at radius 24" to "at a radius of 24 pixels".
   - Ropes, line 38: change "at a spacing" to "at a spacing in pixels"; line 40: change "8 particles at spacing 10" to "eight particles at a spacing of 10 pixels".
   - Seeded placement, line 44: remove `js/rng.js` and `world.rng.next()`. Say the world seed seeds the one seeded generator, give the loop center ranges as x from 36 to 52 pixels and y from 432 to 448 pixels, and the rope origin ranges as x from 90 to 110 pixels and y from 420 to 440 pixels. Keep the statements that loop and rope placement vary with the seed and that the cloth patches and three falling circles sit at fixed positions.
   - Pinning, line 48: replace the whole line 48 paragraph with: "Pinning a particle holds it at its current position. In constraints a pinned particle acts as a fixed anchor. Runtime pin and unpin actions change a particle's pinned state, so runtime pinning holds it at its current position and runtime unpinning releases the particle so it integrates again." Remove `pinParticle`, `unpinParticle`, `js/cloth.js`, "sets its pinned flag" and "clears the flag". Keep the recorded `pin` and `unpin` events paragraph at line 50.
   - Tearing, line 54: remove `world.constraints` and state the condition behaviorally: "Every constraint breaks when the distance between its endpoints exceeds its rest length plus `settings.stretchLimit`, which defaults to 8 pixels." Keep that tearing tests extension only, never compression, and runs at the start of every constraint solve on every constraint kind and pinned endpoints.
   - Tearing, line 56: remove `world.constraints` and `world.grab`. Say tearing deletes a torn constraint from the world and the order of the other constraints does not change, that a torn constraint is never restored or reconnected and its particles continue to simulate, and that a pointer grab is not a constraint so tearing never affects it.
   - Keep the page's H1, heading order, first paragraph, settings keys, values and all other true statements unchanged. Add no new heading, no internal symbols, no module paths, no plan or finding references, no semicolon, no dash used as punctuation, and no absence phrasing. Keep one to nine spelled out in prose and digits for 10 or more and for values with units.
3. `js/world.js:59` - reword only that doc comment so it names the fixed-position cloth patches and falling circles and the seeded loop and rope. Replace the exact line with:
   ```js
   /**
    * Populate a world with two fixed-position cloth patches, three fixed-position falling circles, and
    * a seeded soft-body loop and rope.
    */
   ```
   Change no code, signature, other comment or behavior in `js/world.js`.
4. Run the tests and gates in the Tests section, commit the three owned files, and return the compact verification receipt.

**Callers / wiring to update:**
- `check.mjs:298-320` - only this existing bare block changes; its existing imports `distance` (line 7) and `createWorld`, `stepWorld`, `SEED` (line 3) suffice and must not change. No other block, top-level statement, import or `console.log("ok")` changes.
- `js/world.js:59` - comment-only update; no caller, signature, export, import, settings, step order or runtime path changes.
- `docs/cloth.md` - only the existing technical page sections above change; no heading is added or removed and no documentation index or incoming heading link points at this page. `docs/requirements.md` item 14 stays unchanged and already requires a stated tolerance.
- No shared-seam caller changes: `pullGrab`, `js/events.js`, `js/cloth.js`, `js/vec2.js`, `js/render.js` and all other `js/` modules remain untouched.

**Config / schema / migrations:**
- None. No configuration key, default, schema, migration or generated file is added or changed. Setting `settings.wind` to zero inside the check is local to that check world and does not change defaults.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `check.mjs` - changed: strengthen the existing bare-scoped cloth drape block and add its tolerance comment; zero new top-level declarations, imports or test functions.
- `docs/cloth.md` - changed: technical-page style, behavior-level wording without symbols or paths, units and spelled-out small counts, wind and tearing wording, and the stated `0.1 px` drape tolerance.
- `js/world.js` - changed: reword only the line 59 `createOpeningState` doc comment to distinguish fixed-position cloth patches and falling circles from the seeded loop and rope.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Only `check.mjs`, `docs/cloth.md` and the `js/world.js` line 59 doc comment may change. Do not change executable code in `js/world.js`, `js/vec2.js` or any other source file.
- Do not add any top-level declaration, import, helper function, test function or new file to `check.mjs`; the strengthened check stays inside the existing single bare `{ ... }` drape block. Do not weaken or remove any other check or assertion.
- Do not touch shared-seam functions or files (`pullGrab`, `js/events.js`, `js/vec2.js`), findings 4 to 13, or the other survey notes and `docs/requirements.md`/`README.md`.
- The drape check must start from the sheared opening cloth patches, keep default gravity and three constraint iterations, and include the more than 10 px motion and at most 0.1 px return assertions. This design rejects a gravity-disabled world (about 1.4 px motion and 19.85 px offset), and the 208-constraint count rejects zero iterations (constraints tear). Use the stated `0.1 px` tolerance consistently in the check comment, `check.mjs` assertions and `docs/cloth.md`.
- `docs/cloth.md` is a technical page: use only settings keys, settings values and plain behavior descriptions. Never name `js/rng.js`, `world.rng.next()`, `pinParticle`, `unpinParticle`, `js/cloth.js`, `world.constraints`, `world.grab` or other internal symbols and module paths. Do not state a missing feature or absence such as "Wind has no per-kind override." Spell out one to nine in prose, use digits for 10 and above and for values with units, and put a space between a value and its unit.
- Permanent files and code comments carry no plan ids, finding numbers, survey narration, dates, author names or history. Follow `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` in the check comment, the `js/world.js` doc comment and `docs/cloth.md` (present tense, no semicolons, no dashes used as punctuation, no filler).
- Do not add tests beyond the REPO-RULES §3a cap. This phase adds zero new test functions; the existing drape block is adapted in place. Test functions added: 0, deleted: 0.

**Tests:**
- New/changed/deleted: `check.mjs` - existing bare-scoped cloth drape block (no new test function): shear the opening unpinned cloth rows 4 px per row across both patches, step 600 wind-free ticks with default gravity and three constraint iterations, assert 208 cloth constraints hold, every cloth constraint length is within 0.1 px of rest, maximum cloth motion from the sheared positions is more than 10 px, the cloth patches return within 0.1 px of their resting positions, and next-tick per-particle movement is within 0.1 px. Existing check behavior and other assertions are unchanged. Test functions added: 0, deleted: 0.
- Fast gate: `node check.mjs` must print `ok`; `node --check` on every `js/*.js` file and `check.mjs` (for example `for file in js/*.js check.mjs; do node --check "$file"; done`); `python3 -m py_compile serve.py`; `git diff --check`; plus a changed-file reread of `docs/cloth.md`, the strengthened `check.mjs` block/comment and the `js/world.js:59` doc comment for style, links/paths, units and no symbol or history references.
- Conditional gates: Browser load - required because the `js/` module `js/world.js` changes (comment only). Serve the root on port 8912 from the plan worktree while holding the `toy-physics-serve` lock, start the server with its own PID captured as `AGENT-INSTRUCTIONS/LOCAL/gates.md` requires, load the page at desktop width and phone width, confirm the counters move (`138` particles, `225` constraints), confirm zero console errors, inspect the screenshots, then kill only the server PID started in this session, confirm port 8912 no longer listens, and release the lock. Agent generation gate is not applicable because no `instructions/SUBAGENTS/` file, model assignment or generator changes.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** not required.
- Not required - automated phase gates prove acceptance. The strengthened `node check.mjs` drape block proves the requirement 14 behavior, and the browser-load conditional gate proves the page still loads with no console errors after the `js/world.js` comment-only change.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a for `standard` are satisfied.
- [ ] `check.mjs:298-320` is the strengthened sheared-cloth drape block with the `0.1 px` tolerance stated in its comment; `node check.mjs` prints `ok`; the block keeps default gravity and constraint iterations (only `settings.wind` is zeroed), and asserts more than 10 px of draping motion, return within 0.1 px of resting positions, all 208 cloth constraint lengths within 0.1 px of rest, and next-tick motion within 0.1 px.
- [ ] `docs/cloth.md` is updated in this change, states the `0.1 px` tolerance, uses no internal symbols or module paths, spells out one to nine, carries pixel units for spacing/radius/coordinates, states wind and tearing behavior without absence phrasing, and refers to no plan or finding.
- [ ] `js/world.js:59` doc comment names the fixed-position cloth patches and falling circles and the seeded loop and rope; no executable `js/world.js` code changed.
- [ ] Test budget respected (REPO-RULES §3a); test functions added: 0, deleted: 0; the receipt reports those counts.
- [ ] Fast phase gate and the browser-load conditional gate from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` §1 pass; no slow gate exists.
- [ ] Only the three files in `Touched files` are changed; no shared seam, other finding, config key, schema or unrelated test/docs file changed.
- [ ] Safety commit on branch `plan-a`; revision-bound verification receipt exists naming the base and tested head.
- [ ] On passing evidence: compress this file into `phases/done/P1-survey-remediation-cloth-drape-check-and-cloth-documentation.md` (frozen contract only) and flip the `full-plan.md` P1 status row to `done`.
- [ ] `REVIEW AND ADVANCE` leaves the `UT` row `ready` and reports it, because the user-test phase has no phase document and is not detailed.

**Exit:** The requirement 14 drape check starts from the sheared opening cloth patches, proves real draping motion back to hanging rest and settles within the stated `0.1 px` tolerance, `docs/cloth.md` is a compliant technical page with the tolerance stated, the `js/world.js:59` doc comment distinguishes fixed cloth patches and circles from the seeded loop and rope, all gates pass, and P1 is compressed to its frozen contract under `phases/done/`.
