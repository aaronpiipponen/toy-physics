## Phase P5 - user-test remediation

**Status:** active.
**Depends on:** UT (`user-stories/report.md` problems P1 and P2) and the B1 to B3 / P4 contracts frozen in `phases/done/`.
**Scope:** Fix the two user-test problems in one phase. P1: the opening cloth patch deforms and moves under gravity from a single pinned top-left corner in `createOpeningState`, using the existing `makeClothPatch` particles and distance constraints. P2: `js/main.js` keeps a 24 CSS pixel floor margin below the world and `js/render.js` draws the floor line at `world.height`, so the line is visible inside the canvas and all three settled circles rest fully inside the canvas on it at desktop and phone widths. At phone width `390`, `collideBodies` clamps the third opening circle from center x `420` to `world.width - radius` = `368`, so its complete outline lies on the canvas tangent to the right wall at `x = 390`; that tangent contact is the intended side-wall behavior, not clipping, and no right-side margin or wall change is added. In this serial run no coordinator or parallel cloth-plan session exists; this phase explicitly authorizes only the `createOpeningState` edit and its `unpinParticle` import in `js/world.js`, with every other function and the substep order in that file untouched.
**Gate level:** standard - bounded runtime and visible behavior in a few plain modules, with no data, API, security, migration or cross-package risk; the browser load gate applies because `js/main.js` and `js/render.js` change.
**Simplicity statement:** The phase adds no fluid simulation, no cloth self-collision, no second cloth maker or patch path, and no new cloth subsystem; `makeClothPatch` keeps its pinned-top-row contract and `unpinParticle` releases the other nine top-row particles returned by it. It adds one floor margin constant in `js/main.js` and moves the one existing floor line in `js/render.js` to `world.height`; there is no CSS margin, new overlay, camera change or responsive variation. No defensive clamp is added for canvas heights near the margin, and no legacy or defensive code is deleted.

**Current state (verified):**
- `js/world.js:58` - `createOpeningState(world)` calls `makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28)` and adds three `makeFallingCircle` bodies; it returns `world` and never unpins any patch particle, so all ten top-row particles stay pinned and the 10 by 6 grid does not move.
- `js/cloth.js:5` - `makeClothPatch(world, origin, columns, rows, spacing)` creates row-major particles with `pinned: row === 0`, adds horizontal and vertical distance constraints, and returns `grid.flat()`. The first ten entries of the returned array are the pinned top row, with entry 0 the top-left particle at `(120, 60)`.
- `js/cloth.js:39` - `unpinParticle(world, particle)` sets `particle.pinned = false`; `solveClothConstraints(world, iterations)` at `js/cloth.js:44` already satisfies constraints attached to one pinned particle.
- `js/main.js:9` - `sizeCanvas()` sets the canvas backing store to the CSS box size; `js/main.js:16` and `js/main.js:21` call `createWorld(SEED, canvas.width, canvas.height)`, and the resize handler at `js/main.js:30` sets `world.width = canvas.width` and `world.height = canvas.height`.
- `js/render.js:5` - `drawWorld(ctx, world, width, height)` clears the full canvas and strokes the floor line at `y = height - 1` from `x = 0` to `width` with `#a3a4b8` and `lineWidth = 2`, then draws constraints, particles and bodies in world coordinates.
- `style.css:56` - `.stage` takes the remaining viewport height and `#scene` fills it, so the canvas bottom edge is the viewport bottom edge. A floor at `world.height = canvas.height` and a line at `height - 1` sit on that edge, which clips the line and the bottoms of circles resting at `world.height`.
- `js/bodies.js:203` - `stepRigidBodies` resolves floor contact against `world.height` and `js/world.js:121` `collideBodies` clamps body bounds against `world.height`, plus side walls at `0` and `world.width` at `js/world.js:127-129`. At phone width `390`, the third opening circle's initial center x `420` and radius `22` clamp to center x `368` (`390 - 22`), so its outline lies within `[346, 390]` and touches the right wall at `x = 390` without extending outside the canvas.
- `check.mjs:23` - the headless trace builds two worlds and compares snapshots over 600 ticks, then checks body mass, inertia and resting height `540 - radius`; its grab/pin block at `check.mjs:73` uses the first unpinned opening particle, which becomes top-row particle 1 after the change and still works.

