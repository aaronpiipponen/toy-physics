## Phase B2 - Spatial hash and SAT contacts

**Status:** active.
**Depends on:** B1 (frozen in `phases/done/B1-rigid-bodies-in-the-step-core.md`).
**Scope:** `makePolygon(world, position, vertices, density = 1)` in `js/bodies.js` beside `makeFallingCircle`, with polygon mass and inertia from shape and density. `bodyOutline(body)` in `js/bodies.js` returns world space vertices for a polygon and `null` for a circle. A spatial hash in new `js/spatial-hash.js` rebuilds each substep and reports candidate pairs in deterministic order. A separating axis test in new `js/narrowphase.js` reports contacts for polygon and circle pairs. `stepWorld` stores the contacts on `world.contacts` each substep, `stepRigidBodies` integrates polygons and resolves the floor for polygons by outline, `collideBodies` resolves walls and floor for polygons by outline, and `js/render.js` draws polygons from `bodyOutline`. `check.mjs` gains assertions for the polygon maker and outline, SAT contacts, and linear candidate pair growth. No `docs/` page changes in this phase. Contacts resolve nowhere in this phase: the impulse solver is B3.
**Gate level:** standard. The change adds bounded simulation behavior in the DOM free core and one render branch. It adds no durable state, config key, migration or security seam.
**Simplicity statement:** This phase handles convex polygons, the hash, SAT contacts and the floor and wall extents polygons need to stay in the world. It does not handle the impulse solver, per material friction or restitution, stacks, sleeping, body identity or contact ordering by identity: B3 owns all of those. Vertex order and convexity are caller promises with no validation. No second maker, hash or narrowphase path is added.

**Current state (verified):**

- `js/bodies.js` line 7: `makeFallingCircle(world, position, radius, density = 1)` appends a circle with `angle`, `angularVelocity`, `density`, `mass` and `inertia`. No polygon maker, no `bodyOutline`, no `boundingRadius` exists in the file.
- `js/bodies.js` line 26: `stepRigidBodies(world, dt)` integrates each body and resolves the floor contact using `body.radius` at lines 35 to 53. The function assumes every body is a circle.
- `js/world.js` line 4 imports from `./bodies.js`. `createWorld` at line 16 sets `settings: { gravityY: 900, damping: 0.99, constraintIterations: 3 }` and empty `particles`, `constraints` and `bodies` arrays, with no `contacts` field. `stepWorld` at line 90 runs two substeps of `integrateParticles`, `stepRigidBodies`, `solveClothConstraints`, `collideParticles` and `collideBodies`, then increments `world.tick`.
- `js/world.js` `collideBodies(world)` at line 74 clamps bodies inside the side walls and at the floor using `body.radius` throughout. A polygon body with no `radius` field reads `undefined` there.
- `js/render.js` lines 27 to 31 draw each body with `ctx.arc(body.position.x, body.position.y, body.radius, 0, Math.PI * 2)` and fill `#ececf2`. No outline branch exists.
- `js/vec2.js` exports `add`, `sub`, `scale`, `dot`, `length` and `distance` at lines 2 to 22. No rotate helper exists.
- `js/cloth.js` line 2 shows the named relative import style, and line 5 shows the maker convention: append to a world array and return the created objects.
- No `spatial-hash`, `narrowphase`, SAT, polygon or `bodyOutline` symbol exists under `js/`.
- `check.mjs` is a top level script: determinism loop at lines 14 to 36, maker block at lines 37 to 50, floor block at lines 52 to 66, then `console.log("ok")` at line 67.

**Read first (do not invent):**

