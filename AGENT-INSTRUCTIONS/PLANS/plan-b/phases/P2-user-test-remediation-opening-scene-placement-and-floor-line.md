## Phase P2 - User-test remediation: opening scene placement and floor line

**Status:** active.
**Depends on:** `UT` and its user-test report `user-stories/report.md` with non-interactive problems P1 and P2, plus B1, B2r, B2, B3r, B3r2, B3r3, B3, B3r4, SV and P1 (`phases/done/`).
**Scope:** Fix the two non-interactive user-test findings on branch `plan-b`: reserve a 24 CSS pixel floor band below the world floor so the floor line draws inside the canvas at `world.height` and settled circles stay fully visible at desktop and phone widths, and place the `createOpeningState` circles at world-size-relative positions clear of the cloth patch, above the floor, ordered medium, small, large from left to right, and fitting phone width. Allowed edits are `js/world.js` (only the `createOpeningState` circle positions and its doc comment; this user-test remediation is the authority to change opening positions there), `js/render.js`, `js/main.js` and `check.mjs`. `js/vec2.js`, every other source file, `docs/`, `README.md`, `style.css` and `index.html` stay unchanged.
**Gate level:** standard - bounded page rendering and opening-state behavior on the existing static page with no data, security or cross-package contract change. The browser-load conditional gate proves the visible result.
**Simplicity statement:** One `FLOOR_BAND_HEIGHT = 24` constant in `js/main.js` defines the inset; world height is canvas height minus that constant on build, reset and resize, and the renderer reads `world.height` as the one floor coordinate. The phase adds no second floor constant, camera transform, device-pixel-ratio change, responsive stylesheet rule, collision change, configuration key, stored state, test function, validation layer or fallback. A canvas shorter than 24 world pixels is unsupported and gets no special handling. The old fixed circle positions and the old floor line at `height - 1` are deleted.

**Current state (verified):**
- `js/world.js:53-60` - `createOpeningState(world)` always calls `makeFallingCircle` at `{ x: 200, y: 80 }` radius 18, `{ x: 320, y: 40 }` radius 14 and `{ x: 420, y: 120 }` radius 22 after `makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28)`. The cloth occupies x 120 to 372 and y 60 to 200, so the left and middle circles overlap the cloth at tick 0, the fixed x 420 exceeds a 390 pixel phone width, and the positions ignore `world.width` and `world.height`.
- `js/main.js:16,19-22,28-32` - initial build and `onReset` call `createWorld(SEED, canvas.width, canvas.height)`, and the resize listener assigns `world.height = canvas.height`. The world floor `world.height` therefore sits at the very bottom of the canvas, and the viewport ends at the canvas bottom with no room to scroll.
- `js/render.js:5-12` - `drawWorld(ctx, world, width, height)` strokes the floor line at `height - 1` with `lineWidth = 2` instead of at `world.height`, so the line is centered on the canvas bottom edge, half outside the canvas, and no floor band is drawn below the world floor.
- `js/solver.js:179-198,412-424` and `js/world.js:117-129` - floor and wall contacts and the final outline-bounds clamp use `world.height` and `world.width`; changing world height on the page wires the floor line, solver floor and clamp together without touching them.
- `js/cloth.js:4-30` - `makeClothPatch` creates particles at `origin.x + column * spacing` and `origin.y + row * spacing` from the fixed origin, so the opening patch corners are (120, 60) and (372, 200) in every world size.
- `check.mjs:17-56` - the existing opening assertions cover ids, mass and inertia, determinism, settling at `first.height - body.radius` and the circle outline. They check no opening circle position, cloth clearance, width fit or above-floor placement. `check.mjs` is one top-level script with no test functions and no new top-level names permitted beyond the existing names plus `CONTACT_TOLERANCE` and `heldContact` (P1 frozen contract).

