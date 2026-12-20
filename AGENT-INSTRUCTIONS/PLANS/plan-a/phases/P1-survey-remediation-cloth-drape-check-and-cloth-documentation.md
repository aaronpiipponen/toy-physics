## Phase P1 - Survey remediation: cloth drape check and cloth documentation

**Status:** active.
**Depends on:** P1r (`phases/done/P1r-merged-check-script-and-opening-state-comment-contract.md`), A1, A2r, A4, A2, A3r, A3r2 and A3 (`phases/done/`), and the closing survey `AGENT-INSTRUCTIONS/PLANS/plan-a/findings/2026-12-21-closing-survey.md` findings 1 to 3 accepted for remediation.
**Scope:** the three in-scope fixes from closing-survey findings 1 to 3: strengthen the cloth drape block at `check.mjs:298-320` inside its existing bare `{ ... }` block so it starts from displaced opening cloth patches, proves real downward draping motion and settles within a stated `0.1 px` tolerance; correct `docs/cloth.md` to technical-page behavior wording, one-to-nine spelling, pixel units, the tear and wind behavior and the stated drape tolerance; correct the `createOpeningState` doc comment at `js/world.js:59`. No executable code in `js/world.js` changes, no other repository file changes, no new test function, top-level declaration, import or helper is added, and the check stays a single top-level script.
**Gate level:** standard - the headless check's behavior and permanent documentation change, with bounded runtime in the browser-free core and no security, data-access, schema or configuration change; targeted `check.mjs` plus the fast gate, the conditional browser-load gate and the changed-page reread prove the phase.
**Simplicity statement:** The phase reuses the opening cloth patches and existing imports, adds no synthetic cloth fixture, no test helper, no tolerance configuration key and no new test function, and changes no solver, tearing, integration or step-order code. It does not handle absent or malformed simulation settings, add legacy-format support or add defensive re-checks, and it deletes no code.

