# Rigid Bodies and Collision Plan

> **Status:** scoped forward plan on branch `plan-b`.
> **Scope:** rigid bodies and collision: circles and convex polygons, the spatial hash, SAT narrowphase, the impulse solver and sleeping (`docs/requirements.md` items 15 to 26 and 28, item 58, and the clause of item 30 that a held body keeps colliding), and `docs/bodies.md`, this plan's part of item 67. Item 27's frame rate in a desktop browser is checked with item 57 after the final merge, outside the plans; this plan proves the step structure behind it through item 58.
> **Out of scope:** cloth and soft bodies (the cloth plan); drag tools and camera (the interaction plan); scenarios, presets and replay (the scenarios plan); performance counters and polish (the polish plan).
> **Target:** a static playground in which rigid bodies collide, stack and sleep in fixed ticks.
>
> **How to use this plan:** expand exactly one phase into an implementation-grade phase from current code before coding. The cleanup rows are never detailed.

## Phase status

| Phase | Title | Status | Gate level | Depends on | Phase file | Exit state | Move-on gate |
|---|---|---|---|---|---|---|---|
| B1 | Rigid bodies in the step core | done | standard | - | `phases/done/B1-rigid-bodies-in-the-step-core.md` | every body is a rigid circle from `makeFallingCircle`, integrates in the one body step and rests on the floor with friction | gates green, browser load shows the rigid circles at rest |
| B2 | Spatial hash and SAT contacts | done | standard | B1 | `phases/done/B2-spatial-hash-and-sat-contacts.md` | candidate pairs come from the hash and grow linearly with body count, and contacts come from SAT | gates green |
| B3 | Impulse solver, friction and stacks | done | standard | B2 | `phases/done/B3-impulse-solver-friction-and-stacks.md` | contacts resolve by impulse, stacks settle and sleep, and a held body keeps colliding | gates green |
| B4 | Survey remediation | done | standard | B3 | `phases/done/B4-survey-remediation.md` | polygon floor friction, sleeping guard and prune, doc corrections and stronger checks land; survey accepted with floor-as-default, wake threshold 20 and elastic walls kept | gates green and the survey note's remediation list is done |
| SV | Closing survey | done | - | - | - | the survey note is accepted, or its remediation is done | the user accepts the survey results and its remediation is done |
| UT | User test | ready | - | SV | - | the browser stories pass: the opening circles fall and come to rest on the floor, counters move, with `python3 serve.py` running at the configured `base_url` under the `toy-physics-serve` lock | the merged user test report is accepted |
| B5 | User-test remediation | done | standard | B4 | `phases/done/B5-opening-fall-and-floor-space.md` | the opening fall is observable on load and resting circles render complete on the floor | gates green and browser screenshots show the fall in progress on load and complete circles at rest |
| REL | Release | ready | - | UT | - | the release is complete and the plan is archived | the user runs `/release` and it completes |

## How to implement this plan

Read `docs/requirements.md` and the code a phase touches before detailing it. Never invent a name. Commit whenever useful. Run the fast gate in `AGENT-INSTRUCTIONS/LOCAL/gates.md`.

## Binding design rules

- Rigid bodies live in `js/bodies.js`. `makeFallingCircle` stays the one circle maker; B1 makes the bodies it returns rigid and replaces the falling-body step, so only rigid bodies integrate and collide thereafter. The polygon maker B2 adds sits beside it. Broadphase, narrowphase and solver modules are named when their phases are detailed.
- B1 edits the body step inside `stepWorld` in `js/world.js`. The cloth plan edits particle integration and the opening state in the same file. The shared files are `js/world.js` and `js/vec2.js`, and the step order is settled through the coordinator before the phase that locks it is detailed.
- Contacts resolve in a deterministic order derived from body `id`.
- This plan builds no preset and asserts no timing. Its scaling proof is structural.

