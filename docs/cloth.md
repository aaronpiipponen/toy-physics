# Cloth, soft bodies and ropes

This page describes cloth patches, soft-body loops, ropes, distance constraints, pinning and tearing in the physics playground.

## Particles

The simulation advances verlet particles in fixed ticks of 1/120 second with two substeps in each tick. Each particle holds an id, a kind, a position, a previous position and a pinned flag. The kinds are `cloth`, `softBody` and `rope`. Every particle and body receives a unique integer id from the world counter in build order.

## Movement and walls

In each substep, gravity and wind add acceleration to every unpinned particle and damping scales its position delta. `settings.kinds` maps a kind to optional `gravityY` and `damping` overrides that replace the world values for that kind, including a zero value. Wind adds `windX * gust * dt * dt` to the x position delta and `windY * gust * dt * dt` to the y position delta of an unpinned particle, with `gust = 1 + windGust * sin(2π * tick / (120 * windPeriod))` shared by both substeps of a tick. Wind does not act on bodies.

The floor sits 48 pixels above the bottom of the world, and the renderer draws its line there. Unpinned particles clamp to the floor and side walls. Pinned particles are not integrated, are not moved by constraints and are not clamped.

## Cloth patches

A cloth patch is a grid of particles with structural constraints between horizontal and vertical neighbors. The top row is pinned.

## Soft-body loops

A soft-body loop is a ring of particles with constraints between each particle and the next, wrapping from the last particle back to the first. The loop adds internal constraints joining particles halfway around the loop, one per opposite pair for an even count and one per particle for an odd count. The opening soft-body loop has 10 particles and 15 constraints and pins its top particle.

## Ropes

A rope is a chain of particles joined by constraints, with optional pinned start and end. The opening rope has nine particles, a pinned start and a free end.

## Distance constraints

Each distance constraint holds two particles at a rest length and stores no other state. In each substep, the step breaks constraints past the stretch limit and then runs the constraint solver `settings.constraintIterations` times. The solver moves both free endpoints or anchors a pinned endpoint. Cloth, soft-body and rope constraints share one world constraint list and one solver.

## Pinning

Pinning a particle holds it at its current position, and unpinning lets it integrate again. Runtime pin and unpin actions enter through recorded `pin` and `unpin` events that carry the target particle id. A recorded event applies at the tick it is stamped with.

## Tearing

A constraint breaks when its current length is greater than its rest length times `settings.stretchLimit`. In each substep, the step checks every constraint in the world before the solver runs. A broken constraint is removed from the world constraint list, stops drawing and drops out of the constraint counter.

## World settings

| Setting | Default | Effect |
|---|---|---|
| `gravityY` | 900 pixels per second squared | Vertical gravity acceleration applied to unpinned particles. |
| `damping` | 0.99 per substep | Scales each unpinned particle's position delta per substep. |
| `constraintIterations` | 3 solver passes per substep | Number of solver passes in each substep. |
| `kinds` | empty | Maps a kind to optional `gravityY` and `damping` overrides. |
| `windX` | 300 pixels per second squared | Base horizontal wind acceleration applied to unpinned particles, scaled by the gust factor. |
| `windY` | 0 pixels per second squared | Base vertical wind acceleration applied to unpinned particles, scaled by the gust factor. |
| `windGust` | 0.6 | Amount by which the sinusoidal gust factor varies wind strength around 1. |
| `windPeriod` | 4 seconds | Period of the wind gust. |
| `stretchLimit` | 1.5 times rest length | A constraint breaks when its length exceeds its rest length times this value. |