**Current state (verified):**
- Branch `plan-a` is at `dcb57328d8be498974272a1e2cf7727ec0ca299e` with a clean worktree; A1, A2r, A4, A2, A3r, A3r2, A3 and P1r are done, P1 is the sole `active` row, `SV` is planned, and `UT` and `REL` are ready.
- `check.mjs` is one top-level script of 321 lines with no test functions. Line 1 names the opening world state, ids, outlines, the grab pull, recorded events, cloth constraints, per-kind overrides, wind, soft-body loops, ropes, seeded placement, constraint tearing, runtime pinning and cloth drape. Lines 2 to 7 import `createRng` from `./js/rng.js`, `createWorld`, `stepWorld`, `SEED` from `./js/world.js`, `makeRope` from `./js/cloth.js`, `bodyOutline` from `./js/bodies.js`, `recordEvent`, `applyEvent` from `./js/events.js` and `distance` from `./js/vec2.js`. The top-level names are the shared names plus plan-a's A2/A3/P1 names recorded in the P1r contract (for example `snapshot`, `first`, `second`, `ids`, `rng`, `a`, `b`, `outline`, `grabbed`, `body`, `point`, `constraintCount`, `pinned`, `loose`, `unknownThrew`, `otherSeed`, `placed`, `loop`, `loopConstraints`, `visitedLoop`, `currentLoop`, `previousLoop`, `rope`, `ropeConstraints`, `loopTopStart`, `ropeTopStart`, `loopBottom`, `loopBottomStart`, `ropeBottomStart`, `pinnedParticle`, `pinnedStart`, `overridden`, `clothStart`, `clothAfter`, `windy`, `windParticle`, `windStartX`, `freeWorld`, `freeRope`, `freeStart`, `topWorld`, `topRope`, `topStart`, `bottomWorld`, `bottomRope`, `bottomStart`). A3's four bare `{ ... }` blocks at lines 231 to 297 and the pre-P1 cloth drape bare block at lines 298 to 320 add zero top-level declarations.
- The pre-P1 cloth drape block at `check.mjs:298-320` builds `createWorld(SEED, 960, 540)`, sets `drapeWorld.settings.wind = { x: 0, y: 0 }`, steps 600 ticks, filters the 208 cloth constraints, checks each cloth constraint length within `0.1` of `rest`, records settled positions, steps one more tick and checks each cloth particle moves no more than `0.1` in x or y. It starts from the opening grid already at rest lengths with the pinned top row, makes no sheared or lifted displacement, asserts no draping motion, states no tolerance comment, and passes with `gravityY = 0` or `constraintIterations = 0`.
- `js/cloth.js` exports `makeClothPatch(world, origin, columns, rows, spacing)`, `pinParticle`, `unpinParticle`, `solveClothConstraints(world, iterations)`, `makeSoftBodyLoop` and `makeRope`. `makeClothPatch` builds a 10 column by 6 row grid at spacing 28, pins the top row and sets each constraint `rest` to the initial neighbor distance, so all cloth constraints start at rest 28 px. `solveClothConstraints` removes a constraint in place only when endpoint distance exceeds `constraint.rest + world.settings.stretchLimit` (default 8 px), so compression never tears; it then runs `iterations` solve passes with pinned particles as fixed anchors and splits correction between two unpinned endpoints.
- Verified draped behavior on head `dcb5732`: lifting every unpinned cloth particle 12 px with `previous.y` set to the new `position.y` and `drapeWorld.settings.wind = { x: 0, y: 0 }` compresses only the top-row-adjacent constraints from 28 px to 16 px, leaves all 208 cloth constraints and 225 total constraints after 600 ticks, settles every cloth constraint within `0.018 px` of rest, moves every unpinned cloth particle downward by `12.018` to `12.047 px` with no horizontal motion, and leaves zero motion on the next tick. With `constraintIterations = 0` the same start leaves 188 cloth constraints and a maximum rest error of `28 px`, so the strengthened block fails a disabled solver (probe in `/tmp`, no repository file).
- `js/world.js` at lines 1 to 5 imports `createRng` from `./rng.js`, `makeClothPatch`, `makeRope`, `makeSoftBodyLoop`, `solveClothConstraints` from `./cloth.js`, and `makeFallingCircle`, `stepFallingBodies`, `wakeBody` from `./bodies.js`. `createWorld(seed, width, height)` at lines 33 to 57 keeps the settings `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: -200, y: 0 }, stretchLimit: 8 }`. `createOpeningState(world)` at lines 60 to 71 places two cloth patches at `{ x: 120, y: 60 }` and `{ x: 120, y: 260 }` and three falling circles at fixed positions, and draws the loop center and rope origin from `world.rng.next()`. Its line-59 doc comment reads `/** Populate a world with the seeded opening cloth patches, falling circles, soft-body loop and rope. */`, which is imprecise because only the loop and rope placement use the seed. `stepWorld(world)` at lines 157 to 168 runs `integrateParticles`, `pullGrab`, `stepFallingBodies`, `solveClothConstraints(world, world.settings.constraintIterations)`, `collideParticles` and `collideBodies` per substep. `createWorld`, `createOpeningState`, `stepWorld` and the other `js/world.js` executable code are unchanged by this phase.
- `docs/cloth.md` is a technical page of 56 lines that is factually accurate but has the following drift from the documentation style guide: line 7 writes `2 substeps` in prose; line 19 states `Wind has no per-kind override.`; line 28 writes `6 rows`, spacing without units and origins without pixel units; line 32 says `particle 0`; line 34 gives radius without a unit; line 40 writes `8 particles` and spacing without a unit; line 44 names `js/rng.js` and `world.rng.next()` and gives coordinate ranges without units; line 48 names `pinParticle` and `unpinParticle` in `js/cloth.js`; lines 54 to 56 name `world.constraints` and `world.grab`; and the page states no drape check tolerance. `docs/requirements.md` item 14 requires a headless check that drapes a cloth patch and verifies constraint lengths at their rest lengths within a stated tolerance. `docs/` holds only `docs/cloth.md` and `docs/requirements.md`; there is no `docs/bodies.md` and `docs-pass.md` is `None.`.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/plan-a/phases/done/P1r-merged-check-script-and-opening-state-comment-contract.md` - the frozen merged check, import, top-level-name, world doc-comment and P1 basis contract this phase implements.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-a-coding-done.md` - the shared design confirming P1's corrected `createOpeningState` doc wins, P1 updates `docs/cloth.md` only and keeps the strengthened drape block bare-scoped with zero new top-level declarations, imports, helpers or test functions.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/full-plan.md` - phase status table and binding design rules.
- `AGENT-INSTRUCTIONS/PLANS/plan-a/findings/2026-12-21-closing-survey.md` - findings 1 to 3 with the exact defects and decisions fixed here.
- `check.mjs` - line 1 header, imports at lines 2 to 7, existing assertions at lines 1 to 297 and the bare cloth drape block at lines 298 to 320.
- `js/cloth.js` - `makeClothPatch(world, origin, columns, rows, spacing)`, `solveClothConstraints(world, iterations)` tearing and solve behavior.
- `js/world.js` - imports, `createWorld` at lines 33 to 57, `createOpeningState` at lines 60 to 71 and the line-59 doc comment.
- `docs/cloth.md` - the page rewritten by this phase; `docs/requirements.md` - item 14 and the surrounding cloth requirements; `docs-pass.md` - `None.`.
- `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` - technical-page, content, number and unit rules applied to `docs/cloth.md` and the check comment.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - fast gate, browser-load gate trigger, port `8912` and the `toy-physics-serve` lock protocol.