**Read first (do not invent):**
- `js/world.js` - `createWorld(seed, width, height)`, `createOpeningState(world)`, `stepWorld(world)` and the substep order; only the opening-state function and its `js/cloth.js` import change.
- `js/cloth.js` - `makeClothPatch`, `unpinParticle` and `solveClothConstraints` exact signatures and pinned-particle behavior.
- `js/main.js` - `sizeCanvas`, the create and reset calls to `createWorld`, the resize handler and the `drawWorld` call.
- `js/render.js` - `drawWorld(ctx, world, width, height)` floor stroke before constraints, particles and bodies.
- `style.css` and `index.html` - stage and canvas sizing showing why world coordinates map directly to canvas pixels.
- `check.mjs` - opening snapshot, 600-tick determinism loop, body rest assertions and the opening-particle pin event checks.
- `docs/bodies.md` - floor paragraph at line 15 names `world.height`; the page has no floor-drawing or opening-cloth statement.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - fast gate, browser load gate and the `8911` port and server start/stop procedure.

**Build plan:**
1. `js/world.js`, `createOpeningState` - change the import on line 3 to `import { makeClothPatch, solveClothConstraints, unpinParticle } from "./cloth.js";`. Capture the patch return value and unpin every top-row particle except the top-left one:
   ```js
   const patch = makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28);
   for (const particle of patch.slice(1, 10)) unpinParticle(world, particle);
   ```
   The first ten flat entries are row 0 in column order, so `patch[0]` stays pinned at `(120, 60)` and `patch[1]` through `patch[9]` become free; all five lower rows are already free. Keep the three `makeFallingCircle` calls unchanged. Update the function's doc comment to state that the opening patch is anchored by its top-left particle and three circles fall. Leave `makeClothPatch` and every other function in `js/world.js` unchanged.
2. `js/main.js`, world dimensions - add one constant next to the canvas context:
   ```js
   /** Blank canvas strip in pixels below the world floor so the floor line stays visible. */
   const FLOOR_MARGIN = 24;
   ```
   In the initial `createWorld` call (line 16) and the `onReset` `createWorld` call (line 21), pass `canvas.height - FLOOR_MARGIN` instead of `canvas.height`. In the resize handler (line 31), set `world.height = canvas.height - FLOOR_MARGIN` while `world.width = canvas.width` and `sizeCanvas()` stay unchanged. Keep the `drawWorld` call signature unchanged.
3. `js/render.js`, `drawWorld` - draw the floor line at `world.height` instead of `height - 1`:
   ```js
   ctx.moveTo(0, world.height);
   ctx.lineTo(width, world.height);
   ```
   Keep `clearRect(0, 0, width, height)`, the `#a3a4b8` stroke, `lineWidth = 2` and the order before constraints, particles and bodies. The line sits 24 CSS pixels above the canvas bottom and the settled circles' lowest pixel rows rest on `world.height` fully inside the canvas.
4. `check.mjs`, inline assertions - add zero new test functions. Append one inline opening-patch check block after the seeded generator check at line 29 and before the 600-tick loop:
   ```js
   const clothWorld = createWorld(SEED, 960, 540);
   const openingPinned = clothWorld.particles.filter((particle) => particle.pinned);
   const corner = clothWorld.particles[0];
   const freeParticle = clothWorld.particles[1];
   const freeStart = { x: freeParticle.position.x, y: freeParticle.position.y };
   if (
     openingPinned.length !== 1 ||
     !corner.pinned ||
     corner.position.x !== 120 ||
     corner.position.y !== 60
   ) {
     throw new Error("opening cloth patch is not pinned at its top-left corner");
   }
   for (let tick = 0; tick < 60; tick += 1) stepWorld(clothWorld);
   if (!(freeParticle.position.y > freeStart.y + 1)) {
     throw new Error("opening cloth patch did not move under gravity");
   }
   if (corner.position.x !== 120 || corner.position.y !== 60) {
     throw new Error("opening cloth corner moved");
   }
   ```
   Leave every existing assertion unchanged. The floor margin and floor line are rendering and layout behavior in `js/main.js` and `js/render.js`; they are proven by the browser acceptance check, not by Node.
