# Cloth and soft bodies

The playground simulates particles connected by distance constraints as cloth patches, soft-body loops and ropes.

## Fixed-step simulation

The simulation advances in fixed ticks of 1/120 second with two substeps per tick. Each substep integrates the particles, pulls any grabbed target, steps the bodies, solves the constraints, and clamps particles and bodies inside the world walls.

Each particle has a unique integer id, a kind, a position, a previous position and a pinned flag. Verlet integration derives the particle velocity from the difference between its position and its previous position.

## World settings

| Setting | Default | Effect |
|---|---|---|
| `settings.gravityY` | 900 pixels per second squared | Accelerates every unpinned particle downward. |
| `settings.damping` | 0.99 | Scales an unpinned particle's velocity on each substep. |
| `settings.kinds` | `{}` | Maps a particle kind to optional `gravityY` and `damping` values that replace the world values for that kind. |
| `settings.constraintIterations` | 3 | Sets the number of constraint solve passes per substep. |
| `settings.wind` | `{ x: -200, y: 0 }` | The wind acceleration in pixels per second squared at full strength, applied along its direction to every unpinned particle. |
| `settings.windGust` | `1` | The fraction from 0 to 1 of the wind strength that falls away at the low point of a cycle. A value of 1 drops the wind to zero at the low point. |
| `settings.windPeriod` | `4 seconds` | The duration of one wind strength cycle. |
| `settings.stretchLimit` | 8 pixels | The extension beyond a constraint rest length at which the constraint breaks. |

The wind strength starts at full strength at tick zero, falls smoothly to `1 - settings.windGust` of full strength halfway through `settings.windPeriod`, and returns to full strength at the end of the period. The wind direction lies along `settings.wind`.

Unpinned particles clamp to the floor and the side walls. Pinned particles skip integration and wall clamps.

## Cloth patches

A cloth patch is a grid of `cloth` particles at a spacing with distance constraints between horizontal and vertical neighbors. Each constraint rest length is the initial neighbor distance, and the top row is pinned.

The opening world holds two cloth patches of 10 columns by six rows at a spacing of 28 pixels, with origins at x 120 pixels and y 60 pixels, and at x 120 pixels and y 260 pixels. Cloth placement is the same for every seed. The wind holds both opening patches within the stretch limit, and both patches sway while the pinned top rows hold their positions.

## Soft-body loops

A soft-body loop is a closed ring of `softbody` particles around a center at a radius, with the first particle at the top. One constraint joins each consecutive pair, including the last particle to the first, at a rest length equal to the initial chord length. Internal constraints join pairs of particles across the loop at the initial distance between them. These constraints hold the ring open and keep it closed as it rocks in the wind. The top particle can be pinned.

The opening world holds one loop of 10 particles at a radius of 24 pixels with its top particle pinned and 15 constraints.

## Ropes

A rope is a vertical chain of `rope` particles downward from an origin at a spacing, with one constraint between each consecutive pair at a rest length equal to the spacing. The first end and the last end can each be pinned.

The opening world holds one rope of eight particles at a spacing of 10 pixels with the first particle pinned and the last particle free. The pinned first particle holds its position while the free lower end swings as the wind strength cycles.

## Seeded placement

The world seed initializes the one seeded generator. The same seed reproduces tick-zero ids and positions. The opening loop center is placed between x 36 and 52 pixels and between y 432 and 448 pixels, and the opening rope origin is placed between x 90 and 110 pixels and between y 420 and 440 pixels. Loop and rope placement varies with the seed, while the cloth patches and the three falling circles sit at fixed positions.

## Pinning

Pinning marks a particle as pinned, so the particle holds its current position. In constraints a pinned particle acts as a fixed anchor. Runtime pin and unpin actions change that state, so an unpinned particle integrates again.

Runtime pin and unpin are recorded events of types `pin` and `unpin` that carry the target particle id and apply at their recorded tick. These events are the one pin path.

## Tearing

Every distance constraint breaks when the distance between its endpoints exceeds its rest length plus `settings.stretchLimit`, which defaults to 8 pixels. Tearing applies to extension only. Tearing runs at the start of every constraint solve, before the solve passes, and applies to every constraint of every kind and to constraints with pinned endpoints.

Tearing deletes a torn constraint from the world constraint list in place, and the order of the other constraints does not change. A torn constraint is not restored or reconnected, and its particles continue to simulate. The pointer grab is not a constraint, so tearing does not affect a grab.

## Cloth drape check

The headless check lifts every unpinned cloth particle 12 pixels with wind set to zero, steps the world 600 ticks, and requires every cloth constraint length to lie within 0.1 pixels of its rest length and every cloth particle to move no more than 0.1 pixels on the following tick. It also requires every unpinned cloth particle to move downward more than 10 pixels as the patches settle.

## Wind motion check

The headless check steps a fresh opening world through tick 2400 and samples ticks 600, 720, and every 120 ticks to tick 2400. It requires a bottom-row particle of each cloth patch to move more than 20 pixels in x, the rope free lower end to move more than 10 pixels in x, and the soft-body loop bottom to move more than 8 pixels in x. At every sample it also requires the pinned rope top and loop top to hold their positions, the loop to span more than 40 pixels in width and height, the world to hold 230 constraints, and every constraint length to lie within 2 pixels of its rest length.
