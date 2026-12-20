## Phase A5 - User-review remediation: unpin releases particles at rest

**Status:** active.
**Depends on:** A4 (done).
**Scope:** Change `unpinParticle` in `js/cloth.js` so an unpinned particle starts its next step from rest, extend the single `check.mjs` script to prove a moving pinned particle starts from rest after unpin, and update `docs/cloth.md` to state the release behavior. No other product behavior changes, no other files change, and `pinParticle`, the particle makers, `world.grab` and shared `js/vec2.js` are untouched.
**Gate level:** standard - one bounded runtime behavior change in a single function, one headless script extension and one documentation page, with no schema, data, migration or trust-boundary risk.
**Simplicity statement:** The phase changes only `unpinParticle` and leaves every other pin path, maker and integration rule untouched. It adds no configuration, no second unpin path, no velocity field and no defensive guards: a particle released at rest is expressed by the existing `position` and `previous` pair. No legacy or defensive code is deleted.

**Current state (verified):**
- `js/cloth.js` - `unpinParticle(world, particle)` at lines 87-90 sets `particle.pinned = false` and leaves `particle.previous` at its last value. While pinned, `integrateParticles` skips the particle, so a particle pinned while moving keeps a `previous` position behind its held `position`; after unpin the next step reads that stale difference as velocity.
- `js/cloth.js` - `pinParticle(world, particle)` at lines 82-85 sets `particle.pinned = true`. `js/events.js` `applyEvent` (lines 19-30) routes `"pin"` and `"unpin"` events to `pinParticle` and `unpinParticle` by `targetId`, so fixing `unpinParticle` covers live input, replay and direct calls.
- `js/world.js` - `integrateParticles` (lines 70-86) skips pinned particles, computes velocity as `(position - previous) * damping`, copies `position` into `previous`, and adds `vx`, `vy`, wind and gravity. `collideParticles` (lines 111-126) and `solveClothConstraints` (lines 96-125 of `js/cloth.js`) skip pinned endpoints and leave pinned particles at their position.
- `check.mjs` - a single top-level script with no test functions. Its pin loop at lines 310-328 checks pin and unpin of a particle of every kind, and release from rest on unpin is not checked.
- `docs/cloth.md` - the Pinning section at line 39 describes `pinParticle` and `unpinParticle` as toggling `particle.pinned` and does not state the release behavior. Line 45 describes the `check.mjs` coverage without release from rest.

**Read first (do not invent):**
- `js/cloth.js` - `unpinParticle(world, particle)` and the doc comments on `pinParticle` and `unpinParticle`; the particle shape `{ id, kind, position, previous, pinned }` from `makeClothPatch`, `makeSoftBody` and `makeRope`.
- `js/world.js` - `integrateParticles(world, dt)`, which reads `position - previous` as velocity and skips pinned particles.
- `js/events.js` - `applyEvent(world, event)` and `recordEvent(world, event)`, which are the runtime pin/unpin path.
- `check.mjs` - the script structure, the imports at lines 4-9 (`makeRope` is already imported), the existing pin loop at lines 310-328, and the `releaseWorld` names must not collide with existing `const` names (the script already declares `pinned`, `pinWorld`, `target`, `held`, `drape`, `drapePatch` and others).
- `docs/cloth.md` - the Pinning section and the opening-scene/check description.
- `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` - rules for the edited prose.

**Build plan:**
1. `js/cloth.js`, `unpinParticle(world, particle)` (lines 87-90) - keep the signature unchanged. Before -> after body:
   - Before: `particle.pinned = false;`
   - After:
     ```js
     particle.pinned = false;
     particle.previous = { ...particle.position };
     ```
     The spread creates a new object copying `position.x` and `position.y`, so `previous` and `position` remain separate objects and the next `integrateParticles` substep reads zero velocity. Do not alias `particle.previous = particle.position`.
   - Update its doc comment to state the release behavior, for example: `/** Unpin a particle so the step integrates it again from rest by copying its current position into \`previous\`. The world is the seam runtime tools pass. */`
   - Leave `pinParticle` unchanged.
