# Cloth and soft bodies

The playground simulates particles connected by distance constraints as cloth patches, soft-body loops and ropes.

## Fixed-step simulation

The simulation advances in fixed ticks of 1/120 second with 2 substeps per tick. Each substep integrates the particles, pulls any grabbed target, steps the bodies, solves the constraints, and clamps particles and bodies inside the world walls.

Each particle has a unique integer id, a kind, a position, a previous position and a pinned flag. Verlet integration derives the particle velocity from the difference between its position and its previous position.

## World settings

| Setting | Default | Effect |
|---|---|---|
| `settings.gravityY` | 900 pixels per second squared | Accelerates every unpinned particle downward. |
| `settings.damping` | 0.99 | Scales an unpinned particle's velocity on each substep. |
| `settings.kinds` | `{}` | Maps a particle kind to optional `gravityY` and `damping` values that replace the world values for that kind. |
| `settings.constraintIterations` | 3 | Sets the number of constraint solve passes per substep. |
| `settings.wind` | `{ x: -200, y: 0 }` | An acceleration in pixels per second squared applied to every unpinned particle of every kind. Wind has no per-kind override. |
| `settings.stretchLimit` | 8 pixels | The extension beyond a constraint rest length at which the constraint breaks. |

Unpinned particles clamp to the floor and the side walls. Pinned particles skip integration and wall clamps.

## Cloth patches

A cloth patch is a grid of `cloth` particles at a spacing with distance constraints between horizontal and vertical neighbors. Each constraint rest length is the initial neighbor distance, and the top row is pinned.

The opening world holds two cloth patches of 10 columns by 6 rows at spacing 28, with origins `{ x: 120, y: 60 }` and `{ x: 120, y: 260 }`. Cloth placement is the same for every seed.

## Soft-body loops

A soft-body loop is a closed ring of `softbody` particles around a center at a radius, with particle 0 at the top. One constraint joins each consecutive pair, including the last particle to the first, at a rest length equal to the initial chord length. The top particle can be pinned.

The opening world holds one loop of 10 particles at radius 24 with its top particle pinned.

## Ropes

A rope is a vertical chain of `rope` particles downward from an origin at a spacing, with one constraint between each consecutive pair at a rest length equal to the spacing. The first end and the last end can each be pinned.

The opening world holds one rope of 8 particles at spacing 10 with the first particle pinned and the last particle free.

## Seeded placement

The world seed seeds the one generator in `js/rng.js`. The opening loop center is drawn from `world.rng.next()` over x 36 to 52 and y 432 to 448. The opening rope origin is drawn over x 90 to 110 and y 420 to 440. Loop and rope placement vary with the seed. The cloth patches and the three falling circles sit at fixed positions. The same seed reproduces tick-zero ids and positions.

## Pinning

Pinning a particle sets its pinned flag, so the particle holds its current position. In constraints a pinned particle acts as a fixed anchor. Runtime pinning goes through `pinParticle` in `js/cloth.js`, and runtime unpinning goes through `unpinParticle`. Unpinning clears the flag, so the particle integrates again.

Runtime pin and unpin are recorded events of types `pin` and `unpin` that carry the target particle id and apply at their recorded tick. These events are the one pin path.

## Tearing

Every constraint in `world.constraints` breaks when the distance between its endpoints exceeds its rest length plus `settings.stretchLimit`, which defaults to 8 pixels. Tearing tests extension only and never compression. Tearing runs at the start of every constraint solve, before the solve passes, and applies to every constraint of every kind and to constraints with pinned endpoints.

Tearing deletes a torn constraint from `world.constraints` in place, and the order of the other constraints does not change. A torn constraint is never restored or reconnected, and its particles continue to simulate. The pointer grab lives in `world.grab`, which is not a constraint, so tearing never touches a grab.