**Build plan:**
1. `check.mjs`, lines 298 to 320 - replace only the body of the existing bare `{ ... }` cloth drape block before `console.log("ok")` with the following exact block. It uses only existing top-level imports and names (`createWorld`, `stepWorld`, `SEED`, `distance`); all new names (`drapeWorld`, `drapeCloth`, `drapeStart`, `clothConstraints`, `settledPositions`, loop variables) are block-scoped inside the existing bare block. It keeps the 208 cloth-constraint assertion, adds the `0.1 px` rest-length tolerance comment, lifts each unpinned cloth particle 12 px with its `previous.y` synchronized so it starts displaced and at rest velocity, asserts real downward draping motion of more than 10 px for every unpinned cloth particle, and keeps the next-tick settle check at `0.1 px`:

```js
{
  // Lift every unpinned cloth particle 12 px with wind set to zero. The patches drape back down and settle within a 0.1 px rest-length and next-tick tolerance.
  const drapeWorld = createWorld(SEED, 960, 540);
  drapeWorld.settings.wind = { x: 0, y: 0 };
  const drapeCloth = drapeWorld.particles.filter((particle) => particle.kind === "cloth");
  for (const particle of drapeCloth) {
    if (particle.pinned) continue;
    particle.position.y -= 12;
    particle.previous.y = particle.position.y;
  }
  const drapeStart = drapeCloth.map((particle) => ({ ...particle.position }));
  for (let tick = 0; tick < 600; tick += 1) stepWorld(drapeWorld);
  const clothConstraints = drapeWorld.constraints.filter(
    (constraint) => constraint.a.kind === "cloth" && constraint.b.kind === "cloth",
  );
  if (clothConstraints.length !== 208) throw new Error("opening cloth constraints are missing");
  for (const constraint of clothConstraints) {
    const length = distance(constraint.a.position, constraint.b.position);
    if (Math.abs(length - constraint.rest) > 0.1) {
      throw new Error("draped cloth constraint did not settle at its rest length");
    }
  }
  for (let index = 0; index < drapeCloth.length; index += 1) {
    if (drapeCloth[index].pinned) continue;
    if (!(drapeCloth[index].position.y > drapeStart[index].y + 10)) {
      throw new Error("draped cloth particle did not move down toward its rest position");
    }
  }
  const settledPositions = drapeCloth.map((particle) => ({ ...particle.position }));
  stepWorld(drapeWorld);
  for (let index = 0; index < drapeCloth.length; index += 1) {
    const movedX = Math.abs(drapeCloth[index].position.x - settledPositions[index].x);
    const movedY = Math.abs(drapeCloth[index].position.y - settledPositions[index].y);
    if (movedX > 0.1 || movedY > 0.1) throw new Error("draped cloth did not settle");
  }
}
```

   Do not change line 1, the imports, any other assertion or the other bare blocks. Do not add a top-level declaration, import, helper or test function.