2. `check.mjs` - extend the single script and add no function or test function. Insert a release-from-rest block between the pin/unpin loop (after line 328) and the drape world (line 330), using `makeRope`, `createWorld`, `stepWorld`, `recordEvent` and `applyEvent` already imported. Use fresh `const` names that do not collide with earlier declarations:
   ```js
   const releaseWorld = createWorld(SEED, 960, 540);
   releaseWorld.settings.gravityY = 0;
   releaseWorld.settings.wind = { x: 0, y: 0 };
   const released = makeRope(releaseWorld, { x: 500, y: 200 }, 1, 10)[0];
   released.previous = { x: released.position.x - 10, y: released.position.y };
   const beforeMove = { ...released.position };
   stepWorld(releaseWorld);
   if (released.position.x === beforeMove.x) throw new Error("the rope particle did not move before pinning");
   recordEvent(releaseWorld, { type: "pin", targetId: released.id });
   if (!released.pinned) throw new Error("the pin event did not pin the moving rope particle");
   const pinHold = { ...released.position };
   for (let tick = 0; tick < 5; tick += 1) stepWorld(releaseWorld);
   if (released.position.x !== pinHold.x || released.position.y !== pinHold.y) {
     throw new Error("the pinned moving rope particle did not hold its position");
   }
   if (released.previous.x === released.position.x && released.previous.y === released.position.y) {
     throw new Error("the pinned rope particle does not retain its pre-pin previous position");
   }
   applyEvent(releaseWorld, { tick: releaseWorld.tick, type: "unpin", targetId: released.id });
   if (released.pinned) throw new Error("the unpin event did not unpin the rope particle");
   if (
     released.previous === released.position ||
     released.previous.x !== released.position.x ||
     released.previous.y !== released.position.y
   ) {
     throw new Error("unpin did not copy the current position into previous");
   }
   stepWorld(releaseWorld);
   if (released.position.x !== pinHold.x || released.position.y !== pinHold.y) {
     throw new Error("the unpinned rope particle did not start from rest");
   }
   ```
   This uses a single free rope particle with zero gravity and wind: it moves under its pre-set displacement, is pinned through `recordEvent`, holds through pinned steps while `previous` stays stale, is unpinned through `applyEvent`, and then must not move on the next step once `previous` equals `position`. `makeRope(world, origin, 1, 10)` adds no constraint and returns an unpinned particle. Keep the existing pin/unpin-of-every-kind loop and all other checks unchanged.
   - Update the header comment lines 1-3 so the listed coverage includes release from rest on unpin, for example replacing "pin and unpin of every particle kind, and a draped cloth settle" with "pin and unpin of every particle kind, release from rest on unpin, and a draped cloth settle".
3. `docs/cloth.md`, Pinning section (line 39) - update the paragraph to state that `unpinParticle(world, particle)` sets `particle.pinned` to false and copies `particle.position` into `particle.previous`, so the next step starts the particle from rest. Keep the recorded-event sentence, the pin-holds-against-integration/wall-clamps/constraint-corrections sentence and the pointer-grab sentence intact and accurate. Keep to the documentation style guide: present tense, no semicolons or em dashes, no history or plan names.
4. `docs/cloth.md`, opening scene and check section (line 45) - extend the `check.mjs` description to include release from rest when a moving pinned particle is unpinned, matching the assertion added in step 2.

**Callers / wiring to update:**
- `js/events.js:24-26` - `applyEvent` `"unpin"` case already calls `unpinParticle`; no edit required, and the check exercises it through `applyEvent`.
- `js/world.js:60` - `createOpeningState` calls `pinParticle`; untouched.
- `js/world.js` - no integration change; `integrateParticles` already reads `position - previous` and `unpinParticle` now makes the difference zero at release.
- No other caller of `unpinParticle` exists in the tree; direct calls and recorded events both use the same function.

**Config / schema / migrations:**
- None. No settings key, scenario field or saved-scenario format changes; `position` and `previous` keep their existing shape.
- Retained records and their named consumer/owner: none added.