**Seams the starting tree provides.** Verified against the tree at B1 detailing. This plan owns the body side of each seam:
- `makeFallingCircle(world, position, radius)` in `js/bodies.js` (22 lines): appends `{ kind: "circle", position, velocity: {x: 0, y: 0}, radius }`. B1 extends the signature to `makeFallingCircle(world, position, radius, density = 1)` and adds `angle`, `angularVelocity`, `density`, `mass` and `inertia`. Density enters in B1 because requirement 16 derives mass and inertia from density and B1 computes both values.
- `stepFallingBodies(world, dt)` in `js/bodies.js`: applies `gravityY`, advances position and bounces on the floor at restitution 0.5 with a rest threshold of 1. B1 replaces the function with `stepRigidBodies(world, dt)` carrying gravity, damping, angle advance and the floor contact at friction 0.4 and restitution 0.2.
- `bodyOutline(body)`: no such function exists in the starting tree. `js/render.js` draws each body directly with `ctx.arc(body.position.x, body.position.y, body.radius, 0, Math.PI * 2)`. B2 creates `bodyOutline` when the polygon maker and world space outlines arrive, and the debug draw data of item 28 comes from it.
- `world.grab` and `pullGrab`: neither name exists in the starting tree. No grab, pointer drag or events module exists under `js/`. The interaction plan owns drag input. This plan keeps `position` and `velocity` on every body, never lets a held body sleep in B3, and collides a held body like any other body in B3.
- `MATERIALS`: no such table exists in the starting tree and the starting maker takes no material argument. B3 creates the material argument, the table with friction and restitution per material, and a display color distinct from every other entry and from the page background `#232434`, at the phase that reads per material pair values under requirement 21. B1 reads no material and uses the fixed floor values 0.4 and 0.2 from the B1 scope.
- Ids: no `id` field and no `world.nextId` exist in the starting tree. B3 creates `id` on every body at the phase that orders solver contacts by body identity under requirement 26. B1 and B2 iterate `world.bodies` in array order, and that order stays deterministic from the seeded opening state and the maker call order.
- Sleeping: no `sleeping` field and no `wakeBody` function exist in the starting tree. B3 creates both names with the sleeping logic under requirement 25. B1 adds no sleep field and no wake helper.

## Starting state

`js/world.js` holds `createWorld(seed, width, height)`, `createOpeningState(world)` and `stepWorld(world)`. Each substep runs `integrateParticles`, `stepFallingBodies`, `solveClothConstraints`, `collideParticles` and `collideBodies`, then increments `world.tick`. `createWorld` sets `settings: { gravityY: 900, damping: 0.99, constraintIterations: 3 }`. `createOpeningState` calls `makeFallingCircle` three times with three arguments. `collideBodies` clamps bodies inside the side walls, reflects `velocity.x` on wall contact and clamps `position.y` at the floor with no velocity write. `js/bodies.js` holds `makeFallingCircle(world, position, radius)`, which appends a circle with zero velocity, and `stepFallingBodies(world, dt)`, which applies gravity and a floor bounce of restitution 0.5. No body carries `id`, `density`, `material`, `sleeping`, angle, angular velocity, mass or inertia, and bodies do not collide with each other. `check.mjs` is a determinism only script over the opening world.

## Scoped phases

### B1 - Rigid bodies in the step core

`makeFallingCircle` returns a rigid circle with angle, angular velocity, and mass and inertia from its radius and density; `stepRigidBodies(world, dt)` in `js/bodies.js` replaces `stepFallingBodies` in `stepWorld`; floor contact with friction 0.4 and restitution 0.2.

### B2 - Spatial hash and SAT contacts

Convex polygon bodies through one polygon maker, with their outline in `bodyOutline`; a spatial hash rebuilt each step whose candidate pairs grow linearly with body count for a seeded spread (item 58, a structural check with no timing); SAT narrowphase for polygon and circle pairs.

### B3 - Impulse solver, friction and stacks

The impulse solver in deterministic contact order by body `id`, per-material-pair friction and restitution, an off-center impulse that changes angle and angular velocity (item 23), stacks that settle and hold, and sleeping bodies that skip integration and wake on contact with a moving body. The grab target never sleeps. A headless check sets `world.grab` on one body, pulls it into another, and asserts the two never overlap past the contact tolerance while held. `docs/bodies.md` describes rigid bodies, materials, collision and sleeping as built.

## Cleanup

The plan ends with the cleanup stage: `SV` surveys the body module, the hash and solver, the step order and the tests and docs this plan changed; `REL` releases and archives the plan. The survey includes the final browser load and the user's acceptance of it. These rows are never detailed; the `cleanup` skill holds the instructions. Its UT stories exercise user-visible behaviour the headless checks do not prove: the opening circles falling and coming to rest on the floor on screen. Collisions, stacks and sleeping are proven headless, because the opening scene holds no touching bodies.

## Carry-overs

- The step order inside `stepWorld` in `js/world.js` and the vector helpers in `js/vec2.js` are shared with the cloth plan. The shared files are `js/world.js` and `js/vec2.js`, and the step order is settled through the coordinator before the phase that locks it is detailed.