2. `docs/cloth.md` - replace the page with the following exact text. It keeps the technical-page structure, spells out one to nine in prose, gives pixel units for spacing, radius and coordinate ranges, states wind and tearing behavior without absent-feature or internal-symbol wording, and states the drape check tolerance:

```markdown
# Cloth and soft bodies

The playground simulates particles connected by distance constraints as cloth patches, soft-body loops and ropes.

## Fixed-step simulation

The simulation advances in fixed ticks of 1/120 second with two substeps per tick. Each substep integrates the particles, pulls any grabbed target, steps the bodies, solves the constraints, and clamps particles and bodies inside the world walls.

Each particle has a unique integer id, a kind, a position, a previous position and a pinned flag. Verlet integration derives the particle velocity from the difference between its position and its previous position.

## World settings

| Setting | Default | Effect |
|---|---|---|
| `settings.gravityY` | 900 pixels per second squared | Accelerates every unpinned particle downward. |
| `settings.damping` | 0.99 | Scales an unpinned particle's velocity on each substep. |
| `settings.kinds` | `{}` | Maps a particle kind to optional `gravityY` and `damping` values that replace the world values for that kind. |
| `settings.constraintIterations` | 3 | Sets the number of constraint solve passes per substep. |
| `settings.wind` | `{ x: -200, y: 0 }` | An acceleration in pixels per second squared applied to every unpinned particle. |
| `settings.stretchLimit` | 8 pixels | The extension beyond a constraint rest length at which the constraint breaks. |

Unpinned particles clamp to the floor and the side walls. Pinned particles skip integration and wall clamps.

## Cloth patches

A cloth patch is a grid of `cloth` particles at a spacing with distance constraints between horizontal and vertical neighbors. Each constraint rest length is the initial neighbor distance, and the top row is pinned.

The opening world holds two cloth patches of 10 columns by six rows at a spacing of 28 pixels, with origins at x 120 pixels and y 60 pixels, and at x 120 pixels and y 260 pixels. Cloth placement is the same for every seed.

## Soft-body loops

A soft-body loop is a closed ring of `softbody` particles around a center at a radius, with the first particle at the top. One constraint joins each consecutive pair, including the last particle to the first, at a rest length equal to the initial chord length. The top particle can be pinned.

The opening world holds one loop of 10 particles at a radius of 24 pixels with its top particle pinned.

## Ropes

A rope is a vertical chain of `rope` particles downward from an origin at a spacing, with one constraint between each consecutive pair at a rest length equal to the spacing. The first end and the last end can each be pinned.

The opening world holds one rope of eight particles at a spacing of 10 pixels with the first particle pinned and the last particle free.

## Seeded placement

The world seed initializes the one seeded generator. The same seed reproduces tick-zero ids and positions. The opening loop center is placed between x 36 and 52 pixels and between y 432 and 448 pixels, and the opening rope origin is placed between x 90 and 110 pixels and between y 420 and 440 pixels. Loop and rope placement varies with the seed, while the cloth patches and the three falling circles sit at fixed positions.

## Pinning

Pinning marks a particle as pinned, so the particle holds its current position. In constraints a pinned particle acts as a fixed anchor. Runtime pin and unpin actions change that state, so an unpinned particle integrates again.

Runtime pin and unpin are recorded events of types `pin` and `unpin` that carry the target particle id and apply at their recorded tick. These events are the one pin path.

## Tearing

Every distance constraint breaks when the distance between its endpoints exceeds its rest length plus `settings.stretchLimit`, which defaults to 8 pixels. Tearing applies to extension only. Tearing runs at the start of every constraint solve, before the solve passes, and applies to every constraint of every kind and to constraints with pinned endpoints.

Tearing deletes a torn constraint from the world constraint list in place, and the order of the other constraints does not change. A torn constraint is not restored or reconnected, and its particles continue to simulate. The pointer grab is not a constraint, so tearing does not affect a grab.

## Cloth drape check

The headless check lifts every unpinned cloth particle 12 pixels with wind set to zero, steps the world 600 ticks, and requires every cloth constraint length to lie within 0.1 pixels of its rest length and every cloth particle to move no more than 0.1 pixels on the following tick. It also requires every unpinned cloth particle to move downward more than 10 pixels as the patches settle.
```
3. `js/world.js`, line 59 - replace the doc comment on `createOpeningState` with exactly `/** Populate a world with two fixed-position cloth patches, three fixed-position falling circles, and a seeded soft-body loop and rope. */`. Leave `createOpeningState`, `createWorld`, `stepWorld`, imports, settings, substep order and every other line unchanged.
4. `check.mjs`, `docs/cloth.md`, `js/world.js` - reread the three changed files against the exact text above, check the docs page for style-guide self-check items (no internal symbols or module paths, no dash or semicolon prose, one-to-nine spelled, units on values, no absent-feature phrasing, no plan or history wording), run the targeted check and fast gate, and run the affected conditional browser-load gate. No other file changes.