**Read first (do not invent):**
- `js/world.js` - `createWorld(seed, width, height)` at lines 32-51, `createOpeningState(world)` at lines 53-60, `collideBodies(world)` at lines 116-129 and `stepWorld(world)` at lines 135-149. Edit only `createOpeningState` positions and its doc comment.
- `js/main.js` - `sizeCanvas()` at lines 9-13, world construction at lines 15-16, `onReset` at lines 19-22 and the resize listener at lines 28-32.
- `js/render.js` - `drawWorld(ctx, world, width, height)` at lines 5-34.
- `check.mjs` - imports at lines 1-8, the opening assertions at lines 17-56, the declaration of `CONTACT_TOLERANCE` and `heldContact` at lines 298-299, and the existing bare-block assertion style.
- `js/bodies.js` - `makeFallingCircle(world, position, radius, density = 1, material = "default")` at lines 26-46, `bodyOutline` and `outlineBounds`; circle physics and radii stay unchanged.
- `js/solver.js` - floor and wall surfaces at `world.height` and `world.width` (lines 179-198) and floor/wall contacts (lines 383-424); read-only, no edit.
- `js/cloth.js` - `makeClothPatch(world, origin, columns, rows, spacing)` at lines 4-30; read-only, no edit.
- `AGENT-INSTRUCTIONS/PLANS/plan-b/user-stories/report.md` - problems P1 and P2 with observed and expected results.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-c-coding-done.md` - settled floor band values `FLOOR_BAND_HEIGHT = 24`, band color `#3a3c5a`, floor line `#a3a4b8` with `lineWidth` 2 at `world.height`, and camera merge rules.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - browser-load gate, port 8912 and the `toy-physics-serve` lock rules.

**Build plan:**
1. `js/world.js`, `createOpeningState(world)` - change the three circle positions to world-size fractions and update its doc comment. Keep the signature `createOpeningState(world)`, the cloth call `makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28)` and the radii 18, 14 and 22 unchanged. The resulting function is:
   ```js
   /**
    * Populate a world with the seeded opening cloth patch and three falling circles at fixed fractions
    * of the world width and height: medium, small and large from left to right at width fractions 0.25,
    * 0.5 and 0.75 and height fraction 0.5.
    */
   export function createOpeningState(world) {
     makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28);
     makeFallingCircle(world, { x: world.width * 0.25, y: world.height * 0.5 }, 18);
     makeFallingCircle(world, { x: world.width * 0.5, y: world.height * 0.5 }, 14);
     makeFallingCircle(world, { x: world.width * 0.75, y: world.height * 0.5 }, 22);
     return world;
   }
   ```
   The width fractions keep the medium radius 18 circle left, the small radius 14 circle in the middle and the large radius 22 circle right. At 390 pixel width the circle x extents are 79.5 to 115.5, 181 to 209 and 270.5 to 314.5, all inside the world with gaps. At the tested heights 540 and 650 the common center y is 270 and 325, so the top of the largest circle is 248 and 303, clear of the cloth bottom at y 200, and every circle bottom stays strictly above `world.height`. Do not change `createWorld`, `stepWorld`, `collideBodies`, `collideParticles`, settings or exports.
