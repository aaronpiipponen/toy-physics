# Cloth, soft bodies and ropes

This page describes verlet particles, cloth patches, soft bodies and ropes in the particle core, with pinning, tearing and the settings for each pass.

## Particles and constraints

Each particle carries a `position`, a `previous` position, a `kind` and a `pinned` flag. The kinds are `cloth`, `soft` and `rope`. `js/world.js` integrates particles in fixed ticks with substeps inside each tick.

Each constraint holds references to two particles and a `rest` length in pixels. `solveClothConstraints` in `js/cloth.js` runs `settings.constraintIterations` passes per substep. Each pass moves the free ends of every constraint toward the rest length.

The [requirements page](/docs/requirements.md) states the particle behavior covered here in numbered items 1 to 12 and item 14.

## World settings

`createWorld` in `js/world.js` sets the defaults in the table below. A caller sets a value on `world.settings` before stepping the world.

| Setting | Meaning | Default |
| --- | --- | --- |
| `gravityY` | Downward acceleration in pixels per second squared | 300 |
| `damping` | Velocity factor per integration step, dimensionless | 0.99 |
| `constraintIterations` | Constraint passes per substep | 3 |
| `wind` | Acceleration in pixels per second squared, as an `{ x, y }` pair applied to every particle. The x component receives a deterministic gust multiplier from simulation time each substep, with periods of 3.7 seconds and 1.3 seconds. The multiplier strengthens, weakens and briefly reverses the breeze. A wind x value of 0 gives a gust term of 0 at every tick | `{ x: 140, y: 0 }` |
| `stretchLimit` | Tear threshold as a ratio of rest length, dimensionless | 1.5 |

An entry in `settings.kinds` for a kind overrides `gravityY` and `damping` for particles of that kind. A missing entry falls back to the world value, and a missing field in an entry falls back to the world value for that field.

## Cloth

`makeClothPatch(world, origin, columns, rows, spacing)` in `js/cloth.js` places a grid of `cloth` particles at `spacing` pixels. The top row carries `pinned` set. Horizontal and vertical neighbor pairs carry constraints with `rest` from the endpoint distance.

The opening state holds two cloth patches. Each patch has 10 columns, six rows and a spacing of 28 pixels.

## Soft bodies

`makeSoftBody(world, center, radius, segments)` in `js/cloth.js` places `soft` particles on a closed loop. Particle 0 sits at the top of the loop and carries `pinned` set. Ring constraints join neighboring particles.

The opening state holds one soft body loop with a radius of 40 pixels and eight segments. The pinned top particle sits at a y coordinate from 56 pixels to under 72 pixels, from the seeded generator. The loop hangs below that point.

## Ropes

`makeRope(world, origin, segments, spacing, pinStart, pinEnd)` in `js/cloth.js` places a vertical chain of `rope` particles. Consecutive particles carry a constraint with `rest` equal to `spacing`. `pinStart` pins the first particle and `pinEnd` pins the last particle, independently of each other.

The opening state holds one rope with 10 segments at a spacing of 24 pixels, with the start pinned and the end free.

## Pinning

The makers set `pinned` at placement time. `pinParticle(world, particle)` in `js/cloth.js` sets the flag at runtime and copies `position` into `previous`, so the particle holds its current position with zero velocity. `unpinParticle(world, particle)` clears the flag and touches nothing else.

Integration skips a pinned particle. In the constraint pass, a pinned end acts as an anchor and the free end takes the full correction.

## Tearing

At the start of each call, `solveClothConstraints` drops every constraint with a current length greater than `rest` times `settings.stretchLimit`, before the iteration passes run. The solver runs once per substep inside the fixed tick, so the check runs once per substep, for every constraint in `world.constraints`. A torn constraint has no return path.

`world.particles` contains both endpoint particles after a tear. The renderer draws each constraint in `world.constraints` and the counters read the lengths of `world.particles` and `world.constraints`, so a tear shows in the drawing and in the counters at the next frame. The default `stretchLimit` is 1.5.

## Seeded placement and the headless check

The opening soft body and the rope origin come from `world.rng.next()` in a fixed order. The soft body center x comes from `780 + next * 120`. The soft top point comes from `56 + next * 16`, and the center sits 40 pixels below the top point. The rope origin x comes from `740 + next * 140` at a y of 40 pixels.

`check.mjs` steps two identical opening worlds for 600 ticks and compares every particle and body position. The check asserts pinned particles at their tick zero positions, a constraint length tolerance of 2 pixels at settle, an opening constraint count of 225 under the default stretch limit, the soft and rope particle counts and end pinning, wind displacement under zero gravity, a torn rope constraint beside an intact rope constraint, a runtime pinned particle that holds position and falls after unpinning, and cloth particles at their tick zero positions under a zero gravity kind override.

The check also samples ticks 2400 to 4800 and asserts a cloth corner x range of at least 30 pixels, a rope end x range of at least 50 pixels, a soft bottom x range of at least 15 pixels, a rope bend of at least 6 pixels, and a loop bow of at least 2 pixels.
