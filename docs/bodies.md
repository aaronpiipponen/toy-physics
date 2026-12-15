# Rigid bodies, materials, collision and sleeping

Rigid bodies live in `js/bodies.js` and step inside `stepWorld` in `js/world.js`; there is one body step for every body in the world.

## Bodies

Circles come from `makeFallingCircle(world, position, radius, density, material)` and convex polygons from the one polygon maker `makePolygon(world, position, vertices, density, material)` (with `makeBox` building a box through it). Each body carries a position, velocity, angle, angular velocity, density, material, mass and inertia computed from its shape and density, and a unique id from `world.nextId`. `bodyOutline(body)` returns the collision outline in world space that the renderer in `js/render.js` draws from, and that the debug-shape toggle strokes. `applyImpulse(body, impulse, point)` changes velocity by impulse over mass, and an impulse away from the center also changes angle and angular velocity.

## Materials

`MATERIALS` names the materials a body may use: `default`, `wood`, `rubber`, `metal`, `ice` and `stone`. Each entry carries friction and restitution values (unitless, 0 to 1) and a display color distinct from the other materials and from the canvas background. `materialPair(a, b)` combines a pair: friction is the geometric mean of the two values and restitution is the larger value. An unknown material name throws.

## Collision

Bodies integrate in fixed ticks under gravity and damping from world settings, then collide with the floor and the side walls. The floor contact uses friction 0.4 and restitution 0.2. Each step rebuilds a spatial hash (`buildSpatialHash`) and reports candidate pairs (`candidatePairs`) in body-id order, so contacts resolve deterministically. The narrowphase (`collidePair`) is a separating axis test for polygon pairs and circle pairs and a circle test for circle pairs. An impulse solver (`stepRigidBodies`) resolves each contact with normal and friction impulses from the material pair, plus a positional correction so bodies do not sink into each other.

## Sleeping

A body that stays nearly still while resting on the floor or another body stops integrating and sleeps. `wakeBody(body)` wakes it. A sleeping body wakes on contact with a moving body, when grabbed, and when any item is erased. The grabbed body never sleeps and keeps colliding while held; it is pulled toward the pointer by velocity, never placed on it.
