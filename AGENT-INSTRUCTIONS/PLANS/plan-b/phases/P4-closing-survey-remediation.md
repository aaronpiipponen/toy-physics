## Phase P4 - Closing survey remediation

**Status:** active.
**Depends on:** B3 (`phases/done/B3-impulse-solver-friction-and-stacks.md`) and the accepted closing survey `findings/closing-survey-2026-12-20.md` findings 1 to 7.
**Scope:** Fix findings 1 to 7 of the accepted closing survey: the polygon-polygon containment penetration formula in `js/sat.js` with inline `check.mjs` coverage, the `docs/bodies.md`, `js/bodies.js` and `js/hash.js` wording corrections, the `docs/requirements.md` items 19, 21 and 25 wording corrections, and the `autonomous-decisions.md` item 1 record update. This phase explicitly authorizes the `docs/requirements.md` edits alongside `docs/bodies.md`. Findings outside 1 to 7 and the survey's accepted items stay unedited.
**Gate level:** standard - the phase changes one collision formula in `js/sat.js` and `check.mjs` plus documentation and record prose, with bounded runtime behavior and no security- or data-access-sensitive change.
**Simplicity statement:** Only the containment branch of the existing `polygonPolygonContact` overlap formula changes. The phase adds no polygon validator, recentering, convexity or winding check, no new solver or contact path, no new configuration or files, and no new test functions. Existing inline assertions remain.