- `docs/requirements.md` items 15, 16, 18, 19, 22, 28 and 58 for polygon bodies, mass from shape, the rebuilt hash, SAT contacts, floor and wall contact, outline draw data and near linear step cost.
- `js/bodies.js` lines 1 to 55 for the circle maker copy convention, the rigid fields, and the floor contact the polygon branch mirrors.
- `js/world.js` lines 16 to 39 and 73 to 100 for the world literal, the opening makers, `collideBodies` and the substep order.
- `js/render.js` lines 26 to 31 for the body fill color and the circle draw this phase extends with an outline branch.
- `js/vec2.js` lines 1 to 24 for the pure helper style the rotate helper follows.
- `check.mjs` lines 1 to 67 for the import shape and the maker and floor assertion blocks.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` for the fast gate and the browser load gate.
- `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` section 2 for the hard invariants.

**Build plan:**

1. `js/vec2.js`, `rotate(point, angle)`. Append one exported pure helper after `distance`: return `{ x: point.x * cos - point.y * sin, y: point.x * sin + point.y * cos }` with `cos` and `sin` from `Math.cos(angle)` and `Math.sin(angle)`. The helper mutates nothing.
2. `js/bodies.js`, imports and circle `boundingRadius`. Add `import { add, dot, rotate } from "./vec2.js";` below the header comment. In `makeFallingCircle`, add `boundingRadius: radius` to the body literal after `radius`.
3. `js/bodies.js`, `makePolygon(world, position, vertices, density = 1)`. Append after `makeFallingCircle`. Copy the vertices array into fresh `{x, y}` objects. Compute over the copied vertices with indices wrapping from the last vertex to the first: `crossSum` as the sum of `x_i * y_next - x_next * y_i`, and `inertiaSum` as the sum of `cross_i * (dot(v_i, v_i) + dot(v_i, v_next) + dot(v_next, v_next))` with `cross_i` the per edge cross product. Set `mass = density * Math.abs(crossSum) * 0.5` and `inertia = density * Math.abs(inertiaSum) / 12`. Set `boundingRadius` to the largest `Math.sqrt(dot(v, v))` over the vertices. Append and return `{ kind: "polygon", position: {x: position.x, y: position.y}, velocity: {x: 0, y: 0}, angle: 0, angularVelocity: 0, vertices, density, mass, inertia, boundingRadius }`. The maker validates nothing: callers pass convex vertices around the centroid in one consistent winding.
4. `js/bodies.js`, `bodyOutline(body)`. Append after `makePolygon`. Return `null` when `body.kind` is `"circle"`. For a polygon return one fresh world space point per local vertex: `add(body.position, rotate(vertex, body.angle))`.
5. `js/bodies.js`, `stepRigidBodies`. Keep the circle path byte for byte in behavior. After the angle advance at line 34, branch on `body.kind`. Circle: the floor contact at lines 35 to 53 runs unchanged. Polygon: compute `bodyOutline(body)`, take the largest outline `y`. When that largest `y` passes `world.height`, shift `body.position.y` up by the excess so the lowest vertex sits on the floor. When `body.velocity.y > 0`, set `body.velocity.y = -FLOOR_RESTITUTION * body.velocity.y`. Then apply the rest threshold: when the absolute value of `body.velocity.y` is below 1, set it to 0. A polygon floor contact applies no friction impulse in this phase.
6. New `js/spatial-hash.js`, `candidatePairs(world)`. Header comment in the one sentence style of the other modules. Module constant `CELL_SIZE = 64`, not exported. For each body by index, compute the axis aligned box `position` plus or minus `boundingRadius` on both axes. The cell range on an axis runs from `Math.floor(min / CELL_SIZE)` to `Math.floor(max / CELL_SIZE)` inclusive. Insert the body index into a `Map` keyed by the cell coordinate pair for every cell in the box range. Collect each index pair once with the smaller index first. Return the pairs as `[bodyA, bodyB]` arrays sorted by the first index and then the second index. The function mutates no body and no world field.
7. New `js/narrowphase.js`, `findContacts(world)`. Header comment in the one sentence style. Import `candidatePairs` from `./spatial-hash.js`, `bodyOutline` from `./bodies.js`, and `add`, `dot`, `length`, `rotate`, `sub` from `./vec2.js` as used. For each candidate pair from `candidatePairs(world)`, in that order, run the separating axis test:
   - Circle and circle: axis from `sub(b.position, a.position)`. When the center distance is above 0 the axis is that vector scaled to unit length by `length`; when the distance is 0 the axis is `{x: 1, y: 0}`. Depth is `a.radius + b.radius - distance`. A contact exists when depth is above 0.
   - Polygon and polygon: axes are the unit edge normals of both outlines, one normal per edge from the edge vector rotated by a quarter turn and scaled to unit length. Skip an edge of zero length.
   - Polygon and circle, in either pair order: axes are the unit edge normals of the polygon outline plus the axis from the polygon vertex nearest the circle center to the circle center, scaled to unit length. Skip that axis when the center sits on the vertex.
   - Project both shapes on each axis: a polygon outline projects to its smallest and largest dot values, a circle projects to its center dot value plus or minus its radius. Overlap on an axis is the smaller interval end minus the larger interval start. Any overlap at or below 0 means no contact. Otherwise depth is the smallest overlap. Orient the chosen axis so its dot with `sub(b.position, a.position)` is zero or positive, flipping the axis when the dot is negative: the contact normal points from `a` to `b`.
   - Contact point: the midpoint of the two support points on the normal. The support point of a polygon is the outline vertex with the largest dot on the normal for `a` and the smallest dot on the normal for `b`, the two facing points; the support point of a circle is its center plus the normal times its radius for `a` and its center minus the normal times its radius for `b`. Build the point with `add` and `scale` or inline arithmetic on plain values.
   Return contacts as `{ a, b, normal, depth, point }` in candidate pair order. The function resolves no impulse and writes no velocity, position or angle.
8. `js/world.js`, `contacts` field and step call. In the `createWorld` literal after `bodies: []`, add `contacts: []`. Add `import { findContacts } from "./narrowphase.js";` after the bodies import. In `stepWorld`, after the `stepRigidBodies(world, dt)` call in each substep, add `world.contacts = findContacts(world);`. No other substep order changes.
9. `js/world.js`, `collideBodies`. Imports grow by `bodyOutline` from `./bodies.js` on the existing bodies import line. Per body, compute the left and right extents: a circle uses `position.x` plus or minus `radius`; a polygon uses the smallest and largest outline `x`. Shift `position.x` and reflect `velocity.x` with the same absolute value rules as the current side wall code when an extent passes 0 or `world.width`. The floor extent is the circle `position.y + radius` or the polygon largest outline `y`: when it passes `world.height`, shift `position.y` up by the excess. The function writes the same values for circles as the current code.
10. `js/render.js`, body drawing. Import `bodyOutline` from `./bodies.js`. In the body loop keep the fill style `#ececf2`. For a circle keep the current `ctx.arc` draw. For a polygon call `bodyOutline(body)`, move to the first outline point, line to each following point, close the path and fill. The opening scene holds only circles, so the visible page is unchanged by this step.
11. `check.mjs`, imports. Change line 5 to import `makeFallingCircle` and `makePolygon` and `bodyOutline` from `./js/bodies.js`. Add `import { candidatePairs } from "./js/spatial-hash.js";` and `import { findContacts } from "./js/narrowphase.js";`.
12. `check.mjs`, polygon maker and outline block after the floor block. Create a world with `createWorld(SEED, 960, 540)`. Call `makePolygon(world, {x: 100, y: 100}, [{x: -10, y: -10}, {x: 10, y: -10}, {x: 10, y: 10}, {x: -10, y: 10}], 2)`. Assert `mass` equals 800 and `inertia` equals `800 * 800 / 12`, each within `1e-9` relative tolerance. Assert `boundingRadius` equals `Math.sqrt(200)` within `1e-9`. Assert `bodyOutline(body)` returns 4 points with the first at `{x: 90, y: 90}`. Set `body.angle = Math.PI / 2` and assert the first outline point is within `1e-9` of `{x: 110, y: 90}`. Reset `body.angle = 0`.
13. `check.mjs`, SAT block after step 12. Create a world. Make square A polygon at `{x: 200, y: 200}` and square B at `{x: 215, y: 200}`, both the step 12 vertices with default density, and carve the three opening circles out by keeping only bodies added from this block onward out of the assertions: select contacts by body reference, never by position in `world.contacts`. Assert `findContacts(world)` holds a contact with `a` square A, `b` square B, `normal` `{x: 1, y: 0}` and `depth` 5 within `1e-9`. Make circles at `{x: 400, y: 200}` radius 15 and `{x: 425, y: 200}` radius 15 and assert their contact depth is 5 within `1e-9` and its normal is `{x: 1, y: 0}`. Make square C at `{x: 600, y: 200}` and a circle at `{x: 618, y: 200}` radius 10 and assert a contact between them exists with depth 2 within `1e-9`. Make squares at `{x: 800, y: 200}` and `{x: 850, y: 200}` and assert no contact between them exists. Assert `candidatePairs(world)` holds the square A and square B pair and holds no pair between the two distant squares.
14. `check.mjs`, hash growth block after step 13. Create a world with `createWorld(SEED, 2200, 2200)`. Clear its bodies with `world.bodies.length = 0`. For cluster index 0 to 99, place the cluster center at `{x: 100 + (index % 10) * 200, y: 100 + Math.floor(index / 10) * 200}` and make two circles of radius 10 at the center and 15 to its right. After the first 50 clusters (100 bodies) assert `candidatePairs(world).length` equals 50. After all 100 clusters (200 bodies, the largest center at `{x: 1900, y: 1900}` inside the 2200 by 2200 world) assert `candidatePairs(world).length` equals 100. The block asserts pair count only: no timing assertion enters the script.
15. `docs/requirements.md` and `README.md`. No edit in this phase. Items 15, 16, 18, 19, 22 and 28 describe this behavior in general terms. `docs/bodies.md` belongs to B3.

