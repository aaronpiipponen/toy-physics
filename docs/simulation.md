# Particles, cloth, soft bodies and ropes

Particles, cloth patches, soft-body loops and ropes live in the fixed-step world in `js/world.js` and are built by `js/cloth.js`.

## Particles

Each particle is a verlet point with a position, a previous position, a pinned flag, a kind (`cloth`, `soft`, `rope` or `particle`) and a unique id from `world.nextId`. The world advances in fixed ticks of `FIXED_DT` seconds with `SUBSTEPS` substeps per tick, so a saved scenario replays to identical positions at a given tick. All randomness comes from the seeded generator in `js/rng.js`.

Gravity and damping come from `world.settings` (`gravityY` in pixels per second squared, `damping` as the share of velocity kept per substep). A per-kind override in `settings.perKind` (for example `perKind.cloth.gravityY`) replaces the world value for particles of that kind only. A particle may also carry its own `gravityY` or `damping`. Wind applies through `settings.wind` (`{ x, y }` in pixels per second squared); `settings.windX` and `settings.windY` are accepted as the same force. Particles collide with the floor and the side walls of the world.

## Cloth

`makeClothPatch(world, origin, columns, rows, spacing)` places a grid of particles at the given spacing in pixels, joins neighbors with structural distance constraints, and pins the top row. `solveClothConstraints(world, iterations)` runs the constraint pass the given number of times; the world setting `constraintIterations` supplies that count in the step.

## Soft bodies and ropes

`makeSoftBody(world, center, radius, count)` places particles in a closed loop and joins neighbors and chords with internal constraints. `makeRope(world, start, count, spacing, pinnedStart)` builds a vertical chain of particles joined by neighbor constraints; the first particle is pinned when `pinnedStart` is true, and the rope is free when it is false.

## Pinning and tearing

`pinParticle(world, particle)` holds a particle at its current position and `unpinParticle(world, particle)` releases it; both are reached at runtime through the `pin` and `unpin` recorded events in `js/events.js`. A constraint breaks when its stretch — current length divided by rest length — passes a stated limit: the constraint's own `breakStretch` when set, otherwise the world setting `stretchLimit`. A drag is not a constraint and never breaks.
