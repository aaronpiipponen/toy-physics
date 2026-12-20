# Cloth, soft bodies and ropes

This page describes how the simulation represents and solves particles, cloth patches, soft-body loops, ropes, wind, pinning and tearing in the physics playground.

## Particles

Each particle is `{ id, kind, position, previous, pinned }`. The `id` value comes from `world.nextId`, which increments for every particle and body. The kinds are `"cloth"`, `"soft"` and `"rope"`.

`js/world.js` advances the world in fixed ticks of `FIXED_DT = 1/120` seconds, with `SUBSTEPS = 2` substeps in each tick. Each substep of `stepWorld` runs `integrateParticles`, `pullGrab`, `stepFallingBodies`, `solveClothConstraints(world, world.settings.constraintIterations)`, `collideParticles` and `collideBodies`.

`integrateParticles` moves unpinned particles with verlet integration using `settings.gravityY` and `settings.damping`. When `settings.kinds[kind]` carries `gravityY` or `damping`, that value replaces the world value for particles of that kind. Pinned particles skip integration.

## Distance constraints and tearing

Every constraint in `world.constraints` is `{ a, b, rest }` with two particle references and a rest length.

`solveClothConstraints(world, iterations)` in `js/cloth.js` runs `iterations` passes over `world.constraints`, where `iterations` is `settings.constraintIterations` with a default of 3. A constraint with both endpoints pinned is skipped, a constraint with one pinned endpoint moves the other endpoint, and a constraint with two free endpoints splits the correction between them.

At the start of each call, the solve removes a constraint from `world.constraints` when its current length exceeds `rest * settings.stretchLimit`. `settings.stretchLimit` is a multiple of the rest length and defaults to 1.5. Tearing applies to every constraint in `world.constraints`, including cloth, soft-body and rope constraints. A pointer grab is held in `world.grab` and is never a constraint, so tearing never meets it.

## Cloth

`makeClothPatch(world, origin, columns, rows, spacing)` creates `columns * rows` particles of kind `"cloth"` at `origin.x + column * spacing` and `origin.y + row * spacing`, pins row zero, adds distance constraints between horizontal and vertical neighbors, and returns the particles in row-major order.

## Soft bodies

`makeSoftBody(world, center, radius, count)` places `count` particles of kind `"soft"` on the circle of `radius` around `center` at angles `(index / count) * Math.PI * 2`, adds ring constraints between `index` and `index + 1` modulo `count` and brace constraints between `index` and `index + 2` modulo `count`, and returns the particles in index order. A loop of eight particles carries 16 constraints.

## Ropes

`makeRope(world, origin, count, spacing, pinnedStart = false, pinnedEnd = false)` places `count` particles of kind `"rope"` at `origin.x` and `origin.y + index * spacing`, adds chain constraints between consecutive particles, pins the first particle when `pinnedStart` is true and the last particle when `pinnedEnd` is true, and returns the particles in index order.

## Wind

`settings.wind` is `{ direction, strength }` with defaults `direction` 0 and `strength` 60. `direction` is an angle in radians from +x in screen coordinates, so 0 blows right and `Math.PI / 2` blows down. `strength` is an acceleration in px/s² applied to every unpinned particle in `integrateParticles` alongside gravity. Pinned particles receive no wind.

## Pinning

`pinParticle(world, particle)` sets `particle.pinned = true` and `unpinParticle(world, particle)` sets it to false. Pinned particles skip integration and the particle wall clamp. A pointer grab in `world.grab` moves its particle target even when the target is pinned. In `js/events.js`, `recordEvent(world, event)` stamps the current tick, appends the event to `world.recordedEvents` and applies it. `applyEvent(world, event)` handles the `pin` and `unpin` event types by finding the particle with `event.targetId` in `world.particles` and calling `pinParticle` or `unpinParticle`, so every particle kind pins and unpins by id. An unknown event type or a missing target id throws.

## Opening scene

`createWorld(seed, width, height)` in `js/world.js` calls `createOpeningState`. The opening state holds two cloth patches with pinned top rows, one of 10 columns and six rows at `{ x: 120, y: 60 }` with spacing 28 and one of eight columns and six rows at `{ x: 120, y: 260 }` with spacing 28. It holds one seeded soft-body loop with count eight, radius 34 and center near x 700 to 740 and y 120 to 160, whose top particle is pinned, one seeded rope with count eight, spacing 20 and origin near x 560 to 600 and y 70 to 90, whose start end is pinned, and three falling circles. Soft-body and rope positions come from `world.rng`, the generator `createRng(seed)` returns in `js/rng.js`. The opening state holds three bodies, 124 particles and 209 constraints.

## Headless checks

`check.mjs` imports the DOM-free modules and runs script-level assertions with no test functions. It checks:

- unique ids across particles and bodies, identical ids between two builds, and the circle outline.
- the opening state holds three bodies, 124 particles and 209 constraints, with a 10-column by six-row cloth patch at `{ x: 120, y: 60 }` and an eight-column by six-row cloth patch at `{ x: 120, y: 260 }`, both with spacing 28 and pinned top rows, and the second patch below the first.
- two worlds built from the same seed match position by position after 600 ticks, pinned particles stay at their tick-zero positions, and every constraint is within 2 pixels of its rest length.
- a cloth patch pinned at one corner drapes under zero wind, with movement between ticks 1199 and 1200 below 0.01 pixels, all 67 constraints within 0.2 pixels of rest, the pinned corner unmoved and the lowest particle below y 300.
- tearing past `settings.stretchLimit` removes eight of 23 fixture constraints, including a constraint with both endpoints pinned, and every remaining constraint is within 1e-6 pixels of rest.
- the soft-body loop has eight particles with ring and brace constraints and one pinned particle, the rope has eight particles with chain constraints and its start end pinned, and the soft-body and rope tick zero positions differ from a world built with `SEED + 1`.
- wind pushes unpinned particles along its direction with zero cross-axis drift, doubles the particle displacement when strength doubles, and gives pinned particles zero displacement.
- a cloth gravity override and a cloth damping override replace the world values for cloth, a damping-only cloth override falls under world gravity, an unoverridden rope uses world damping, and the world values stay unchanged.
- pinning every particle kind and unpinning soft-body and rope particles by id works through `recordEvent`, a cloth unpin applies through `applyEvent`, pinned soft-body and rope particles do not move during a step, and `applyEvent` throws on an unknown event type.
- the grab wakes and pulls a body without adding a constraint.
