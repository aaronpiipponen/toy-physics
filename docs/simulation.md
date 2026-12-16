# Simulation

The world advances verlet particles and rigid bodies in fixed ticks seeded from one generator.

## Fixed ticks and particles

`js/world.js` defines `FIXED_DT` at 1/120 second and `SUBSTEPS` at 2. Each call to `stepWorld`
advances one tick through both substeps. Particles live in `world.particles` and store `position`,
`previous`, `pinned`, `kind` and a unique `id` from `world.nextId`.

Each substep integrates unpinned particles with gravity, wind and damping from `world.settings`.
`gravityY` is an acceleration in px/s², `damping` scales inherited velocity, and `windX` and
`windY` add acceleration in px/s². `settings.kindGravity` and `settings.kindDamping` map a particle
kind (`cloth`, `soft`, `rope`) to a value that overrides the world value for that kind.

Particles collide with the floor at `world.height` and the side walls at `0` and `world.width`.

## Cloth, soft bodies and ropes

`js/cloth.js` provides the particle makers.

- `makeClothPatch(world, origin, columns, rows, spacing)` places a cloth grid with structural
  constraints between horizontal and vertical neighbors and pins its top row.
- `makeSoftBodyLoop(world, center, radius, segments)` places particles around a circle with
  constraints around the closed loop.
- `makeRope(world, start, end, segments, pinStart, pinEnd)` places a chain between two points.
  Each end can be pinned or free.

Every maker stamps a fresh id from `world.nextId`.

## Constraints and tearing

Distance constraints in `world.constraints` hold two particles at `rest`. `solveClothConstraints`
runs `settings.constraintIterations` passes per substep. A pinned endpoint keeps its position and
the other endpoint takes the correction; when both are free each takes half.

A constraint breaks when its current length passes `rest * stretchLimit`. The default
`stretchLimit` is `BREAK_STRETCH` (4). A broken constraint is removed from `world.constraints`.
A pointer grab is not a constraint and never breaks.

## Pinning

`pinParticle(world, particle)` pins a particle at its current position and `unpinParticle(world,
particle)` lets it move again. Pin and unpin actions enter the world as recorded events through
`js/events.js`.

## See also

- [Rigid bodies](/docs/rigid-bodies.md)
- [Interaction](/docs/interaction.md)
- [Scenarios](/docs/scenarios.md)
- [Requirements](/docs/requirements.md)