2. `js/main.js`, canvas-to-world height wiring - add `const FLOOR_BAND_HEIGHT = 24;` after `const ctx = canvas.getContext("2d");` (line 7) with the comment `// Height in CSS pixels of the floor band below the world floor.` Replace the line 16 initial build with `let world = createWorld(SEED, canvas.width, canvas.height - FLOOR_BAND_HEIGHT);`. Replace the line 21 `onReset` build with `world = createWorld(SEED, canvas.width, canvas.height - FLOOR_BAND_HEIGHT);`. In the line 28-32 resize listener replace `world.height = canvas.height;` with `world.height = canvas.height - FLOOR_BAND_HEIGHT;` and keep `world.width = canvas.width;`. All other wiring, including `drawWorld(ctx, world, canvas.width, canvas.height)` at line 52 and the frame loop, stays unchanged. World height now ends 24 CSS pixels above the canvas bottom.
3. `js/render.js`, `drawWorld(ctx, world, width, height)` - keep the signature, the `clearRect`, the constraints, particles and body drawing unchanged. Replace the floor block at lines 7-12 with the floor band and floor line at the world floor:
   ```js
   ctx.fillStyle = "#3a3c5a";
   ctx.fillRect(0, world.height, width, height - world.height);
   ctx.strokeStyle = "#a3a4b8";
   ctx.lineWidth = 2;
   ctx.beginPath();
   ctx.moveTo(0, world.height);
   ctx.lineTo(width, world.height);
   ctx.stroke();
   ```
   The band fills from `world.height` to the canvas bottom, 24 CSS pixels on the page, and the unchanged floor color and `lineWidth = 2` now center the visible line on `world.height`, inside the canvas. Update the `drawWorld` doc comment at line 4 to `/** Draw the floor band and floor line, cloth constraints, particles and bodies. */`. No other renderer behavior changes.
4. `check.mjs`, opening-scene placement assertion - update line 1 to name the opening-scene circle placement check alongside the existing checks. Insert one bare block after the circle-outline assertion at line 56 and before `const squareVertices = [` at line 58; every variable inside the block is block-scoped, so the script keeps its top-level names and zero test functions:
   ```js
   {
     const xFractions = [0.25, 0.5, 0.75];
     for (const [width, height] of [
       [960, 540],
       [390, 650],
     ]) {
       const world = createWorld(SEED, width, height);
       if (world.bodies.length !== 3) throw new Error("opening scene does not place three circles");
       let clothMinX = Infinity;
       let clothMaxX = -Infinity;
       let clothMinY = Infinity;
       let clothMaxY = -Infinity;
       for (const particle of world.particles) {
         clothMinX = Math.min(clothMinX, particle.position.x);
         clothMaxX = Math.max(clothMaxX, particle.position.x);
         clothMinY = Math.min(clothMinY, particle.position.y);
         clothMaxY = Math.max(clothMaxY, particle.position.y);
       }
       const radii = [18, 14, 22];
       for (let index = 0; index < world.bodies.length; index += 1) {
         const body = world.bodies[index];
         if (body.radius !== radii[index]) {
           throw new Error(`opening scene circle ${index} radius does not follow the medium, small, large order`);
         }
         if (
           Math.abs(body.position.x - width * xFractions[index]) > 1e-9 ||
           Math.abs(body.position.y - height * 0.5) > 1e-9
         ) {
           throw new Error(`opening scene circle ${index} is not placed relative to the world size`);
         }
         if (body.position.x - body.radius < 0 || body.position.x + body.radius > width) {
           throw new Error(`opening scene circle ${index} is outside the world width`);
         }
         if (body.position.y - body.radius < 0 || body.position.y + body.radius >= height) {
           throw new Error(`opening scene circle ${index} is not loose above the floor`);
         }
         const overlapsCloth =
           body.position.x - body.radius < clothMaxX &&
           body.position.x + body.radius > clothMinX &&
           body.position.y - body.radius < clothMaxY &&
           body.position.y + body.radius > clothMinY;
         if (overlapsCloth) throw new Error(`opening scene circle ${index} overlaps the cloth patch`);
         if (index > 0) {
           const previous = world.bodies[index - 1];
           if (!(body.position.x - body.radius > previous.position.x + previous.radius)) {
             throw new Error("opening scene circles are not ordered left to right or overlap");
           }
         }
       }
     }
   }
   ```
   Keep every existing assertion and expected value unchanged; the existing 600-tick settling assertions still hold because radii, ids and the floor at `first.height` are unchanged.
5. Docs - no `docs/` page changes are required. `docs/bodies.md` describes physics behavior and keeps its statements about the world floor, walls and body outlines; this phase changes the page framing and opening positions only. Do not edit `docs/requirements.md`, `README.md` or `AGENT-INSTRUCTIONS/PLANS/shared/`.