**Callers / wiring to update:**
- None. No function signature, export, import, event type, settings key, step order or caller changes. The new names in `check.mjs` stay inside the existing bare block and add zero top-level declarations.
- `docs/cloth.md` is the only documentation page changed; no page or index links to it by plan reference and no other file embeds its text.

**Config / schema / migrations:**
- None. No configuration key, default, schema, migration, generated file, dependency or storage key is added or changed.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `check.mjs` - changed: replace the bare-scoped cloth drape block with the lifted-start drape assertions and `0.1 px` tolerance comment; no top-level declarations, imports or test functions added.
- `docs/cloth.md` - changed: technical-page wording, one-to-nine spelling, pixel units, wind and tearing descriptions, and added cloth drape check tolerance section.
- `js/world.js` - changed: line-59 `createOpeningState` doc comment only; executable code unchanged.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not change any executable code, import, settings default or substep order in `js/world.js`; only its line-59 doc comment changes. Do not edit `js/cloth.js`, `js/bodies.js`, `js/vec2.js`, `js/events.js`, `js/render.js`, `js/main.js`, `js/app.js`, `index.html`, `style.css` or `serve.py`.
- Do not add a top-level declaration, import, helper or test function to `check.mjs`; keep the strengthened draping assertions inside the existing bare `{ ... }` block, keep `check.mjs` one top-level script with no test functions, and do not delete or weaken any existing assertion or change the other bare blocks.
- Do not revert the drape check to a static opening grid, drop the downward motion assertion, drop the 208-cloth-constraint assertion, or replace the stated `0.1 px` tolerance with unstated literals.
- Do not edit `docs/requirements.md`, `docs/bodies.md`, `README.md`, `docs-pass.md` (`None.`), any sibling plan worktree or any other plan file; `docs/cloth.md` is the only documentation page changed.
- Do not write history, plan identifiers or phase identifiers into `check.mjs`, `docs/cloth.md` or `js/world.js`. Keep the docs page a technical page: no internal symbol names or module paths, no absent-feature phrasing, one-to-nine spelled in prose, and pixel units where a value needs them.
- Do not add tests beyond the test-budget zero count: test functions added 0, deleted 0; the existing inline drape block is adapted, not replaced by a new function or fixture.
- Run the browser-load gate under the `toy-physics-serve` lock with your own server PID captured; stop only the server you started and confirm the port is free before releasing the lock. Never kill a listener you did not start.

