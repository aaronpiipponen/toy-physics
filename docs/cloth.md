# Cloth, soft bodies and ropes

This page describes particles, distance constraints, cloth patches, soft-body loops, ropes, pinning and tearing.

## Particles and the step

A world advances in fixed ticks of 1/120 second with two substeps per tick. Each particle carries an `id`, a `kind`, a `position`, a `previous` position and a `pinned` flag.

Each substep integrates unpinned particles with gravity, damping and wind, pulls a grab, steps bodies, breaks overstretched constraints and satisfies the remaining distance constraints, then clamps particles and bodies to the walls and floor. Pinned particles skip integration and wall clamps. A distance constraint holds a pair of particles at its rest length, and the solver runs `settings.constraintIterations` passes over the world's constraints each substep.

## World settings

`settings.gravityY` defaults to 900 pixels per second squared and `settings.damping` defaults to 0.99. `settings.kinds` maps a particle kind to optional `{ gravityY, damping }` overrides that replace the world values for that kind. An absent kind or field falls back to the world values and a zero override is honored.

`settings.constraintIterations` defaults to three and sets the solver passes per substep. `settings.wind` defaults to `{ x: 120, y: 0 }` and is a wind acceleration in pixels per second squared applied to every unpinned particle in both axes, with no per-kind override. `settings.stretchLimit` defaults to two and is the multiple of a constraint's rest length above which the constraint breaks.

## Cloth

A cloth patch is a grid of `"cloth"` particles at a spacing with structural distance constraints between horizontal and vertical neighbors at their rest lengths, and its top row is pinned. The opening state places two cloth patches. One sits at `{ x: 120, y: 60 }` with 10 columns, six rows and spacing 28 px. The other sits at `{ x: 120, y: 240 }` with eight columns, five rows and spacing 20 px.

## Soft-body loops

A soft-body loop is a closed ring of `"soft"` particles spaced around a center at a radius, with one distance constraint between each neighboring pair and a final constraint closing the ring from the last particle to the first. All its particles are free. The opening state places one loop of 12 segments and radius 46 px.

## Ropes

A rope is a chain of `"rope"` particles from a start point to an end point with distance constraints between neighbors. Its first and last particles are pinned or free independently. The opening state places one rope of 12 segments, pinned at its first particle and free at its last.

## Seeded placement

The opening soft-body loop and rope are placed from the world's seeded generator. The loop center, rope start and rope end are the values the generator produces for the world seed, so two worlds built with the same seed hold them at the same positions. Only building the opening state consumes the generator. The two cloth patches and the three falling circles sit at fixed positions.

## Pinning

`pinParticle` and `unpinParticle` set and clear a particle's `pinned` flag. A pin or unpin action is recorded with its tick and applied to the particle named by its `id`. A pin event holds that particle at its current position through further steps unless a pointer grab moves it, and an unpin event lets it integrate again.

A pinned endpoint of a distance constraint holds fixed while the solver moves only the other endpoint. The solver skips a constraint with both endpoints pinned.

## Tearing

At the start of each constraint solve, the solver drops every constraint whose current length exceeds its rest length times `settings.stretchLimit` from the world's constraint list. A constraint at or below the limit is kept. Tearing applies to every constraint in the world, including cloth, soft-body and rope constraints. A pointer grab is not a constraint and is never torn. Breaking a constraint leaves its particles and pins in the world. The limit is set world-wide by `settings.stretchLimit`, with no per-kind override.