**Current state (verified):**
- `js/sat.js:145` - `polygonPolygonContact(first, second)` computes `const overlap = Math.min(intervalA.max, intervalB.max) - Math.max(intervalA.min, intervalB.min);` inside `testAxes`. For containment this is the interval intersection width, not the separation depth, so a contained polygon reports too small a penetration and may pick the wrong best axis and normal; partial-overlap results are correct.
- `js/sat.js:208` - `satContact(a, b)` orders the two bodies by id with `const reversed = a.id > b.id`, builds `firstBody` and `secondBody`, and returns `{ a: firstBody, b: secondBody, normal, penetration, points }`. Every existing `check.mjs` call passes the lower-id body first.
- `js/sat.js:138-201` - polygon-polygon normal sign, reference and incident face selection, clipping and point filtering are unchanged and produce correct points once `best.overlap` is the separation depth.
- `docs/bodies.md:9,11` - states polygon `vertices` as local offsets around the body centroid in clockwise canvas order and mass as density times polygon area, without the caller precondition or the signed-area consequence for counterclockwise vertices.
- `docs/bodies.md:15` - says walls "reverse its horizontal velocity", and describes floor contact without damping, gravity, the vertical bounce, the under-1 speed zeroing or the horizontal and angular velocity scaling by `1 - 0.4`.
- `docs/bodies.md:33` - says "The broadphase selects pairs by shared cell alone"; `js/hash.js:10` says "the broadphase does no distance or shape test". Both state an omission instead of the pair selection.
- `js/bodies.js:70-75` - `makePolygon` doc comment states centroid-centered clockwise vertices as a stored fact and says mass and inertia follow the polygon area and density.
- `docs/requirements.md:30,32,36` - item 19 names polygon pairs and circle pairs only, item 21 says material-pair values cover each contact while floor contact uses constants `0.4` and `0.2`, and item 25 omits the speed thresholds the waking body must exceed.
- `check.mjs:133-148` - contains the adjacent-square SAT assertion (`squareContact`) with `squareVertices` of half-size 10. No contained-square assertion exists yet.
- `AGENT-INSTRUCTIONS/PLANS/plan-b/autonomous-decisions.md:3-7` - item 1 records only the B1 import and `stepRigidBodies` call swap in `js/world.js` and describes the undo as a one-line swap, while `js/world.js` at head `ba1b131` also carries the B2/B3 body-side `contacts` field, imports, `detectBodyContacts`, `solveContacts`, `updateBodySleep` and bounds-based `collideBodies` clamps.
- `js/world.js` and `js/vec2.js` are not edited by this phase; `js/world.js` is read only to verify the floor and wall wording and the autonomous-decision record.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/plan-b/findings/closing-survey-2026-12-20.md` - findings 1 to 7 and the accepted no-action and out-of-scope lists; this is the phase's exact scope.
- `js/sat.js` - `normalize(vector)`, `buildShape(body)`, `projectPoints(points, axis)`, `clipSegmentToHalfPlane`, `polygonPolygonContact(first, second)` and `satContact(a, b)`; line 145 is the only runtime edit.
- `check.mjs` - imports and the adjacent-square block at lines 133 to 148; `createWorld`, `makePolygon`, `satContact` and `squareVertices` are already in scope.
- `docs/bodies.md` - lines 7 to 15, 31 to 37 and 53 to 59 for the exact sentences to edit and the sleep thresholds.
- `js/bodies.js` - `makePolygon(world, position, vertices, density = 1, material = "default")` at lines 70 to 114, `FLOOR_FRICTION = 0.4`, `FLOOR_RESTITUTION = 0.2`, `bodyBounds(body)` and `stepRigidBodies(world, dt)` at lines 202 to 223.
- `js/hash.js` - `findCandidatePairs(bodies, cellSize = HASH_CELL_SIZE)` doc comment at lines 7 to 11.
- `js/solver.js` - `wakeContactBodies(a, b)` at lines 33 to 45 and its `SLEEP_LINEAR_SPEED` / `SLEEP_ANGULAR_SPEED` checks, for the item 25 wording.
- `js/world.js` - `collideBodies(world)` at lines 120 to 135, `detectBodyContacts(world)` at lines 137 to 144, `stepWorld(world)` at lines 146 to 161 and the imports; read only, never edit.
- `docs/requirements.md` - items 19, 21 and 25 at lines 30, 32 and 36 and the surrounding rigid-body items 15 to 28.
- `AGENT-INSTRUCTIONS/PLANS/plan-b/autonomous-decisions.md` - item 1 at lines 3 to 7.
- `AGENT-INSTRUCTIONS/PLANS/plan-b/phases/done/B1-rigid-bodies-in-the-step-core.md`, `B2-spatial-hash-and-sat-contacts.md`, `B3-impulse-solver-friction-and-stacks.md` - frozen contracts; B3's "No other `docs/` page changes" bounded B3 and this phase explicitly authorizes the `docs/requirements.md` edit.
- `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` - binding text rules for every edited comment and page.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - fast gate commands, the browser-load gate and port `8911`.

**Build plan:**
1. `js/sat.js`, `polygonPolygonContact(first, second)` inside `testAxes` - fix survey finding 1. Replace exactly:
   `const overlap = Math.min(intervalA.max, intervalB.max) - Math.max(intervalA.min, intervalB.min);`
   with:
   `const overlap = Math.min(intervalA.max - intervalB.min, intervalB.max - intervalA.min);`
   This is the separation depth along `axis` for both partial overlap and containment. Keep the `if (overlap < 0) return false;` separation check, the `best` selection over axes and the returned contact shape unchanged. Partial-overlap results stay identical. For a half-size-40 square at `(100, 100)` containing a half-size-10 square at `(110, 100)`, the result is normal `{ x: 1, y: 0 }`, penetration `40`, and two points on the inner left edge at `x = 100` with `y = 90` and `y = 110`. The clipping, sign and point-filter code below needs no change.
2. `check.mjs` - fix survey finding 1's regression proof inline with zero new test functions. After the existing `squareContact` assertion block (lines 133 to 148) and before `const separatedWorld = createWorld(...)`, add:
   - `const containedWorld = createWorld(SEED, 960, 540);`
   - `const outerVertices = squareVertices.map((vertex) => ({ x: vertex.x * 4, y: vertex.y * 4 }));`
   - `const containedOuter = makePolygon(containedWorld, { x: 100, y: 100 }, outerVertices);`
   - `const containedInner = makePolygon(containedWorld, { x: 110, y: 100 }, squareVertices);`
   - Assert both argument orders: `satContact(containedOuter, containedInner)` and `satContact(containedInner, containedOuter)`. For each returned contact assert it is non-null, `contact.a === containedOuter`, `contact.b === containedInner`, `Math.abs(contact.normal.x - 1) <= 1e-9`, `Math.abs(contact.normal.y) <= 1e-9`, `Math.abs(contact.penetration - 40) <= 1e-9`, `contact.points.length >= 1`, `contact.points.length <= 2`, and every point has `Math.abs(point.x - 100) <= 1e-9` and `Math.abs(point.y - 100) <= 10 + 1e-9`. Throw a clear error such as `"contained square contact has the wrong normal, penetration or points"`.
   The reversed call covers the `a.id > b.id` branch in `satContact`, which no existing check exercises. Keep every existing assertion.
3. `docs/bodies.md` lines 9 and 11 - fix survey finding 2. In the paragraph at line 9, replace the last sentence with: "A polygon stores `density` and `vertices` as the caller's local offsets around the body centroid in clockwise canvas order. The maker copies the given vertices unchanged, so callers supply convex vertices centered on the body centroid and ordered clockwise in canvas space." In line 11, replace "mass is density times polygon area" with "mass is density times the signed polygon area" and after the inertia formula sentence add: "Counterclockwise vertices produce negative mass and inertia."
4. `docs/bodies.md` line 15 - fix survey findings 3 and 4. Replace the paragraph with: "`stepRigidBodies` scales an awake body's velocity and angular velocity by `settings.damping`, adds `settings.gravityY * dt` to its vertical velocity, advances its position and angle, and resolves floor contact with friction `0.4` and restitution `0.2`. When `bodyBounds(body).maxY` exceeds `world.height`, the body moves up by the excess, a downward vertical velocity reverses and scales by restitution `0.2` and becomes zero when its resulting speed is below `1` world unit per second, and horizontal and angular velocity each scale by `1 - 0.4`. The side walls in `collideBodies` clamp a body by its bounds and set its horizontal velocity away from the wall, to `Math.abs(body.velocity.x)` at the left wall and `-Math.abs(body.velocity.x)` at the right wall."
5. `docs/bodies.md` line 33 - fix survey finding 5. Replace the last sentence "The broadphase selects pairs by shared cell alone." with: "A pair is a candidate when both bodies' bounds span at least one shared cell."
6. `js/bodies.js` lines 70 to 75 - fix survey finding 2 in the `makePolygon` doc comment. Replace "Vertices are local offsets around their centroid in clockwise canvas order, and mass and inertia follow the polygon area and density." with: "Callers supply convex vertices as local offsets around the body centroid in clockwise canvas order, and the maker copies them unchanged. Mass and inertia follow the signed polygon area and density, so counterclockwise vertices produce negative mass and inertia." Keep the rest of the doc comment and the function body unchanged.
7. `js/hash.js` lines 7 to 11 - fix survey finding 5 in the `findCandidatePairs` doc comment. Replace "The grid is rebuilt from the given bodies on each call, and the broadphase does no distance or shape test." with: "The grid is rebuilt from the given bodies on each call, and pairs come from shared cell membership." Keep the rest of the comment and the function unchanged.
8. `docs/requirements.md` - fix survey finding 6.
   - Item 19 at line 30 becomes: "19. A separating axis test narrowphase reports contacts for polygon pairs, circle pairs and mixed circle-polygon pairs."
   - Item 21 at line 32 becomes: "21. Friction and restitution values for body-to-body contacts come from the material pair of the two bodies, and floor contact uses friction 0.4 and restitution 0.2."
   - Item 25 at line 36 becomes: "25. Sleeping bodies stop integrating and wake on contact with an awake body whose linear speed exceeds 2 world units per second or whose absolute angular speed exceeds 0.05 radians per second."
   Change no other requirements item.
9. `AGENT-INSTRUCTIONS/PLANS/plan-b/autonomous-decisions.md` item 1 - fix survey finding 7. Rewrite the item as:
   - Title: `## 1. Body-side edits in \`js/world.js\` (B1, B2, B3)`.
   - **Decision:** In this serial run no coordinator and no parallel cloth-plan session exists. The B1, B2 and B3 build plans make the planned body-side edits inside `js/world.js` while `integrateParticles`, `pullGrab`, `solveClothConstraints` and `collideParticles` keep their order and body: imports of `bodyBounds`, `stepRigidBodies` and `updateBodySleep` from `js/bodies.js` and of `findCandidatePairs`, `satContact` and `solveContacts` from `js/hash.js`, `js/sat.js` and `js/solver.js`; the `contacts: []` field on `createWorld`'s world object with its doc comment sentence; `detectBodyContacts(world)` called after `stepRigidBodies(world, dt)`, `solveContacts(world)` after that, and `updateBodySleep(world, dt)` after `collideBodies(world)` in each substep; `stepRigidBodies(world, dt)` in place of `stepFallingBodies(world, dt)` after `pullGrab`; and `collideBodies(world)` clamping the side walls and floor through `bodyBounds(body)` instead of `body.radius`. `js/vec2.js` is untouched.
   - **Reason:** `scope.md` and the phases' MUST NOT name a coordinator resolution for shared step-core files, while `full-plan.md` and the detailed phases explicitly scope these body-side edits to plan-b. No coordinator exists in this run, and refusing the edits would block B1 to B3 without protecting any concurrent work. The edits stay on the body side of `js/world.js`.
   - **Undo:** Revert the body-side edits in `js/world.js` to the pre-plan state: remove the `bodyBounds`, `stepRigidBodies` and `updateBodySleep` imports from `js/bodies.js` and the `js/hash.js`, `js/sat.js` and `js/solver.js` imports, restore the `stepFallingBodies` import and call, remove the `contacts` field and its doc comment sentence, remove `detectBodyContacts`, the `solveContacts` and `updateBodySleep` calls, and restore the radius-based `collideBodies` clamps. Keep any cloth-side edits to `js/world.js` from another plan. `js/vec2.js` needs no undo.
   Edit this record directly in the workspace root. Do not stage or commit it from the worktree, and do not edit `js/world.js` or `js/vec2.js` in this phase.

