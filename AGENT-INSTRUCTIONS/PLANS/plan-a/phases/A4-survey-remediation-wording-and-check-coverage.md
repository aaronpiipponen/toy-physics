## Phase A4 - Survey remediation: wording and check coverage

**Status:** active.
**Depends on:** A3 (done), SVr (done). Frozen contracts: A1, A2, A2r, A3, A3r, SVr in `phases/done/`.
**Scope:** Exactly the small-fix list in `findings/survey-2026-12-16.md` section "Findings for remediation": the `js/cloth.js` header wording, the `docs/cloth.md` per-kind overrides default, and four added assertions in `check.mjs` inside the A2r region. No behaviour change. The survey's user-review items are accepted as built and are not in this phase.
**Gate level:** minimal - comment and documentation wording plus added assertions in the headless check script only. No product runtime behaviour, config, schema or UI changes.
**Simplicity statement:** No new helpers, test functions, cases or machinery. Each added assertion is one focused block in the existing `check.mjs` style, building its own world through `createWorld(SEED, 960, 540)` except the opening count, which reads `first` beside the existing kind-count assertions. Nothing is deleted except the incorrect header wording.

**Current state (verified):**
- `js/cloth.js:4` - doc comment on `makeClothPatch(world, origin, columns, rows, spacing)` reads "Append a pinned grid of particles to the world and return its particles." The body at line 11 stamps `pinned: row === 0`, so only the top row is pinned.
- `docs/cloth.md:31` - the per-kind overrides paragraph states that integration reads the override when present and the world value otherwise. It never states the default. `js/world.js:23` sets `kinds: {}` in `createWorld` settings.
- `check.mjs:38-41` - the A2r region begins with three comment lines declaring the blocks after the replay loop independent and merge-ready. The frozen A2r contract (`phases/done/A2r-check-script-blocks-independent.md`) covers the blocks after the replay loop, each reading only the opening worlds it captures or builds.
- `check.mjs:59-73` - soft count 10, rope count 8, pinned rope count 1 and constraint count 188 are asserted on `first`. No assertion states the total opening particle count. The opening scene in `js/world.js:35-38` builds 60 cloth particles (10 by 6), 40 cloth particles (8 by 5), 10 soft particles and 8 rope particles, totalling 118.
- `check.mjs:98-112` - the gravity override block sets `kinds = { cloth: { gravityY: 0 } }` and `windX = 0`. No assertion exercises a per-kind damping override, although `js/world.js:50` reads `override?.damping ?? world.settings.damping` (requirement 4).
- `js/world.js:62-78` - `collideParticles` clamps particle position and previous to the floor (`y` against `world.height`) and to both side walls (`x` against 0 and `world.width`), skipping pinned particles (requirement 11). The 600-tick replay in `check.mjs:19-22` exercises the clamps without asserting them in isolation.
- `js/world.js:52` - `windStep` is `world.settings.windX * dt * dt`, added to every free particle at line 57 (requirement 10). The replay exercises the default `windX` of 120, and the only wind assertion sets `windX` to 0.
- `check.mjs:144` - the file ends with the single final line `console.log("ok");`.

**Read first (do not invent):**
- `js/cloth.js` - `makeClothPatch(world, origin, columns, rows, spacing)` at line 5 and the `pinned: row === 0` stamp at line 11. No signature change.
- `js/world.js` - `createWorld(seed, width, height)` settings at line 23 (`kinds: {}`), `integrateParticles` damping, gravity and wind reads at lines 49-58, and `collideParticles` at lines 62-78. Read only. This phase changes no line in this file.
- `docs/cloth.md` - line 31 paragraph and the settings table at lines 23-29.
- `check.mjs` - the A2r region comment at lines 38-40, the count assertions at lines 59-73, the gravity override block at lines 98-112, the torn and pin blocks at lines 113-143, and the final `console.log("ok");` at line 144.
- `findings/survey-2026-12-16.md` - the accepted small-fix list at lines 28-44. The user-review items at lines 46-76 and the release-merge assignments at lines 78-88 are out of scope.
- `docs/requirements.md` - item 4 (per-kind damping), item 10 (wind), item 11 (floor and side walls).

**Build plan:**

1. `js/cloth.js`, doc comment on `makeClothPatch` - replace line 4 with:
   `/** Append a grid of particles to the world, pinning the top row, and return its particles. */`
   No code line changes. The signature `makeClothPatch(world, origin, columns, rows, spacing)` is unchanged.