**Callers / wiring to update:**

- `js/world.js` line 4 imports and line 94 call - `stepRigidBodies` is unchanged in signature; the new `findContacts` call sits after it at step 8.
- `js/world.js` `createWorld` literal - `contacts: []` added at step 8. No reader of `world.contacts` exists in this phase except `check.mjs` assertions through `findContacts` and the B3 solver that consumes the field next.
- `js/world.js` `collideBodies` - outline extents for polygons at step 9; circle values unchanged.
- `js/render.js` `drawWorld` - polygon outline branch at step 10; the reference element is the existing filled circle body beside it, with the same fill style.
- `js/main.js` and `js/app.js` - no edit. Neither reads contacts, outlines or new body fields.
- `js/bodies.js` `makeFallingCircle` callers in `js/world.js` lines 35 to 37 - unchanged calls; the added `boundingRadius` field is set inside the maker.

**Config / schema / migrations:**

- None. No config key, schema, migration or generated file adds in this phase. `CELL_SIZE` is a module constant in `js/spatial-hash.js`, not a setting.
- Retained records: `world.contacts` holds the current substep contacts in memory. Its named consumer is the B3 impulse solver, which reads the contact pair, normal, depth and point to resolve impulses, and `check.mjs`, which asserts the SAT output. No second store, serialized copy or receipt is added. Body fields `vertices` and `boundingRadius` live on the in memory body: `vertices` is read by `bodyOutline`, `boundingRadius` is read by the spatial hash.

