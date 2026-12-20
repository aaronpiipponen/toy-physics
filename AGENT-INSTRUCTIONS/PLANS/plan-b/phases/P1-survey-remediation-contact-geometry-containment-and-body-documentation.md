## Phase P1 - Survey remediation: contact geometry, containment and body documentation

**Status:** active (remediation after the closing survey).
**Depends on:** B1, B2r, B2, B3r, B3r2, B3r3, B3 and B3r4 (`phases/done/`), and the closing survey note `findings/2026-12-21-closing-survey.md`.
**Scope:** fix the in-scope closing survey findings: face contacts support the overlapping contact region so off-center stacks settle, hold and sleep; contained separating-axis projections report the true minimal separation depth; both body makers accept only own material keys; the exported body step wakes a sleeping grabbed body before its sleeping skip; the headless check covers containment, prototype material keys, off-center stacks and the exported step; and `docs/bodies.md` is rewritten at behavior and guarantee level with world-pixel units. Allowed files are `js/solver.js`, `js/narrowphase.js`, `js/bodies.js`, `check.mjs` and `docs/bodies.md` only. This revises the frozen B3 averaged-support contact point and four-iteration detail and the frozen B2r overlap wording only as stated below. No other behavior changes, no new test functions are added, every existing assertion stays, and the check script keeps its single top-level form with only `CONTACT_TOLERANCE` and `heldContact` as the new top-level names from B3.
**Gate level:** standard - bounded deterministic solver, narrowphase and body behavior plus one technical page, with no security, data-access or schema change.
**Simplicity statement:** no new body kind, material, shape validation, collision algorithm, config, storage or docs page is added. Polygon vertices keep the caller precondition of convex ordered corners with at least three corners. The old single averaged-support contact model is replaced rather than kept beside the manifold, and no legacy fallback contact path is added beyond the single-point fallback for circle contacts and a non-matching axis. Contact impulse accumulators live only for one `solveContacts` call and are not stored on bodies, contacts or worlds.

**Implemented and sound (do not rebuild):**
- `js/bodies.js` - `MATERIALS` with four distinct colors and material coefficients, `makeFallingCircle`, `makeConvexPolygon` mass and inertia, `bodyOutline`, `outlineBounds`, sleep constants, `isBodyMoving`, `wakeBody` and integration in `stepRigidBodies` are correct and keep their signatures and behavior except the three fixes below.
- `js/solver.js` - deterministic `solveContacts` order (body contacts in `world.contacts` order, static contacts in body order with floor, left wall and right wall order), material pair combination, restitution cutoff `REST_SPEED = 1`, sleeping classification, wake on moving contact, immovable sleeping support and once-per-contact position correction are correct and stay.
- `js/narrowphase.js` - circle-circle contact, SAT axes for polygon pairs and circle-polygon pairs, normal orientation from outline A toward outline B by outline centers, `detectContacts` contact order and array contract are correct and stay.
- `check.mjs` - the single top-level script with no test functions, its imports, every earlier assertion and the block-scoped B3 blocks are correct and stay.
- `docs/bodies.md` - the page exists as the technical page `# Rigid bodies and collision` with the four material rows and behavior sections. Its wording is rewritten below.

**Broken / latent (root causes):**
- `js/solver.js:25-38,69-95,112-158` - `supportPoint` averages polygon support vertices, `makeBodyContact` uses one midpoint contact point and `makeStaticContact` uses one support point. Flat face contacts therefore apply a single normal impulse outside the upper body's center on off-center stacks, producing torque, spinning and permanent creeping. Two off-center probes stay awake after 1200 ticks (top vertical speed about 12.7 world pixels per second and top angle about 151 radians on the 10 by 10 top near the right end of a 100 by 20 base). Once a face contact uses two points, the existing single-point unaccumulated impulse code and `SOLVER_ITERATIONS = 4` leave residual angular velocity and fail the existing wall-contact expectation of `20`; the fixed solver uses accumulated per-point impulses and 16 iterations.
- `js/narrowphase.js:87-99` - the SAT overlap uses intersection length `min(maxA, maxB) - max(minA, minB)`. For containment the projection of one outline lies inside the other, so a radius 5 circle at the center of a ±50 square reports depth 10 instead of the true separation 55, and a ±5 square inside the ±50 square reports 10 instead of 55.
- `js/bodies.js:27,57` - both makers test `material in MATERIALS`, so prototype names `toString`, `constructor` and `__proto__` are accepted and produce `NaN` material values and contact velocities.
- `js/bodies.js:162-169` - `stepRigidBodies` checks `if (body.sleeping) continue` before computing `held`, so a direct caller on a sleeping grabbed body leaves it asleep. `stepWorld` masks this because `pullGrab` wakes the target first.
- `check.mjs:132-193,263-270,352-385` - there is no containment SAT case, no prototype-key material throw assertion, no off-center stack settling/sleeping block and no direct exported body-step grabbed-wake assertion.
- `docs/bodies.md:9-15,24-40` - the page names internal symbols and paths, uses undefined `ma.friction`/`mb.friction` symbols and the geometric-mean formula, and says "units per second" instead of world pixels per second. It also describes the old single averaged contact point.