**Callers / wiring to update:**
- `js/world.js:141`, `detectBodyContacts(world)` - calls `satContact(pair.a, pair.b)`; signature and return shape are unchanged, so no edit is required.
- `check.mjs:122,136,152,156,337` - existing `satContact(a, b)` calls; unchanged. The new contained-square assertions are added between lines 148 and 149.
- `check.mjs:96,120,134,135,169,170,273,286,287` - existing `makePolygon(world, position, vertices, ...)` calls all pass `squareVertices`, which is clockwise in canvas order; no caller changes, and the maker body is unchanged.
- `AGENT-INSTRUCTIONS/PLANS/plan-b/autonomous-decisions.md` item 1 - updated to match the current B1 to B3 body-side edits in `js/world.js`.

**Config / schema / migrations:**
- None. No configuration key, schema, saved-scenario field or migration changes.
- Retained records and their named consumer/owner: none added; the only record edited is the existing plan-local autonomous decisions note in `AGENT-INSTRUCTIONS/PLANS/plan-b/autonomous-decisions.md`.

**Touched files:**
<!-- touched-files:start -->
- `js/sat.js` - changed: `polygonPolygonContact` containment penetration formula.
- `check.mjs` - changed: inline contained-square and reversed-argument `satContact` assertions, no new test function.
- `docs/bodies.md` - changed: polygon vertex precondition and signed-area note, wall response wording, floor-contact mechanics, positive broadphase wording.
- `js/bodies.js` - changed: `makePolygon` doc comment precondition and signed-area note only.
- `js/hash.js` - changed: `findCandidatePairs` doc comment positive pair wording only.
- `docs/requirements.md` - changed: items 19, 21 and 25 wording.
- `AGENT-INSTRUCTIONS/PLANS/plan-b/autonomous-decisions.md` - changed: item 1 records the B1 to B3 body-side `js/world.js` edits and undo.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not change behavior beyond the `polygonPolygonContact` containment depth. Keep the `satContact` signature, id ordering, normal direction, clipping, point filtering, partial-overlap results and all solver and body-step behavior unchanged.
- Do not add a polygon validator, recentering, convexity check or winding check to `makePolygon`, and do not change its function body.
- Do not expand scope beyond survey findings 1 to 7. Leave the `AGENT-INSTRUCTIONS/LOCAL/project.md` repository map, the `check.mjs` seed assertion, `js/world.js`, `js/vec2.js` and every other out-of-scope or accepted no-action item unedited.
- Edit only `docs/bodies.md` and `docs/requirements.md` items 19, 21 and 25 under `docs/`. Change no other `docs/` page.
- Follow the documentation style guide in every edited comment and page: present tense positive statements, no semicolons, no dashes as punctuation, no history, plan or survey identifiers, no "we" or "our", and no description of what code omits.
- Zero new test functions. All added coverage is inline in `check.mjs`. Do not delete, weaken or rename existing assertions or test code.
- No build step, dependency, external asset or backend; keep every asset path relative.
- Commit code and docs on branch `plan-b` in the `plan-b/` worktree, naming the exact owned paths. Never stage or commit plan files from the worktree; the workspace plugin commits the shared `AGENT-INSTRUCTIONS/` tree.
- Do not mark the phase done, promote another phase or change `full-plan.md`; `REVIEW AND ADVANCE` owns promotion and compression.

