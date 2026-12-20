# Cloth and soft-body simulation

This page describes how the playground simulates cloth patches, soft bodies and ropes from particles, constraints, wind and pinning.

## Particles and integration

The simulation advances in fixed ticks of 1/120 second, and each tick runs two substeps. Every particle carries an `id`, a `kind`, a `position`, a `previous` position and a `pinned` flag. Particle kinds are `"cloth"`, `"soft"` and `"rope"`.

Each substep moves an unpinned particle by its damped previous displacement plus gravity and wind, with gravity and wind scaled by the substep length squared. Gravity comes from `settings.gravityY` and damping from `settings.damping`. A kind's entry in `settings.kinds` overrides the world gravity or damping for particles of that kind through its `gravityY` and `damping` fields.

Particles clamp to the floor at `world.height` and to the side walls at 0 and `world.width`, and a clamp sets the particle's previous position to the clamped position. Integration, the wall clamps and the constraint pass leave a pinned particle at its position. A pointer grab in `world.grab` moves its target through `pullGrab` regardless of the `pinned` flag.

## Cloth

`makeClothPatch(world, origin, columns, rows, spacing)` appends a grid of `columns` by `rows` particles of kind `"cloth"` at `spacing`, starting at `origin`, each with a fresh id from `world.nextId`. The top row is pinned. The patch adds a distance constraint between each particle and its neighbor to the right and between each particle and its neighbor below. The function returns the particles in row order.

## Soft bodies

`makeSoftBody(world, center, radius, count)` appends `count` unpinned particles of kind `"soft"` around `center` at `radius`, with index 0 at the top, each with a fresh id from `world.nextId`. It adds a distance constraint between each adjacent pair in the loop, including the closing constraint from the last particle back to index 0. The function returns the particles in loop order, top first.

## Ropes

`makeRope(world, origin, count, spacing, pinStart = false, pinEnd = false)` appends a chain of `count` particles of kind `"rope"` straight down from `origin` at `spacing`, each with a fresh id from `world.nextId`. It adds one distance constraint between each adjacent pair. The first particle is pinned when `pinStart` is true and the last particle is pinned when `pinEnd` is true. The function returns the particles in chain order from `origin` downward.

## Constraints and tearing

`world.constraints` holds `{ a, b, rest }` distance constraints. Each substep calls `solveClothConstraints` with `settings.constraintIterations` iterations over the list. A constraint with one pinned endpoint moves the free endpoint to the rest length. A constraint with two unpinned endpoints moves both endpoints by half the correction, and a constraint with two pinned endpoints is not corrected. A constraint whose endpoints coincide is skipped.

`settings.stretchLimit` is a length in world units and defaults to 24. Before a constraint is solved, the pass compares its current length with its rest length. When the current length exceeds the rest length by more than `settings.stretchLimit`, the pass removes that constraint from `world.constraints`. The length comparison applies to every constraint in the list, including a pair with both endpoints pinned. A constraint shorter than its rest length does not break.

A pointer grab is stored in `world.grab` and is not a constraint, so tearing never applies to it.

## Wind

`settings.wind` is a `{ x, y }` acceleration in world units per second squared, with default `{ x: 300, y: 0 }`. Each substep adds the wind acceleration multiplied by the substep length squared to the position update of every unpinned particle.

## Pinning

`pinParticle(world, particle)` sets `particle.pinned` to true and `unpinParticle(world, particle)` sets it to false and copies `particle.position` into `particle.previous`, so the next step starts the particle from rest. Recorded events of type `"pin"` and `"unpin"` carry a `targetId` and apply the matching function to the particle with that id through `js/events.js`. A pin holds a particle's position against integration, wall clamps and constraint corrections until an unpin. A pointer grab in `world.grab` moves its target in `pullGrab` independently of the pin.

## Opening scene and check

`createOpeningState` builds two cloth patches of 10 columns by 6 rows at spacing 28 with origins `{ x: 120, y: 60 }` and `{ x: 120, y: 300 }`, three falling circles, a soft body of 8 particles at radius 16 with its top particle pinned, and a rope of 6 particles at spacing 10 with its start pinned. The soft-body center and the rope origin draw from `world.rng` under the world seed.

`check.mjs` runs headless in Node and checks the opening world ids, the seeded placement and kinds, the structure of the soft body and the rope, the per-kind gravity and damping overrides, `settings.constraintIterations`, wind and pinned particles ignoring wind, the grab pull, recorded events, pin and unpin of a particle of every kind, release from rest when a moving pinned particle is unpinned, the opening scene holding 221 constraints with every length within 2 pixels of rest length at tick 600, the constraint lengths of a windless draped cloth patch within 2 pixels of rest length, and tearing past `settings.stretchLimit`, including a compressed pair that does not tear and a stretched pair with both endpoints pinned that tears.