**Read first (do not invent):**
- `js/solver.js` - current private `supportPoint`, `cross`, `pointVelocity`, `applyImpulse`, `pairProperties`, `makeBodyContact`, `makeStaticContact`, `resolveVelocity`, `correctPosition`, exported `solveContacts(world)`; the whole file is rewritten around the same names and contract.
- `js/narrowphase.js` - `outlineContact(outlineA, outlineB)` returns `null` or `{ normal, depth }` with a unit normal from A toward B; `detectContacts(world)` returns `world.contacts` entries `{ a, b, normal, depth }` and stays unchanged.
- `js/bodies.js` - `makeFallingCircle(world, position, radius, density = 1, material = "default")`, `makeConvexPolygon(world, position, vertices, density = 1, material = "default")`, `stepRigidBodies(world, dt)` and `wakeBody(body)`; `world.grab` is `null` or `{ target, point }`.
- `js/vec2.js` - `dot(a, b)`, `sub(a, b)`, `normalize(a)` and `perpendicular(a)` are the only vector helpers needed by the solver.
- `js/world.js` - `pullGrab` wakes a body grab target before `stepRigidBodies`, `stepWorld` calls `solveContacts(world)` after `detectContacts(world)`, and `collideBodies` remains the final bounds clamp; `js/world.js` is not edited.
- `check.mjs` - line 1 header, imports at lines 2-8, `contactCases` at lines 132-193, material block at lines 263-270, stack block at lines 352-385 and held-body blocks at lines 387-425.
- `docs/bodies.md` - current four sections and sentence structure; rewrite the whole page.
- `docs/requirements.md` items 15-26, 28, the held-body clause of item 30 and item 58; these stay unchanged.
- `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` - binding for `docs/bodies.md` and any changed code comment.

**Build plan:**

1. **F1, `js/bodies.js`, material own-key validation.** In `makeFallingCircle` (line 27) and `makeConvexPolygon` (line 57), replace `if (!(material in MATERIALS))` with `if (!Object.hasOwn(MATERIALS, material))`. Keep the error message `unknown material: ${material}`. Update both doc comments to say a material name that is not an own key of the material table throws.

2. **F2, `js/bodies.js`, exported body-step held ordering.** In `stepRigidBodies(world, dt)`, evaluate the grab target before the sleeping skip for every body:
   - `const held = world.grab !== null && world.grab.target === body;`
   - If `held`, set `body.sleeping = false` and `body.restTimer = 0`.
   - Else if `body.sleeping`, `continue`.
   - Else if `isBodyMoving(body)`, set `body.restTimer = 0`.
   - Else accumulate `body.restTimer += dt` and sleep at `SLEEP_TIME` with zero velocity, angular velocity and a `continue` as today.
   - Every body that was held or not skipped then applies damping, gravity, angular damping and advances `position` and `angle` exactly as today.
   Update the `stepRigidBodies` doc comment to say a grabbed body wakes even when sleeping and resets its rest timer. `stepWorld` results stay unchanged because `pullGrab` already wakes the target first.

3. **F3, `js/narrowphase.js`, containment separation depth.** In `outlineContact`, replace the SAT projection overlap at lines 91-93 with the smaller two-sided separation:
   ```js
   const overlap = Math.min(
     projectionA.max - projectionB.min,
     projectionB.max - projectionA.min,
   );
   ```
   Keep the `overlap <= 0` separation test, the smallest positive overlap winner and the existing normal orientation by outline centers. Partial overlaps keep their current values; containment now reports the true minimal separation along the winning axis. Update the `outlineContact` doc comment to say `depth` is the smallest positive separation along the winning axis in world pixels, including when one outline's projection is contained in the other's.