2. `docs/cloth.md`, line 31 - append one sentence to the per-kind overrides paragraph: "The `kinds` setting is an empty object by default, so integration reads the world gravity and damping values until an override entry is present for a kind." No other line changes.
3. `check.mjs`, opening count - immediately after the constraint-count assertion (after line 73), beside the existing kind-count assertions reading `first`, add:
   ```js
   if (first.particles.length !== 118) {
     throw new Error(`opening particle count ${first.particles.length} differs from expected count 118`);
   }
   ```
4. `check.mjs`, damping override (requirement 4) - immediately after the gravity override block (after line 112) and before the torn block, add a braced block building its own world. A free cloth particle rests at its position with a 10 pixel initial offset in `previous`. With per-kind `gravityY` 0, `damping` 0 and `windX` 0, one `stepWorld` leaves the position unchanged. The cloth patch sits at rest lengths, so the solver moves nothing, and a damping override of 0 read through a fallback that treats 0 as absent would move the particle by about 10 pixels and fail the assertion:
   ```js
   {
     const dampingWorld = createWorld(SEED, 960, 540);
     dampingWorld.settings.kinds = { cloth: { gravityY: 0, damping: 0 } };
     dampingWorld.settings.windX = 0;
     const dampingTarget = dampingWorld.particles.find((particle) => particle.kind === "cloth" && particle.pinned === false);
     const dampingX = dampingTarget.position.x;
     const dampingY = dampingTarget.position.y;
     dampingTarget.previous.x = dampingX - 10;
     dampingTarget.previous.y = dampingY;
     stepWorld(dampingWorld);
     if (dampingTarget.position.x !== dampingX || dampingTarget.position.y !== dampingY) {
       throw new Error(`cloth particle with a zero damping override moved from ${dampingX}, ${dampingY} to ${dampingTarget.position.x}, ${dampingTarget.position.y}`);
     }
   }
   ```
5. `check.mjs`, positive wind (requirement 10) - after the damping block, add a braced block building its own world. Gravity is zeroed at world level and `windX` is set to the positive default value 120. The chosen free particle has its constraints removed, following the isolation approach of the torn block at lines 113-127, so the constraint solver cannot move it. One `stepWorld` moves its `position.x` past its recorded start:
   ```js
   {
     const windWorld = createWorld(SEED, 960, 540);
     windWorld.settings.gravityY = 0;
     windWorld.settings.windX = 120;
     const windTarget = windWorld.particles.find((particle) => particle.pinned === false);
     windWorld.constraints = windWorld.constraints.filter((constraint) => constraint.a !== windTarget && constraint.b !== windTarget);
     const windXBefore = windTarget.position.x;
     stepWorld(windWorld);
     if (!(windTarget.position.x > windXBefore)) {
       throw new Error(`free particle position.x ${windTarget.position.x} did not pass wind start ${windXBefore} under positive windX 120`);
     }
   }
   ```
6. `check.mjs`, isolated wall clamps (requirement 11) - after the wind block, add a braced block building its own world. The chosen free particle has its constraints removed for isolation, and `windX` is zeroed so a later substep cannot move the particle off a clamped wall. The particle then sits beyond the right wall and the floor with `previous` equal to `position`, so velocity is zero. One `stepWorld` clamps position and previous to `world.width` and `world.height`. The same block then places the particle beyond the left wall at interior height and asserts the clamp to 0:
   ```js
   {
     const clampWorld = createWorld(SEED, 960, 540);
     clampWorld.settings.windX = 0;
     const clampTarget = clampWorld.particles.find((particle) => particle.pinned === false);
     clampWorld.constraints = clampWorld.constraints.filter((constraint) => constraint.a !== clampTarget && constraint.b !== clampTarget);
     clampTarget.position.x = clampWorld.width + 50;
     clampTarget.position.y = clampWorld.height + 50;
     clampTarget.previous.x = clampTarget.position.x;
     clampTarget.previous.y = clampTarget.position.y;
     stepWorld(clampWorld);
     if (clampTarget.position.x !== clampWorld.width || clampTarget.position.y !== clampWorld.height || clampTarget.previous.x !== clampWorld.width || clampTarget.previous.y !== clampWorld.height) {
       throw new Error(`particle beyond the right wall and floor clamped to ${clampTarget.position.x}, ${clampTarget.position.y} differs from expected ${clampWorld.width}, ${clampWorld.height}`);
     }
     clampTarget.position.x = -50;
     clampTarget.position.y = 100;
     clampTarget.previous.x = clampTarget.position.x;
     clampTarget.previous.y = clampTarget.position.y;
     stepWorld(clampWorld);
     if (clampTarget.position.x !== 0 || clampTarget.previous.x !== 0) {
       throw new Error(`particle beyond the left wall clamped to ${clampTarget.position.x} differs from expected 0`);
     }
   }
   ```
   All four additions sit after the A2r region comment at lines 38-40 and before the final line. No existing assertion, import or block changes. The last line stays exactly `console.log("ok");`, with no other `console.log` added.