**Tests:**
- New/changed/deleted: `check.mjs` - no new test function. Add the inline contained-square assertion (both argument orders) after the existing `squareContact` block; it proves polygon-polygon containment reports normal `(1, 0)`, penetration `40` and points on the inner left edge, and exercises the reversed-argument branch. Zero new test functions against the B1 to B3 shared phase cap of 3; no test deleted or renamed.
- Fast gate: `node check.mjs` (prints `ok`), `node --check` on each `js/` file (`js/app.js`, `js/bodies.js`, `js/cloth.js`, `js/events.js`, `js/hash.js`, `js/main.js`, `js/render.js`, `js/rng.js`, `js/sat.js`, `js/solver.js`, `js/vec2.js`, `js/world.js`), `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: Browser load, required because `js/sat.js` changed. Under the `toy-physics-serve` lock, serve the `plan-b/` worktree root on port `8911` from `AGENT-INSTRUCTIONS/LOCAL/user-test.json` with `python3 serve.py --port 8911`, capturing the server's own PID, opening `http://127.0.0.1:8911/`, confirming the counters move, zero console errors, and a screenshot at desktop width `1280x800` and phone width `390x844`; then stop only that PID, confirm the port no longer listens, and release the lock. Agent-generation gate: not applicable, no agent-instruction or model-assignment change.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** not required.
- Not required - automated phase gates prove acceptance. The inline `check.mjs` assertion proves the containment fix and the browser-load conditional gate proves the page still loads without console errors; no separate manual or runtime acceptance adds evidence.

