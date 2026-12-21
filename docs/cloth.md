# Cloth and soft-body simulation

This page describes how the playground simulates cloth patches, soft bodies and ropes from particles, constraints, wind and pinning.

## Particles and integration

The simulation advances in fixed ticks of 1/120 second, and each tick runs two substeps. Every particle carries an `id`, a `kind`, a `position`, a `previous` position and a `pinned` flag. Particle kinds are `"cloth"`, `"soft"` and `"rope"`.

Each substep moves an unpinned particle by its damped previous displacement plus gravity and wind, with gravity and wind scaled by the substep length squared. Gravity comes from `settings.gravityY` and damping from `settings.damping`, which defaults to 0.9999 per substep. A kind's entry in `settings.kinds` overrides the world gravity or damping for particles of that kind through its `gravityY` and `damping` fields.

Particles clamp to the floor at `world.height` and to the side walls at 0 and `world.width`, and a clamp sets the particle's previous position to the clamped position. Integration, the wall clamps and the constraint pass leave a pinned particle at its position. A pointer grab in `world.grab` moves its target through `pullGrab` regardless of the `pinned` flag.

## Cloth

`makeClothPatch(world, origin, columns, rows, spacing)` appends a grid of `columns` by `rows` particles of kind `"cloth"` at `spacing`, starting at `origin`, each with a fresh id from `world.nextId`. The top row is pinned. The patch adds a distance constraint between each particle and its neighbor to the right and between each particle and its neighbor below. The function returns the particles in row order.

## Soft bodies

`makeSoftBody(world, center, radius, count)` appends `count` unpinned particles of kind `"soft"` around `center` at `radius`, with index 0 at the top, each with a fresh id from `world.nextId`. It adds a distance constraint between each adjacent pair in the loop, including the closing constraint from the last particle back to index 0. For a `count` greater than three, it also adds a distance constraint from the particle at index `i` to the particle at index `i + 2` for each index with `i + 2 < count`, so the loop is a closed braced ring. The function returns the particles in loop order, top first.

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

`createOpeningState` builds two cloth patches of 10 columns by six rows at spacing `Math.min(28, world.width / 26)` with origins `{ x: Math.max(spacing, world.width * 0.1), y: world.height * 0.11 }` and `{ x: world.width * 0.5, y: world.height * 0.36 }`. It places three falling circles at `{ x: world.width * 0.208, y: world.height * 0.148 }` radius 18, `{ x: world.width * 0.333, y: world.height * 0.074 }` radius 14 and `{ x: world.width * 0.438, y: world.height * 0.222 }` radius 22. Their horizontal velocities are `60`, `-75` and `90` world units per second, with zero vertical velocity.

`createOpeningState` adds a soft body of eight particles at radius 16 around `{ x: world.width * 0.25 + world.rng.next() * 40, y: world.height * 0.84 + world.rng.next() * 10 }` with its top particle pinned, and a rope of six particles at spacing 10 from `{ x: Math.max(20, world.width * 0.05) + world.rng.next() * 30, y: world.height * 0.78 + world.rng.next() * 10 }` with its start pinned. The soft-body center and the rope origin draw from `world.rng` under the world seed.

`check.mjs` runs headless in Node and checks the opening world ids, the seeded placement and kinds, the braced soft body as a closed ring of perimeter constraints and two-step chord constraints, the structure of the rope, the per-kind gravity and damping overrides, `settings.constraintIterations`, wind and pinned particles ignoring wind, the grab pull, recorded events, pin and unpin of a particle of every kind, and release from rest when a moving pinned particle is unpinned.

The script also checks the responsive opening layout at 360x640, 390x750 and 960x540, where both cloth patches sit side by side with the right patch lower, every opening particle and body starts inside the canvas, the world holds 227 constraints at tick 600 with every length within 2 pixels of rest length, every particle lies strictly inside the canvas walls at tick 600, and every body lies inside the canvas at tick 600.

In the 960x540 world it checks that cloth, soft and rope particles each move more than 0.5 pixels between ticks 2400 and 2460, and that the 960x540 world holds 227 constraints with every particle strictly inside its walls at tick 2460. It checks the constraint lengths of a windless draped cloth patch within 2 pixels of rest length, and tearing past `settings.stretchLimit`, including a compressed pair that does not tear, a stretched pair with both endpoints pinned that tears and a stretched soft-body loop.