**Callers / wiring to update:**
- None. `makeClothPatch` keeps its signature and behaviour, so the callers in `createOpeningState` (`js/world.js:35-36`) are unchanged. `check.mjs` imports stay as they are at lines 2-5. No route, wiring, config or migration changes.

**Config / schema / migrations:**
- None. No configuration key is added. The `kinds` setting gains only its documented default in prose, matching the existing `kinds: {}` at `js/world.js:23`.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/cloth.js` - changed: doc comment on `makeClothPatch` states the top row pin only
- `docs/cloth.md` - changed: per-kind overrides paragraph states `kinds` is an empty object by default
- `check.mjs` - changed: four assertions added inside the A2r region (opening count 118, damping override, positive wind, isolated wall clamps)
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT change any behaviour in `js/world.js`, `js/cloth.js` code lines, or any other `js/` module. The `cloth.js` edit is comment text only.
- MUST NOT add a test function, helper, import or extra `console.log`. The four assertions extend the existing script blocks in place, and one final `console.log("ok");` closes the file.
- MUST NOT place any added block outside the A2r region, before the region comment at line 38 or after the final `console.log` line. Each new braced block builds its own world and keeps its own internal order, per the frozen A2r contract.
- MUST NOT touch the survey's user-review items (seeded placement wording, rope end pinning as built, soft-body chords, runtime pin callers, hand-built world guards) or the release-merge assignments. Those stay accepted as built or wait for the release.
- MUST NOT edit `docs/requirements.md`. Requirement items 4, 10 and 11 already state the asserted behaviour.
- No plan ids, survey references or history in `js/cloth.js` comments or `docs/cloth.md` prose. Both edits state present behaviour only.

**Tests:**
- New/changed/deleted: `check.mjs` - no new test functions (the script has no test functions) and none deleted. Four assertion blocks added inside the existing A2r region: opening particle count 118, per-kind damping override of 0 (requirement 4), positive wind movement under `windX` 120 (requirement 10), and isolated right wall, floor and left wall clamps (requirement 11). Test budget (REPO-RULES §3a): 0 new test functions, 0 deleted.
- Fast gate: `node check.mjs` (prints `ok`), `node --check js/cloth.js`, `python3 -m py_compile serve.py`, `git diff --check`. Re-read the changed `js/cloth.js` header, the `docs/cloth.md` paragraph and the added `check.mjs` blocks against source.
- Conditional gates: none. The browser-load gate is not triggered because the only `js/` change is a comment and no page, stylesheet or server file changes. The agent-generation gate is not triggered.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** not required - automated phase gates prove acceptance. `node check.mjs` running to `ok` executes every added assertion, and the re-read confirms the two wording edits match the code at `js/cloth.js:11` and `js/world.js:23`.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `js/cloth.js` doc comment on `makeClothPatch` states the top row pin, with no code line changed and the signature unchanged.
- [ ] `docs/cloth.md` per-kind overrides paragraph states `kinds` is an empty object by default.
- [ ] `check.mjs` asserts the opening particle count 118, a zero per-kind damping override, positive wind movement, and isolated right wall, floor and left wall clamps, all inside the A2r region.
- [ ] No existing assertion, import or block changed, and exactly one final `console.log("ok");` remains the last line.
- [ ] Named tests pass.
- [ ] Test budget respected (REPO-RULES §3a): 0 new test functions, 0 deleted; receipt reports functions added and deleted. Any line counts are observations, not gates.
- [ ] Fast phase gate and justified affected conditional gates from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` §1 pass; slow gates ran once by named owner.
- [ ] The named `docs/` pages are updated in this change, none is stale or wrong, and none refers to a plan.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence only when separate acceptance was required.
- [ ] On passing evidence: compress this file into `phases/done/A4-survey-remediation-wording-and-check-coverage.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** The cloth.js header names the top row pin, `docs/cloth.md` states the empty `kinds` default, `check.mjs` asserts the 118 opening count, the damping override, positive wind and the wall clamps inside the A2r region, and `node check.mjs` prints `ok` with no behaviour change.