**Touched files:**

<!-- touched-files:start -->
- `js/vec2.js` - changed: `rotate(point, angle)` helper appended.
- `js/bodies.js` - changed: `boundingRadius` on circles, `makePolygon` with polygon mass and inertia, `bodyOutline`, polygon branch in `stepRigidBodies`.
- `js/spatial-hash.js` - created: `candidatePairs(world)` over a rebuilt 64 unit cell hash in deterministic pair order.
- `js/narrowphase.js` - created: `findContacts(world)` SAT contacts with normal, depth and point.
- `js/world.js` - changed: `contacts` field on the world, `findContacts` call per substep, outline extents in `collideBodies`.
- `js/render.js` - changed: polygon bodies drawn from `bodyOutline` with the circle fill style.
- `check.mjs` - changed: named imports, polygon maker and outline assertions, SAT contact assertions, hash pair growth assertions.
- Adds: nothing.
<!-- touched-files:end -->

**Rules / MUST NOT:**

- `js/world.js` and `js/vec2.js` are shared step core files. This phase edits `js/world.js` for the `contacts` field, the `findContacts` call and `collideBodies` extents only, and `js/vec2.js` for the one `rotate` helper only. No coordinator resolution gates these edits in this serial run.
- `makeFallingCircle` stays the one circle maker and `makePolygon` is the one polygon maker, both in `js/bodies.js`. No second maker of either kind.
- No impulse solver, no per material friction or restitution, no `id`, `material`, `sleeping`, `MATERIALS` or `wakeBody` name enters the tree in this phase. B3 creates those at the solver phase.
- Contacts are reported, never resolved, in this phase: `findContacts` writes no body field and `world.contacts` holds no velocity change.
- No build step, backend, dependency, external asset or absolute asset path. New modules are DOM free and import by relative path, so `check.mjs` imports them in Node.
- All randomness comes from `js/rng.js` through the seeded generator. No `Math.random` call enters the core, and no timing assertion enters `check.mjs`.
- Permanent comments and `docs/` prose name no plan and no phase.