**Callers / wiring to update:**
- `js/main.js:16` and `js/main.js:21` - both `createWorld` calls pass `canvas.width, canvas.height - FLOOR_BAND_HEIGHT`; this covers initial build and Reset.
- `js/main.js:28-32` - resize listener sets `world.height = canvas.height - FLOOR_BAND_HEIGHT`; `world.width` and `render.js`/frame-loop calls are unchanged.
- `js/render.js:5-12` - floor band and floor line use `world.height`; the caller at `js/main.js:52` keeps the same `drawWorld(ctx, world, canvas.width, canvas.height)` call.
- `js/world.js:117-129` (`collideBodies`), `js/world.js:99-114` (`collideParticles`) and `js/solver.js:179-198,412-424` - read `world.height` and `world.width`, so the reduced world height automatically places floor contacts, the bounds clamp and particle floor at the inset world floor with no edit.
- `js/world.js:49` - `createWorld` calls `createOpeningState(world)` after setting `width` and `height`; the new fractional positions therefore read the world dimensions at build time. No other caller of `createOpeningState` exists.
- Release merge-resolution pass (recorded contract, not changed on branch `plan-b` in this phase):
  - In the merged `js/world.js`, `createOpeningState` applies P2's three world-size-relative `makeFallingCircle` calls (width fractions 0.25, 0.5 and 0.75 at height fraction 0.5; radii 18, 14 and 22) in place of the fixed positions `{ x: 200, y: 80 }`, `{ x: 320, y: 40 }` and `{ x: 420, y: 120 }` recorded in `phases/done/B3r4-merged-check-script-and-opening-state-comment-contract.md` and `shared/plan-b-coding-done+plan-a-coding-done.md`, and its doc comment describes the fractions and medium, small, large order. This supersedes those older fixed circle positions because user-test finding P2 requires the circles clear of the cloth and loose above the floor.
  - In the merged `js/main.js`, keep `FLOOR_BAND_HEIGHT = 24` and use `viewport.height - FLOOR_BAND_HEIGHT` as the world height for the initial `createWorld`, `onReset` and `resizeWorld(world, viewport.width, viewport.height - FLOOR_BAND_HEIGHT)` per `shared/plan-e-coding-done+plan-c-coding-done.md`; camera actions and zoom keep the full canvas `viewport.height` for the zoom center.
  - In the merged `js/render.js`, the five-argument plan-c `drawWorld(ctx, world, width, height, camera)` draws the `#3a3c5a` floor band with `ctx.fillRect(0, world.height, width, height - world.height)` and the `#a3a4b8` floor line at `world.height` with `lineWidth = 2` inside the camera transform. This replaces plan-c's branch floor line at `height - 1` and supersedes plan-c's branch floor behavior where user-test findings P1 and P2 require the visible inset floor line, matching the floor target already recorded in `shared/plan-e-coding-done+plan-c-coding-done.md`.
  - In the merged `check.mjs`, carry P2's bare opening-scene placement block into the merged single script, derive cloth bounds from the merged opening particles and keep every placement assertion. The merged opening scene must satisfy the same width-fit, clear-of-cloth, above-floor, left-to-right medium, small, large placement; adapt only the particle-bounds source if merged cloth geometry adds particle groups outside the opening cloth patch, without weakening an assertion.
- `UT` row and old fixed-position wording in `phases/done/B3r4-merged-check-script-and-opening-state-comment-contract.md` and earlier shared designs are superseded only where this phase and the release merge-resolution contract say so; do not edit those done phase files or shared designs here.

