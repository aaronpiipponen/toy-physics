# Cloth, soft bodies, ropes, pinning and tearing

This page describes particles, distance constraints, cloth patches, soft bodies, ropes, wind, pinning, unpinning and tearing in the simulation core.

## Particles and distance constraints

Each particle carries the fields in the table below.

| Field | Meaning |
| --- | --- |
| `id` | Identity number stamped at creation |
| `kind` | Particle type, one of cloth, soft or rope |
| `position` | Current position in pixels |
| `previous` | Position at the start of the substep in pixels |
| `pinned` | Whether integration and wall clamps skip the particle |

A world carries a `nextId` counter starting at one. Each maker stamps the current counter value as the particle `id` and advances the counter by one, so ids increase in creation order and each added particle receives a distinct id.

Each distance constraint carries an endpoint field `a`, an endpoint field `b` and a rest length field `rest` in pixels. The constraint solver moves the free endpoints toward the rest length on each iteration. Two pinned endpoints receive no movement from the solver.

World settings carry the values in the table below.

| Setting | Default | Meaning |
| --- | --- | --- |
| `gravityY` | 900 pixels per second squared | Downward acceleration for particles |
| `damping` | 0.99 | Fraction of verlet velocity carried into each substep |
| `constraintIterations` | 3 | Constraint solver iterations in each substep |
| `windX` | 120 pixels per second squared | Horizontal acceleration for particles |
| `stretchLimit` | 2 | Unitless tearing ratio applied to each rest length |

The `kinds` setting maps a particle kind to optional `gravityY` and `damping` overrides. Integration reads the override for the particle kind when present and reads the world value otherwise. The `kinds` setting carries a `rope` entry with `damping` 0.999 by default, so rope particles carry more of their verlet velocity between substeps than the world damping of 0.99 gives.

## Cloth patches

`makeClothPatch` places particles in rows and columns at a spacing in pixels. The top row carries `pinned` equal to true, and each row hangs from the row above through vertical constraints. Horizontal constraints join neighboring particles in each row.

## Soft bodies

`makeSoftBody` places particles evenly on a circle. Perimeter constraints join consecutive particles, and a closing constraint joins the last particle to the first particle. The rest length of each perimeter constraint comes from the placed positions. For an even segment count, diametral constraints join each particle to the particle opposite it across the circle, with rest length from the placed positions, in addition to the perimeter and closing constraints.

## Ropes

`makeRope` places particles in a row along the positive x direction at a spacing in pixels. Constraints join consecutive particles with a rest length equal to the spacing. Each particle carries `pinned` equal to `pinnedStart && index === 0`. An omitted `pinnedStart` argument gives the first particle a `pinned` value of `undefined`. An explicit false argument gives the first particle a `pinned` value of false. A true argument gives the first particle a `pinned` value of true and gives every other particle a `pinned` value of false.

## Wind

Integration adds `windX` multiplied by the squared substep duration to the x move of each particle with `pinned` equal to false. The wind step applies to every kind.

## Pinning and unpinning

`pinParticle(world, particle)` sets `pinned` to true and copies the current position into `previous`, so the verlet velocity at the pin position is zero. Integration and wall clamps skip a pinned particle, and a constraint with one pinned endpoint moves the free endpoint. `unpinParticle(world, particle)` sets `pinned` to false and changes no position field, so the particle resumes from rest at the pin position.

## Tearing

At the head of each constraint solver call, `solveClothConstraints` removes each constraint with a current length greater than `rest` multiplied by `settings.stretchLimit`. The default value of `stretchLimit` is 2, so a constraint breaks when the current length passes twice the rest length. The filter reads every constraint in `world.constraints`, covering cloth, soft body and rope constraints under one rule.