4. **F4, `js/solver.js`, contact manifold, accumulated impulses and static face contacts.** Rewrite the private contact-point and velocity code as follows, keeping the exported `solveContacts(world)` signature, contact classification, static contact generation rules, body/static contact order, material pair rules, restitution cutoff and position correction unchanged.
   - Set `SOLVER_ITERATIONS = 16`. Import `dot`, `perpendicular`, `normalize` and `sub` from `./vec2.js`.
   - Keep `supportPoint(outline, direction)` for circle support and fallback single-point contacts.
   - Add `polygonFaces(outline)` returning each non-zero polygon edge as `{ first, second, normal }`. `normal` is the unit perpendicular of `sub(second, first)`, flipped so `dot(normal, midpoint - polygonAveragePoint) >= 0`; the polygon average point is the arithmetic mean of `outline.points`.
   - Add `incidentFace(outline, referenceNormal)` returning the polygon face with the smallest `dot(face.normal, referenceNormal)`, or `null` for a circle.
   - Add `pointOnSegment(first, second, tangent, coordinate)`: when the two endpoints have tangent coordinates within `1e-12`, return `first`; otherwise interpolate linearly to `coordinate` with the fraction clamped to 0 through 1.
   - Add `clippedFacePoints(reference, incident, referenceNormal)`: let `tangent = perpendicular(referenceNormal)`; sort each face's two endpoints by tangent coordinate into low and high; let `low = max(referenceLow, incidentLow)` and `high = min(referenceHigh, incidentHigh)`. If `high < low - 1e-9`, return one point at the midpoint of the closest endpoint pair (`referenceLow` with `incidentHigh` when the incident face is left of the reference, otherwise `referenceHigh` with `incidentLow`). Otherwise use tangent coordinates `[low, high]` when `high - low > 1e-9`, or their midpoint once when the span is degenerate; for each coordinate return the midpoint of the point on the reference face and the point on the incident face at that coordinate.
   - Add `manifoldPoints(outlineA, outlineB, normal)`. Find the reference face among `polygonFaces(outlineA)` whose outward normal has dot at least `1 - 1e-9` with `normal`; if none, find it among `polygonFaces(outlineB)` whose outward normal has dot at least `1 - 1e-9` with `-normal`. When a reference face exists and the other outline is a polygon with an incident face, return `clippedFacePoints(reference, incident, reference.normal)`. Otherwise return one point at the midpoint of `supportPoint(outlineA, normal)` and `supportPoint(outlineB, -normal)`. This keeps circle-circle and circle-polygon contacts single-point.
   - Add static face contact points. `staticReferenceFace(normal, world)` returns the world floor segment from `{ x: 0, y: world.height }` to `{ x: world.width, y: world.height }` for normal `{ x: 0, y: -1 }`, the left wall segment from `{ x: 0, y: 0 }` to `{ x: 0, y: world.height }` for `{ x: 1, y: 0 }`, and the right wall segment from `{ x: world.width, y: 0 }` to `{ x: world.width, y: world.height }` for `{ x: -1, y: 0 }`. `staticPoints(outline, normal, world)` for a polygon takes that reference face and the polygon's incident face, computes `clippedFacePoints`, keeps only points whose penetration past the surface is at least `-1e-9` (floor `y - world.height`, left wall `-x`, right wall `x - world.width`), and returns the kept points. If none are kept or the outline is a circle, return `[supportPoint(outline, { x: -normal.x, y: -normal.y })]`. Thus a flush polygon face carries two static contact points, a rotated corner or circle carries one, and a point above the surface is not kept.
   - Build each contact with `points` from `manifoldPoints` or `staticPoints`, then prepare each raw point as `{ point, normalImpulse: 0, tangentImpulse: 0, restitutionApproach }` before any velocity iteration: compute the initial approach `-dot(vB - vA, normal)` with `pointVelocity` at that point's offsets from `a.position` and `b.position`; set `restitutionApproach = -bounce * Math.max(approach, 0)`, where `bounce = contact.restitution` only when `approach > 0` and `approach * contact.restitution >= REST_SPEED`, otherwise `bounce = 0`. Replace the contact's `points` array with these prepared states.
   - Replace the single-point velocity solver with a per-point accumulated impulse loop. Within each velocity iteration, solve body contacts in order and then static contacts in order; for each contact, solve each prepared point in array order. At a point: compute `rA` and `rB` from the point, velocities, relative velocity and `approach = -dot(relative, normal)`; compute `kNormal = invMassA + invMassB + rnA^2 invInertiaA + rnB^2 invInertiaB` with `rnA = cross(rA, normal)` (zero for a static A) and `rnB = cross(rB, normal)`; compute `deltaNormal = (approach - state.restitutionApproach) / kNormal`; set `previous = state.normalImpulse`, `state.normalImpulse = Math.max(previous + deltaNormal, 0)`, and apply the impulse change `state.normalImpulse - previous` along `normal` to A negatively and B positively with `applyImpulse`. Recompute the point velocities after the normal impulse; let `tangent = perpendicular(normal)`, `vt = dot(relative2, tangent)`, compute `kTangent` with `rtA` and `rtB` the offsets crossed with `tangent`; let `limit = friction * state.normalImpulse`, `deltaTangent = -vt / kTangent`, clamp `state.tangentImpulse + deltaTangent` to `-limit` through `limit`, and apply the change in accumulated tangent impulse along `tangent` to A negatively and B positively. Do not keep the old `if (approach <= 0) return` early exit. Position correction remains once per original contact after all velocity iterations using its `depth`, `normal` and inverse-mass split, with no rotation change. The prepared point state is local to one `solveContacts` call.
   - Update the `solveContacts` doc comment to say contacts carry one or two points across their shared support region and that velocity iteration resolves every point with accumulated normal and friction impulses, followed by once-per-contact position correction. Update the `REST_SPEED` comment only if needed; its value stays 1.