**Tests:**

- Changed: `check.mjs`. The determinism, maker and floor blocks stay in place. The step 12 block asserts polygon mass, inertia, bounding radius and outline rotation. The step 13 block asserts SAT depth and normal for overlapping squares, overlapping circles and a square and circle pair, and no contact for separated squares. The step 14 block asserts candidate pairs of 50 for 100 clustered bodies and 100 for 200. The script adds zero new test functions. Assertions run as top level statements in the one script, within the REPO-RULES section 3a budget.
- Fast gate: `node check.mjs`, `node --check` on each file under `js/`, `python3 -m py_compile serve.py` and `git diff --check`.
- Conditional gate: browser load, because `js/world.js`, `js/render.js` and new `js/` modules change. Serve the root with `python3 serve.py --port <port from AGENT-INSTRUCTIONS/LOCAL/user-test.json>` under the `toy-physics-serve` lock, open the page at desktop width and at phone width, confirm the counters move, confirm zero console errors and view a screenshot at each width. The opening scene holds only circles, so the screens show the unchanged filled circles at rest.
- Slow gate: none.

**Acceptance test:**

- Executor: agent.
- Run `node check.mjs` and confirm the script prints `ok` with no thrown error.
- Serve the root and open the page. Confirm the tick counter advances, the body counter reads 3, the circles rest on the floor, and the console holds zero errors. Repeat the load check at phone width.

**Completion checklist (gate):**

- [ ] Gate level standard requirements pass, with the fast gate green and the browser load gate green.
- [ ] `makePolygon(world, position, vertices, density = 1)` returns a polygon with mass from density and polygon area, inertia from the polygon formula in step 3, and `boundingRadius` from the farthest vertex.
- [ ] `bodyOutline(body)` returns world space vertices for a polygon and `null` for a circle, and `js/render.js` draws polygons from it with the existing body fill.
- [ ] `candidatePairs(world)` rebuilds from current positions each call, returns each pair once in index order, and `findContacts(world)` reports SAT contacts with normal from `a` to `b`, positive depth and a midpoint support point, for polygon and circle pairs.
- [ ] `world.contacts` holds the contacts of the latest substep and no code resolves them in this phase.
- [ ] No impulse solver, `id`, `material`, `sleeping`, `MATERIALS` or `wakeBody` name exists under `js/` after the change, and no timing assertion exists in `check.mjs`.
- [ ] `node check.mjs` prints `ok`, including the pair growth assertion at 100 and 200 bodies. The receipt reports test functions added 0 and deleted 0.
- [ ] Browser load shows the opening circles at rest on the floor at desktop width and at phone width with zero console errors.
- [ ] Safety commit on branch `plan-b` with a revision bound verification receipt.
- [ ] On passing evidence the advancer compresses this file into `phases/done/<id>-<title>.md` as a frozen contract and flips the `full-plan.md` row for B2 to `done`.

**Exit:** Convex polygon bodies exist beside circles with shape derived mass and inertia, a rebuilt spatial hash reports candidate pairs that grow linearly for a seeded spread, SAT reports contacts for polygon and circle pairs each substep, and the opening scene replays identically from one seed.