**Touched files:**
<!-- touched-files:start -->
- `js/cloth.js` - changed: `unpinParticle` copies `position` into a new `previous` object and its doc comment states release from rest
- `check.mjs` - changed: adds the moving-pinned-particle release-from-rest assertions to the single script and updates its header coverage list
- `docs/cloth.md` - changed: Pinning section states the unpin release behavior and the check description lists release from rest
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not change `pinParticle`, `makeClothPatch`, `makeSoftBody`, `makeRope`, `solveClothConstraints`, `js/world.js`, `js/events.js`, `js/vec2.js` or any file outside the touched files list.
- Do not add a second pin or unpin path, helper or velocity field; `unpinParticle` remains the single runtime unpin function and recorded events continue to call it.
- Do not assign `particle.previous = particle.position`; `previous` must be a new copy object.
- Do not add a test function or new test file; `check.mjs` stays one script with zero new test functions and the added checks use plain `if (...) throw new Error(...)` assertions.
- Do not weaken or delete existing checks in `check.mjs`.
- Do not write plan or phase identifiers, history narration or review commentary into `docs/cloth.md` or code comments; prose obeys `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md`.
- Do not commit to `main`; work on branch `plan-a` in the plan worktree. Plan files stay out of git commits from the worktree.

**Tests:**
- New/changed/deleted: `check.mjs` - no test functions (single script, 0 new test functions): adds the moving pinned particle release-from-rest assertions between the pin/unpin loop and the drape check, and keeps every existing assertion unchanged. This stays within REPO-RULES §3a because it adapts the existing script and adds no test function.
- Fast gate: `node check.mjs`; `node --check js/cloth.js`; `python3 -m py_compile serve.py`; `git diff --check`.
- Conditional gates: Browser load gate is required because `js/cloth.js` changed. Run it once from the worktree on the port `8911` from `AGENT-INSTRUCTIONS/LOCAL/user-test.json`: take the `toy-physics-serve` lock, start `python3 serve.py --port 8911` with its own PID captured as `AGENT-INSTRUCTIONS/LOCAL/gates.md` states, open the page, confirm the counters move, confirm zero console errors, inspect a screenshot at desktop width and at phone width, then stop only the server PID this session started while holding the lock, confirm the port no longer listens with `ss -ltn` or a failing `curl`, and release the lock.
- Slow gate: none; browser load finishes within the normal fast run.

**Acceptance test:**
- **Executor:** not required.
- Not required - automated phase gates prove acceptance. `node check.mjs` prints `ok` with the release-from-rest assertion in place, the fast gate passes, and the browser load gate shows the page loading and animating with zero console errors at desktop and phone widths.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `unpinParticle` in `js/cloth.js` sets `particle.pinned = false` and assigns `particle.previous = { ...particle.position }`; `pinParticle` and every maker are unchanged.
- [ ] `check.mjs` proves a moving pinned particle starts from rest after unpin through the recorded-event path and still prints `ok`; no test function was added.
- [ ] `docs/cloth.md` states the unpin release behavior and the check coverage accurately; no plan or phase identifier appears in it.
- [ ] Only the three touched files changed.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports 0 functions added and 0 deleted.
- [ ] Fast phase gate and the browser load conditional gate from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` §1 pass; server stopped by its captured PID, port confirmed free, lock released, temporary files removed.
- [ ] The named `docs/` page is updated in this change, none is stale or wrong, and none refers to a plan.
- [ ] Safety commit on branch `plan-a`.
- [ ] Revision-bound verification receipt exists.
- [ ] On passing evidence: compress this file into `phases/done/A5-unpin-releases-particles-at-rest.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: the next row is the user-test phase (`UT`), which has no phase document, so leave its `UT` row `ready` and report it.

**Exit:** `unpinParticle` releases a particle from rest, `check.mjs` proves a moving pinned particle starts from rest after unpin, `docs/cloth.md` states the behavior, and all phase gates are green.