5. **F5, `check.mjs`, coverage and header.** Keep every existing assertion and all imports unchanged; add no top-level declaration or new import binding. All added blocks are bare `{ ... }` blocks or additions inside existing blocks, so top-level names stay the existing list plus `CONTACT_TOLERANCE` and `heldContact`.
   - Update line 1 header to name the added containment SAT, prototype material, off-center stack and exported grabbed-body-step checks alongside the existing list.
   - Extend the existing top-level `contactCases` array inside the SAT fixture block at lines 173-181 with two inline entries using no new top-level names:
     - `"contained circle contact"`: outline A `{ kind: "circle", center: { x: 0, y: 0 }, radius: 5 }`, outline B a polygon with points `(-50,-50), (50,-50), (50,50), (-50,50)`, normal `{ x: 0, y: 1 }`, depth `55`.
     - `"contained polygon contact"`: outline A a polygon with points `(-5,-5), (5,-5), (5,5), (-5,5)`, outline B the same ±50 polygon, normal `{ x: 0, y: 1 }`, depth `55`.
     The existing loop checks both normal components and depth within `1e-9`.
   - Inside the existing material color bare block at lines 263-270, after the color loop, create a block-scoped `world = createWorld(SEED, 960, 540)` and for each name `"toString"`, `"constructor"` and `"__proto__"` assert with try/catch that `makeFallingCircle(world, { x: 100, y: 100 }, 5, 1, name)` throws an error whose message starts with `"unknown material:"` and that `makeConvexPolygon(world, { x: 100, y: 100 }, squareVertices, 1, name)` throws the same error. Throw a clear error naming the maker and key when either does not throw.
   - Add a bare block after the existing centered stack block (lines 352-385) for an off-center 10 by 10 polygon near the right end of a 100 by 20 base: create `world = createWorld(SEED, 960, 540)`, base polygon centered at `{ x: 480, y: 525 }` with vertices `(-50,-10), (50,-10), (50,10), (-50,10)`, and top polygon centered at `{ x: 520, y: 505 }` with vertices `(-5,-5), (5,-5), (5,5), (-5,5)`. Step 1200 ticks with `stepWorld`; assert both are `sleeping`, `Math.abs(base.position.y - 530) <= 0.5` and `Math.abs(top.position.y - 515) <= 0.5`. Record both positions, step 30 more ticks, and assert neither position component changed by more than `1e-9`. Throw distinct messages for sleep, base settling, top settling and movement.
   - Add a second bare block for the 100 by 20 pair offset 10 horizontally: create `world = createWorld(SEED, 960, 540)`, bottom polygon centered at `{ x: 480, y: 525 }` and top polygon centered at `{ x: 490, y: 500 }`, both with vertices `(-50,-10), (50,-10), (50,10), (-50,10)`. Step 1200 ticks; assert both `sleeping`, bottom `position.y` within `0.5` of `530`, and top `position.y` within `0.5` of `510`. Record both positions, step 30 more ticks and assert neither position component changed by more than `1e-9`. Use distinct error messages.
   - Add a bare block proving the exported `stepRigidBodies` wakes a sleeping grab target before its sleeping skip. Access the function without adding a top-level binding with a block-scoped dynamic import:
     ```js
     {
       const { stepRigidBodies } = await import("./js/bodies.js");
       const world = createWorld(SEED, 960, 540);
       const body = world.bodies[0];
       body.sleeping = true;
       body.velocity.x = 0;
       body.velocity.y = 0;
       body.angularVelocity = 0;
       body.restTimer = 0;
       world.grab = { target: body, point: { x: body.position.x, y: body.position.y } };
       stepRigidBodies(world, 1 / 240);
       if (body.sleeping || body.restTimer !== 0) {
         throw new Error("exported body step did not wake a sleeping grabbed body");
       }
     }
     ```
     This adds no top-level name and keeps the existing top-level `body` declaration in the grab block untouched because this `body` is block-scoped.