**Completion checklist (gate):**
- [ ] Gate level `standard` requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `js/sat.js` line 145 uses `Math.min(intervalA.max - intervalB.min, intervalB.max - intervalA.min)`; partial-overlap results are unchanged.
- [ ] `check.mjs` inline assertions cover the contained square in both argument orders and pass; every pre-existing assertion remains and zero new test functions are added.
- [ ] `docs/bodies.md` states the polygon caller precondition and signed-area consequence, the accurate wall response, the complete floor-contact mechanics and positive broadphase wording.
- [ ] `js/bodies.js` `makePolygon` doc comment and `js/hash.js` `findCandidatePairs` doc comment carry the exact wording edits, with function bodies unchanged.
- [ ] `docs/requirements.md` items 19, 21 and 25 match current behavior and no other item or `docs/` page changes.
- [ ] `autonomous-decisions.md` item 1 records the B1 to B3 body-side `js/world.js` edits and the correct undo; `js/world.js` and `js/vec2.js` are unchanged by this phase.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports functions added/deleted and notes the inline assertions. Any line counts are observations, not gates.
- [ ] Fast phase gate and the browser-load conditional gate from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` §1 pass; slow gates: none.
- [ ] The named `docs/` pages are updated in this change, none is stale or wrong, and none refers to a plan or survey.
- [ ] Out-of-scope survey items (`project.md` map, `check.mjs` seed assertion) are untouched.
- [ ] Safety commit on `plan-b` naming only owned project files; `autonomous-decisions.md` edited in the workspace root and not staged from the worktree.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence only when separate acceptance was required (not required here).
- [ ] On passing evidence: compress this file into `phases/done/P4-closing-survey-remediation.md` (frozen contract only) and flip the `full-plan.md` `P4` row to `done`. The next row is the user-test phase `UT`; leave its row `ready` and report it because it has no phase document, advancer or implementer.

**Exit:** Survey findings 1 to 7 are fixed: SAT polygon-polygon containment reports the separation depth with the correct normal and edge points and has inline `check.mjs` coverage, `docs/bodies.md`, `docs/requirements.md` items 19, 21 and 25, the `js/bodies.js` and `js/hash.js` comments match current behavior, and `autonomous-decisions.md` item 1 records the B1 to B3 body-side `js/world.js` edits and undo. Gates are green with zero new test functions, and the survey remediation is ready for acceptance with `UT` ready.