5. `docs/bodies.md`, `README.md` and `docs/requirements.md` - no changes. Re-read `docs/bodies.md` line 15: floor contact still resolves against `world.height`, which remains the floor coordinate, and its body-color statement remains true. No docs page, README line or requirements item describes floor-line drawing or opening-cloth pinning, so no statement becomes stale. Do not add a new docs page.

**Callers / wiring to update:**
- `js/world.js:3` - add `unpinParticle` to the existing `js/cloth.js` import; `createOpeningState` is called only from `createWorld` at `js/world.js:53` and keeps its signature and `return world`.
- `js/main.js:16` and `js/main.js:21` - pass `canvas.height - FLOOR_MARGIN` to `createWorld`; `js/main.js:31` - use the same margin on resize.
- `js/render.js:10` and `js/render.js:11` - use `world.height` for the floor line; `js/main.js:52` call keeps `drawWorld(ctx, world, canvas.width, canvas.height)`.
- `check.mjs:29` - insert the inline opening-patch assertion block; existing `pinned` world checks at `check.mjs:73-80` run against the first unpinned top-row particle and stay valid.
- No other module reads `createOpeningState`, `drawWorld` or `world.height` for rendering; `js/bodies.js:214` and `js/world.js:106,131` keep using `world.height` unchanged.

**Config / schema / migrations:**
- None; the floor margin is a module-local rendering constant, not a saved scenario field or configuration key.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/world.js` - changed: `createOpeningState` releases the nine non-corner top-row particles of the opening patch; imports `unpinParticle`.
- `js/main.js` - changed: `FLOOR_MARGIN = 24` and world height = canvas height minus the margin on create, reset and resize.
- `js/render.js` - changed: floor line drawn at `world.height` instead of `height - 1`.
- `check.mjs` - changed: one inline opening-patch pinning and gravity-motion assertion block; zero new test functions.
- Docs: none.
- Adds: nothing.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT add a new cloth maker, new patch path, cloth self-collision or fluid simulation. `makeClothPatch` keeps its pinned-top-row contract and `solveClothConstraints` and `js/bodies.js` stay unchanged.
- MUST NOT change `js/world.js` beyond the `unpinParticle` import and `createOpeningState` opening-patch lines: leave `integrateParticles`, `pullGrab`, `stepRigidBodies`, `detectBodyContacts`, `solveContacts`, `solveClothConstraints`, `collideParticles`, `collideBodies`, `updateBodySleep`, `createWorld` and the substep order untouched; do not edit `js/vec2.js`.
- MUST NOT move the floor in world coordinates or change body floor contact: the floor remains `world.height`, the margin lives only in `js/main.js`, and the line is drawn once in `js/render.js` at `world.height`.
- MUST NOT add a right-side margin, side-wall change or responsive layout variant: at phone width the rightmost circle tangents the right wall at `x = world.width = 390` through the existing `collideBodies` clamp, and its complete outline stays on the canvas.
- MUST NOT add a CSS margin, scroll area, canvas overlay, extra canvas element, second floor drawing path, responsive margin variant or duplicated margin constant.
- MUST NOT add, delete or rename test functions; `check.mjs` receives only the inline assertion block above and keeps every existing assertion.
- MUST NOT introduce a build step, dependency, external asset, non-relative asset path, DOM API in a DOM-free core module, or history/plan-id wording in comments or docs. Comments follow the documentation style guide in present tense with no backstory.

**Tests:**
- New/changed/deleted: `check.mjs` inline assertion block only; zero new test functions added or deleted (REPO-RULES §3a; adapt existing check, no new suite).
- Fast gate: `node check.mjs`; `node --check js/main.js`; `node --check js/render.js`; `node --check js/world.js`; `python3 -m py_compile serve.py`; `git diff --check`.
- Conditional gates: Browser load gate required because `js/main.js` and `js/render.js` change; run as the acceptance check at desktop width `1280x800` and phone width `390x844`. Agent generation gate not applicable.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Take the `toy-physics-serve` lock, start `python3 serve.py --port 8911` from the worktree with the PID captured as `AGENT-INSTRUCTIONS/LOCAL/gates.md` requires, and use `http://127.0.0.1:8911/`. Save screenshots under `/tmp/opencode/` and report each path with what it shows. Stop only the server PID started here, confirm port 8911 no longer listens, then release the lock.
- At desktop width `1280x800`:
  1. Open the page and confirm zero console errors and moving counters with bodies `3`, particles `60` and constraints `104`.
  2. Click Pause and Reset so the scene holds at tick 0. Click Play briefly then Pause, recording the tick readout and a screenshot, then Play again until the readout has advanced by at least 30 ticks and Pause and screenshot again. The two ticks are both within the first second of motion; the cloth grid must visibly change shape between the screenshots (the grid sags and its lower rows descend while the top-left particle stays at the corner).
  3. Resume Play and let the circles settle and sleep (at least tick 300). Take a screenshot: a clear horizontal floor line spans the canvas 24 CSS pixels above the canvas bottom, all three circles are fully inside the canvas with their bottom edges resting on the line, and at least 23 CSS pixels of empty background show below the line with no circle clipped by the canvas or viewport edge.