6. **F6, `docs/bodies.md`, behavior-level rewrite with world-pixel units.** Rewrite the whole page at technical-page behavior and guarantee level following `DOCUMENTATION-STYLE-GUIDE.md`, keeping the single H1 `# Rigid bodies and collision` and the four sections Bodies and outlines, Materials, Collision and Sleeping. Keep the opening paragraph one self-contained sentence of at most 30 words without links or formatting. Remove every internal symbol name, file path and formula, including `bodyOutline`, `outlineBounds`, `MATERIALS`, `collideBodies`, `wakeBody`, `world.contacts`, `ma.friction`, `mb.friction` and `Math.sqrt`; state behavior and guarantees instead. The rewritten page states:
   - Bodies carry position, velocity, angle, angular velocity, material, mass, inertia, sleeping state and rest timer. Circles use a radius, and polygons use convex ordered vertices stored as offsets from the body position, which is the center of rotation. Mass comes from shape area times density; circle inertia is one half times mass times radius squared, and polygon inertia comes from the polygon second moment about its position times density.
   - Each body reports its collision shape in world space as either a circle with center and radius or a polygon with its stored vertices rotated by the body angle around its position. Axis-aligned bounds give the minimum and maximum coordinate on each axis, and another shape kind raises an error.
   - A body names one of the four tabulated materials with its display color, friction coefficient and restitution coefficient, shown in the existing four-row table. A material name outside the table raises an error, including inherited property names.
   - Two contacting bodies combine friction as the geometric mean of their friction coefficients and restitution as the greater of their restitution coefficients. Floor and wall contacts pair the body's material with `default`.
   - Each fixed tick runs two substeps. Each substep reports candidate body pairs through the spatial hash, detects contacts by the separating axis test, resolves contacts with the impulse solver, and finishes with the bounds clamp. Body contacts resolve in ascending body-id order, and each body's floor, left-wall and right-wall contacts follow floor, left wall and right wall order.
   - Contact shapes overlap to produce a contact and are separated with no contact otherwise. Each contact carries a unit normal from the first shape toward the second and a positive overlap depth in world pixels. The depth is the smallest separation along the winning axis, so a shape contained in another reports the distance that would separate their projections. Circle pairs use center distance and radii, polygon pairs use the edge normals of both polygons, and circle-polygon pairs use the polygon edge normals and the axis from the circle center to the nearest polygon corner. A polygon center is the average of its corner points.
   - A flat face contact carries up to two contact points across the overlapping part of the two faces, including floor and wall faces, so an off-center body resting on another face is supported across the shared area. A corner contact or a circle contact carries one contact point. Each contact point receives normal and friction impulses in each of 16 velocity iterations, accumulating normal and friction impulses across the iterations. Normal impulses separate approaching points and friction impulses are limited by the contact's friction coefficient times its normal impulse. Restitution applies when the approach speed times the restitution coefficient is at least 1 world pixel per second, and restitution is zero below that cutoff.
   - An impulse at a contact point away from the body position changes angular velocity in proportion to the impulse and the offset from the position and in inverse proportion to the inertia, so the body angle and angular velocity change. After the velocity iterations, each contact separates the two bodies once by its overlap depth along the normal, splitting the shift by inverse mass without changing rotation. Floor and wall surfaces are immovable.
   - Floor and wall contacts come from each awake body's outline bounds. A body extending past the floor receives an upward normal, one past the left wall receives a rightward normal, and one past the right wall receives a leftward normal. After the solver, every body's position is shifted by its outline bounds to stay inside the walls and floor without changing velocity.
   - A body counts as moving when linear speed exceeds 8 world pixels per second or absolute angular velocity exceeds 0.5 radians per second. Below both thresholds rest time accumulates, and when the rest timer reaches 0.5 seconds the body sleeps, its velocity and angular velocity become zero, and it skips integration.
   - A contact between a sleeping body and a body that is not moving treats the sleeping body as immovable support, and a contact between two sleeping bodies is ignored. A sleeping body receives no floor or wall contacts. A sleeping body wakes when a moving body contacts it, when a grab targets it, or when it is explicitly woken. Waking clears the sleeping state and resets the rest timer to zero. A grabbed body wakes each substep even when it was sleeping, does not sleep, and collides with other bodies while the grab holds.
   Use "world pixels per second" consistently for the restitution cutoff and linear sleep speed, and "world pixels" for lengths and overlap depth. Do not mention plans, phases, this remediation or history, and do not use semicolons, dash punctuation or internal identifiers.

