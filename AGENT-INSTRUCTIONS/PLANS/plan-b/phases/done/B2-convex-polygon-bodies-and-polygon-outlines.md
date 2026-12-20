## Phase B2 - Convex polygon bodies and polygon outlines

**Status:** done.
**Gate level:** standard.

**Frozen contract:**
- `js/bodies.js` exports `makeConvexPolygon(world, position, vertices, density = 1, material = "default")` beside `makeFallingCircle`. It throws `unknown material: <name>` for a material outside `MATERIALS` and appends and returns a body with a fresh `world.nextId++` id, `kind: "polygon"`, copied `position`, zero `velocity`, `angle` 0, `angularVelocity` 0, copied local `vertices` as offsets from `position`, `density`, `material`, `mass`, `inertia` and `sleeping: false`.
- Polygon mass is `(density * Math.abs(twiceArea)) / 2` and inertia is `(density * Math.abs(momentSum)) / 12`, where the edge loop accumulates `cross = a.x * b.y - a.y * b.x` into `twiceArea` and `cross * (a.x * a.x + a.x * b.x + b.x * b.x + a.y * a.y + a.y * b.y + b.y * b.y)` into `momentSum`. Both are independent of vertex winding, and inertia is the polygon's second moment about `position`.
- `bodyOutline(body)` keeps the circle outline `{ kind: "circle", center, radius }` and adds `{ kind: "polygon", points }`. Polygon points are fresh world-space points in stored vertex order, with each local vertex rotated by `body.angle` around `body.position` by `x = position.x + vertex.x * cos - vertex.y * sin` and `y = position.y + vertex.x * sin + vertex.y * cos`. An unknown body kind throws.
- `resolveFloorContact(world, body)` returns early for any body whose `kind` is not `"circle"`, so polygon bodies integrate through `stepRigidBodies` under gravity and damping without entering the circle floor math. The circle floor contact keeps its friction 0.4, restitution 0.2, rest speed 1 and behavior unchanged. `makeFallingCircle`, `wakeBody` and `MATERIALS` keep their names, signatures and behavior.
- `js/world.js`, `js/vec2.js`, `js/spatialHash.js`, `js/narrowphase.js`, `js/cloth.js`, `js/events.js`, `js/render.js` and `js/main.js` are unchanged; the step order, settings, opening scene, contacts and candidate pairs are unchanged. No polygon floor or wall contact, contact resolution, solver, friction, restitution, sleeping wake, rest timer, stack code or `docs/` page was added.
- `check.mjs` keeps every earlier assertion and adds polygon mass and inertia, angle-zero and quarter-turn polygon outline points, and `stepWorld` polygon-polygon and circle-polygon candidate and SAT contact assertions with normals and depths. Test functions added and deleted: 0 and 0.

**Carry-overs:** none.

**Verification evidence:** implementation `1429fe96495ea8de1a2e848c68a3b16e77c3c0dc..0a31588c303fb52c04b452b71e25703a930c5c2f` on branch `plan-b`; `node check.mjs` prints `ok`; `node --check` passes for `js/bodies.js`, every `js/*.js` file and `check.mjs`; `python3 -m py_compile serve.py` passes; `git diff --check` passes; browser-load gate at 1280x800 and 390x844 shows counters advancing, three bodies, 60 particles and 104 constraints, zero console errors, the opening scene unchanged with the circles at rest on the floor, and no horizontal scroll at phone width; reviewer pass 1 reports no problems.