**Tests:**
- New/changed/deleted: `check.mjs` - the inline bare cloth drape block at lines 298 to 320 is adapted in place (strengthened lifted-start drape assertions and tolerance comment); test functions added: 0, deleted: 0 (REPO-RULES §3a). No new test function is justified because the existing inline block covers requirement 14.
- Fast gate: `node check.mjs` prints `ok`; `for file in js/*.js check.mjs; do node --check "$file"; done` passes; `python3 -m py_compile serve.py` passes and its `__pycache__` is removed; `git diff --check` is clean; changed-file reread of `check.mjs`, `docs/cloth.md` and `js/world.js`; `git status --short` shows only the three touched files before commit and is clean after commit.
- Conditional gates:
  - Browser load: required because a `js/` module (`js/world.js`, doc comment only) changed. Serve the root on port `8912` from `AGENT-INSTRUCTIONS/LOCAL/user-test.json` with `python3 serve.py --port 8912` while holding the `toy-physics-serve` lock, capture the server PID with the `cd <worktree>` then `python3 serve.py --port 8912 > <log> 2>&1 & pid=$!` pattern from `gates.md`, open the page, confirm the counters move and zero console errors, and inspect screenshots at desktop width 1280x800 and phone width 390x844. If port `8912` still answers from a listener this session did not start, do not kill it; record its port and PID, start your own server on the next free port under the same lock and own-PID rules, and report it. Stop only your server after `kill "$pid"`, confirm the port no longer listens with `ss -ltn` or a failing `curl`, then release the lock.
  - Agent generation: not applicable - no agent files, model assignment or generator changed.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** not required.
- Not required - automated phase gates prove acceptance. The strengthened `node check.mjs` drape block, fast gate, changed-page reread and browser-load gate prove the remediation outcome.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a for `standard` are satisfied: targeted check, fast gate, affected browser-load gate and permanent docs updated in the same change.
- [ ] `check.mjs` line 1 is unchanged; the only check change is the existing bare cloth drape block, which starts from the 12 px lifted cloth particles, asserts downward motion above 10 px, settles cloth constraint lengths within `0.1 px` of rest after 600 ticks, keeps next-tick motion under `0.1 px`, keeps 208 cloth constraints and states the `0.1 px` tolerance in its comment; top-level declarations, imports, helpers and test functions added: 0.
- [ ] `docs/cloth.md` matches the exact text in the build plan, contains no internal symbol or module path names, spells one to nine in prose, gives pixel units, states wind behavior and the tear condition cleanly, states the `0.1 px` drape tolerance, and contains no plan or history wording.
- [ ] `js/world.js` line 59 matches the exact corrected doc comment and the rest of `js/world.js` is unchanged.
- [ ] Test budget respected (REPO-RULES §3a); test functions added: 0, deleted: 0; `check.mjs` stays one top-level script.
- [ ] Fast phase gate passes; the conditional browser-load gate passes with the server PID stopped and port free; no agent-generation or slow gate is required.
- [ ] Safety commit on branch `plan-a` includes only `check.mjs`, `docs/cloth.md` and `js/world.js`.
- [ ] Revision-bound verification receipt exists with base head `dcb57328d8be498974272a1e2cf7727ec0ca299e` and the tested head commit naming the three touched files; acceptance needs no separate evidence.
- [ ] On passing evidence: compress this file into `phases/done/P1-survey-remediation-cloth-drape-check-and-cloth-documentation.md` as the frozen contract only and flip the `full-plan.md` P1 row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: the next row is the user-test phase `UT`, so leave `UT` `ready` and report it without detailing a phase document; `REL` stays `ready`.

**Exit:** The requirement 14 cloth drape check starts from lifted opening cloth patches, proves downward draping motion and settles within the stated `0.1 px` tolerance inside the existing bare block with zero new top-level declarations, imports, helpers or test functions; `docs/cloth.md` follows the technical-page content, number and unit rules and states the tolerance; `js/world.js:59` carries the corrected opening-state doc comment with no executable change; gates are green, P1 is compressed to `phases/done/`, and `UT` is left `ready`.