**Callers / wiring to update:**
- `js/solver.js` imports `normalize` and `sub` from `./vec2.js` beside `dot` and `perpendicular`; `js/world.js` still imports `solveContacts` and `js/solver.js` still imports `bodyOutline`, `outlineBounds`, `MATERIALS`, `wakeBody`, `isBodyMoving` from `./bodies.js`.
- `js/narrowphase.js` `outlineContact` keeps its two-argument signature and `{ normal, depth }` return shape; `detectContacts` and `js/world.js` callers stay unchanged.
- `js/bodies.js` `makeFallingCircle`, `makeConvexPolygon`, `stepRigidBodies` and `wakeBody` keep their signatures; `js/world.js` `pullGrab` and `stepWorld` stay unchanged.
- `check.mjs` keeps the existing imports and top-level names; no new top-level binding is added for the dynamic body-step block.

**Config / schema / migrations:**
- None. No config key, schema, serialized field, migration or permanent data changes. Contact point states and impulse accumulators are local to one `solveContacts` call and are not stored on bodies, contacts, worlds or scenarios.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/solver.js` - changed: contact manifold across overlapping face regions for body and static contacts, accumulated per-point normal and friction impulses, 16 velocity iterations and updated doc comments.
- `js/narrowphase.js` - changed: SAT separation overlap for contained projections and updated `outlineContact` doc comment.
- `js/bodies.js` - changed: own-key material validation in both makers, wake-before-sleep ordering in `stepRigidBodies` and updated doc comments.
- `check.mjs` - changed: containment SAT cases, prototype material throw assertions, two off-center stack blocks, exported body-step grabbed-wake block and updated line 1 header.
- `docs/bodies.md` - changed: behavior-level rewrite with world-pixel units and current face-contact behavior.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Edit only the five allowed files; do not touch `js/world.js`, `js/vec2.js`, `docs/requirements.md`, `README.md`, `docs-pass.md` or any other file or phase contract.
- Keep every existing assertion and expected value in `check.mjs`; do not rename, delete or weaken any assertion, import, or top-level declaration. Add no test function, top-level helper, top-level variable or new top-level import binding.
- Keep `solveContacts(world)`, `outlineContact(outlineA, outlineB)`, `detectContacts(world)`, `makeFallingCircle`, `makeConvexPolygon`, `stepRigidBodies` and all body, contact and world field shapes unchanged. Do not write contact points, impulse accumulators or solver state into `world.contacts`, `world.bodies` or a saved scenario.
- Do not add legacy single-point contact paths beside the manifold, new solver parameters, config keys, validation of degenerate polygon vertices, new body shapes, new materials, new docs pages or new files.
- Do not let restitution apply repeatedly across velocity iterations: the per-point restitution target is fixed from the pre-solve approach and bounce cutoff, and subsequent iterations solve toward that target.
- Do not let a sleeping grabbed body skip the held wake/reset in `stepRigidBodies`, and do not change any `stepWorld` order or result.
- `docs/bodies.md` contains no plan, phase, survey or commit reference, no internal symbol, file path or formula, no history words, no semicolons or dash punctuation, and uses world pixels per second for the cutoff and sleep speed.
- No retained receipt, audit field or stored contact state is added; no secrets or deployment data.

**Tests:**
- New/changed/deleted: `check.mjs` only; zero new test functions and zero deleted test functions (REPO-RULES §3a test budget: zero new functions is justified because the single top-level script adapts existing blocks and bare blocks). Changed assertions: containment circle and polygon entries in `contactCases`; prototype-key throws for both makers in the material block; two bare blocks proving off-center stacks settle, sleep and hold positions after sleep; one bare block proving the exported `stepRigidBodies` wakes a sleeping grabbed body. Every earlier assertion stays.
- Fast gate: `node check.mjs`, `node --check js/solver.js`, `node --check js/narrowphase.js`, `node --check js/bodies.js`, `node --check` for every other `js/*.js` file and `check.mjs`, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: Browser load required because `js/bodies.js`, `js/solver.js` and `js/narrowphase.js` changed. Serve the root on port 8912 from `AGENT-INSTRUCTIONS/LOCAL/user-test.json` under the `toy-physics-serve` lock with `serve.py` started and stopped by its own captured PID, open the page at desktop width 1280x800 and phone width 390x844, confirm the tick advances and the counters move, zero console errors, opening circles at rest, and no horizontal scroll at phone width. Agent generation is not required because no agent file, model assignment or generator changed.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** not required.
- Not required - automated phase gates prove acceptance.
- The coverage is the headless `node check.mjs` script, including the containment, prototype material, off-center stack and exported-step blocks, and the browser-load conditional gate above.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a (`standard`) are satisfied.
- [ ] `js/solver.js` face contacts carry up to two points across the overlapping contact region for body-body, floor and wall contacts; 16 velocity iterations resolve accumulated per-point normal and friction impulses; position correction stays once per contact; all existing checks pass.
- [ ] `js/narrowphase.js` reports the minimal separation depth for contained and partially overlapping outlines with the center-oriented unit normal; existing contact cases and new containment cases pass.
- [ ] Both body makers reject inherited material keys with `unknown material: <name>`; `stepRigidBodies` wakes and resets a sleeping grabbed target before the sleeping skip; direct exported-step assertion passes.
- [ ] Off-center stack blocks prove both configurations sleep within 1200 ticks, settle within 0.5 world pixels of their resting heights, and hold all position components across 30 further ticks.
- [ ] Named tests pass: `node check.mjs` prints `ok`.
- [ ] Test budget respected (REPO-RULES §3a): zero test functions added and deleted, all existing assertions kept, no new top-level names beyond existing plus `CONTACT_TOLERANCE` and `heldContact`; receipt reports functions added and deleted.
- [ ] Fast phase gate and justified browser-load conditional gate from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` §1 pass; no slow gate applies.
- [ ] `docs/bodies.md` is updated in this change to behavior and guarantee level, uses world pixels per second consistently, is accurate to the fixed contact geometry, has no stale or wrong statement, and refers to no plan or phase.
- [ ] Safety commit made on branch `plan-b` with only the five allowed files.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence only when separate acceptance was required.
- [ ] On passing evidence: compress this file into `phases/done/P1-survey-remediation-contact-geometry-containment-and-body-documentation.md` containing the frozen contract only, and flip the P1 status row in `full-plan.md` to `done`.
- [ ] `REVIEW AND ADVANCE` then leaves the `UT` row `ready` and reports it, because the next row is the user-test phase and has no phase document.

**Exit:** Off-center stacks settled, hold and sleep; contained SAT outlines report minimal separation depth with the normal toward the other center; both makers accept only own material keys; the exported body step wakes a sleeping grabbed body; `check.mjs` passes with containment, prototype material, off-center stack and exported-step coverage and no new top-level names; `docs/bodies.md` is behavior-level with consistent world pixels per second; fast and browser-load gates are green.