**Config / schema / migrations:**
- None. The only new constant is `FLOOR_BAND_HEIGHT = 24` in `js/main.js`; no configuration key, schema, migration, generated file or stored state is added.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/world.js` - changed: `createOpeningState` circle positions become world-size-relative fractions and its doc comment describes them; no other behavior changes.
- `js/main.js` - changed: `FLOOR_BAND_HEIGHT = 24` and world height `canvas.height - FLOOR_BAND_HEIGHT` on initial build, reset and resize.
- `js/render.js` - changed: floor band `#3a3c5a` and floor line `#a3a4b8` at `world.height`, with updated `drawWorld` doc comment.
- `check.mjs` - changed: line 1 header names the opening-scene placement check and one bare block asserts the placement at desktop and phone world sizes; zero test functions and zero new top-level names.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Edit only `js/world.js` (`createOpeningState` circle positions and its doc comment only), `js/render.js`, `js/main.js` and `check.mjs`. Do not edit `js/vec2.js`, `js/bodies.js`, `js/solver.js`, `js/narrowphase.js`, `js/spatialHash.js`, `js/cloth.js`, `js/rng.js`, `js/events.js`, `js/app.js`, `style.css`, `index.html`, `serve.py`, `docs/`, `README.md` or files under `AGENT-INSTRUCTIONS/PLANS/shared/`.
- The user-test remediation authorises the opening position change in `js/world.js`; do not change any other world behavior, the step order, settings or `collideBodies` clamp there.
- Do not change the radii 18, 14 and 22, the material `default`, the cloth patch origin, dimensions or spacing, or the circle maker and solver contracts.
- Keep one floor coordinate: the renderer draws the line and band from `world.height`; do not add another floor constant, draw at `height - 1`, or split the floor line from the solver floor.
- Keep `check.mjs` a single top-level script with no test functions and no new top-level names beyond the existing names plus `CONTACT_TOLERANCE` and `heldContact`; use the bare block shown above and keep every existing assertion. Do not add more than the one placement assertion block.
- Keep seeded determinism and fixed-tick behavior: positions depend only on world width and height, never on the random generator, and the id order stays particle ids then body ids unchanged.
- Keep every asset path relative and add no build step, dependency, backend or external asset. No new configuration key, schema, migration or stored record.
- No plan ids, history, review narration or backstory in code comments or permanent files; code comments describe current behavior only and follow `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md`.

**Tests:**
- New/changed/deleted: `check.mjs` - no test function; insert the bare-block opening-scene placement assertion after line 56 (`opening scene circles are placed relative to world size, ordered medium to small to large left to right, clear of the cloth, loose above the floor and inside the width at 960x540 and 390x650`). Existing assertions stay unchanged. Test functions added and deleted: 0 and 0 (REPO-RULES §3a; zero new test functions justified because the single script proves the placement alongside the existing deterministic checks).
- Fast gate: `node check.mjs`, `node --check js/world.js`, `node --check js/render.js`, `node --check js/main.js`, `node --check check.mjs`, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: Browser load is required because `js/main.js`, `js/render.js` and `js/world.js` change visible page behavior. Run the browser-load gate at desktop and phone widths as specified below. Agent generation is not required because no agent file, model assignment or generator changes.
- Slow gate (>2 minutes): none. The browser-load check is expected to be fast and is run by the implementer. If the configured port is already answering from another session, use that running server and do not take or release the lock; otherwise take the `toy-physics-serve` lock, start your own server with its own captured PID, stop only that PID and confirm the port closed before release.