- Repeat the same three checks at phone width `390x844`: zero console errors and moving counters, the cloth visibly changes shape between two screenshots at least 30 ticks apart within the first second after Reset, and the settled screenshot shows the floor line and all three circles resting on it. All three circles' complete outlines are on the canvas with no circle cut off at any canvas edge; the rightmost circle is tangent to the right wall at the canvas right edge (`x = 390`, center x `368` for radius `22`), and there is no horizontal scroll.
- Confirm Pause/Play and Reset still hold and rebuild the scene, and the readout still shows `3`, `60` and `104`.
- Expected overall result: both widths show the opening cloth deforming under gravity and a visible floor line with three fully visible settled circles resting on it, each complete outline inside the canvas.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `createOpeningState` leaves exactly the top-left opening particle pinned at `(120, 60)` and unpins the other nine top-row particles; `js/cloth.js`, `js/bodies.js` and the rest of `js/world.js` are unchanged.
- [ ] `js/main.js` uses `FLOOR_MARGIN = 24` on create, reset and resize; `world.width` stays `canvas.width`; `js/render.js` draws the floor line at `world.height` and the world clamps still use `world.height`.
- [ ] Inline `check.mjs` assertions pass and existing body rest, determinism, pin event and grab assertions remain.
- [ ] Named tests pass: `node check.mjs` prints `ok`, syntax checks pass and `git diff --check` is clean.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports zero test functions added and zero deleted.
- [ ] Fast phase gate and the browser load gate pass; slow gates: none.
- [ ] Browser evidence at `1280x800` and `390x844` shows the cloth visibly changing between ticks, the floor line visible at `world.height`, and all three settled circles with complete outlines inside the canvas resting on the line (at `390x844` the rightmost circle tangent to the right wall at `x = 390`), with zero console errors and moving counters; screenshot paths and ticks recorded.
- [ ] No `docs/` page, `README.md` or interface wording changes; re-read confirms `docs/bodies.md` and every other page remain accurate and no page refers to a plan.
- [ ] Safety commit on branch `plan-b` with only the owned paths.
- [ ] Revision-bound verification receipt exists with the acceptance evidence.
- [ ] On passing evidence: compress this file into `phases/done/P5-user-test-remediation.md` (frozen contract only) and flip the `full-plan.md` P5 status row to `done`. The next row is `REL`, a cleanup release row that is never promoted or detailed; report the plan ready for `/release` and leave `REL` for the user's release command.
- [ ] `JS` module comments and headers changed by this phase follow the documentation style guide.

**Exit:** The opening scene shows the cloth patch deforming and moving under gravity from one pinned top-left particle, the floor line is visibly drawn at `world.height` with a 24 pixel margin below it, and the three settled circles sit fully inside the canvas on the line at both desktop and phone widths (at phone width the rightmost circle's complete outline is on the canvas tangent to the right wall at `x = 390`), with all gates green.