**Acceptance test:**
- **Executor:** agent.
- Retest user-test findings P1 and P2 directly in the browser against the local static server on port 8912 from `AGENT-INSTRUCTIONS/LOCAL/user-test.json`; no user-only judgment is needed. Use existing server if it is already running on port 8912 (do not stop or restart a listener you did not start); otherwise follow `AGENT-INSTRUCTIONS/LOCAL/gates.md` for taking `toy-physics-serve`, starting `python3 serve.py --port 8912` from the worktree with its own captured PID, stopping that PID and confirming the port closed before releasing the lock.
- Steps and expected results:
  1. Open `http://127.0.0.1:8912/` at desktop width 1280x720. Confirm zero console errors and page errors, the tick counter advances, and the counters read 3 bodies, 60 particles and 104 constraints. Confirm the floor band and thin floor line are visible near the bottom of the canvas, with the line 24 CSS pixels above the canvas bottom.
  2. Click Pause, then Reset. At `tick 0`, confirm the cloth patch is in the upper left, the three pale circles are clear of the cloth and fully inside the canvas, ordered medium (18), small (14), large (22) with centers left to right at 25%, 50% and 75% of the world width and 50% of the world height, and all three are loose above the floor line.
  3. Click Play and let the scene run until the circles settle (at least two seconds). Confirm all three rest with their bottom edges on the floor line, each circle fully visible inside the canvas and the viewport with the 24 pixel band below, the floor line visible, no clipping at the bottom edge, and the page has no vertical scroll. Pause and confirm positions stay fixed across screenshots.
  4. Repeat steps 1 to 3 at phone width 390x844. Confirm the same opening placement including all three circles inside the phone width, clear of the cloth and above the visible floor line, and the same fully visible settled resting state with no horizontal scroll and no control overlap.
  5. Click Reset while paused at each width and confirm the opening scene returns to `tick 0` with the same circle placement and visible floor line. Save desktop and phone screenshots of the opening and settled scenes and state what each shows in the receipt.
  6. Stop only a server PID you started, confirm port 8912 no longer listens, and release the lock only if you took it. Both user-test problems P1 and P2 must be verified passing; otherwise return the failure with the observed view.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a for `standard` are satisfied.
- [ ] `js/world.js` `createOpeningState` places the medium, small and large circles at `(world.width * 0.25, world.height * 0.5)`, `(world.width * 0.5, world.height * 0.5)` and `(world.width * 0.75, world.height * 0.5)` with radii 18, 14 and 22, and its doc comment matches; no other world behavior changes.
- [ ] `js/main.js` defines `FLOOR_BAND_HEIGHT = 24` and uses `canvas.height - FLOOR_BAND_HEIGHT` for world height on initial build, Reset and resize.
- [ ] `js/render.js` draws the `#3a3c5a` floor band and `#a3a4b8` floor line with `lineWidth = 2` at `world.height`, and no draw call uses `height - 1` for the floor.
- [ ] `check.mjs` stays one top-level script with zero test functions and no new top-level names beyond existing names plus `CONTACT_TOLERANCE` and `heldContact`; the bare placement block passes at 960x540 and 390x650; every existing assertion stays unchanged.
- [ ] Only the four allowed files changed; `js/vec2.js`, other source files, `docs/`, `README.md`, `style.css`, `index.html`, `serve.py` and shared plan files are untouched.
- [ ] The release merge-resolution contract above is recorded for the merged `js/world.js` opening state, merged `js/main.js` floor inset, merged plan-c camera `drawWorld` floor band and line, and merged `check.mjs` placement assertion, superseding older fixed circle positions and plan-c's `height - 1` floor where the user-test findings require it.
- [ ] Named tests and fast gate pass; browser-load conditional gate passes at desktop 1280x720 and phone 390x844 with zero console errors and the observed floor line and circle placement; slow gate is none.
- [ ] Changed doc comments are accurate, no `docs/` page change is required, no changed file or comment names a plan, and no code comment carries history or review narration.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports 0 test functions added and 0 deleted.
- [ ] Safety commit on branch `plan-b`; revision-bound verification receipt exists with the acceptance browser evidence and the final tested head.
- [ ] On passing evidence: compress this file into `phases/done/P2-user-test-remediation-opening-scene-placement-and-floor-line.md` as frozen contract only and flip the `full-plan.md` P2 row to `done` with its Phase file path.
- [ ] No next phase is promoted or detailed: `REL` remains the ready release row, and the advancer reports P2 complete with both user-test problems verified and the plan ready for release.

**Exit:** Opening circles are loose above the visible inset floor line and clear of the cloth at tick zero, settled circles rest fully visible on the floor line inside the canvas and viewport at desktop 1280x720 and phone 390x844, `node check.mjs` passes with the placement assertion, fast gate and browser-load gate are green, P2 is done, and `REL` remains ready for release.
