# Simulation loop

The simulation advances a seeded world in fixed ticks, runs each frame through a capped catch-up clock, and renders the result with performance counters.

## Fixed ticks and catch-up

One tick has a fixed duration of `1/120` s, set by `FIXED_DT` in `js/world.js`. The frame loop adds the elapsed time since the previous frame to an accumulator. It runs one tick for each whole `FIXED_DT` in the accumulator, up to `MAX_CATCHUP_TICKS`, a value of five ticks per frame in `js/clock.js`.

A frame with less than one tick of accumulated time runs zero ticks. The leftover time under one tick carries into the next frame. A frame that reaches the cap with a whole tick or more in the accumulator drops the leftover time, and the accumulator returns to 0.

Elapsed time per frame is clamped to 0.25 s in the frame loop in `js/main.js`. A paused world runs zero ticks from the accumulator. A single-step action runs one tick while paused.

Simulation speed follows elapsed time in fixed ticks, and display frame rate sets the number of ticks per frame rather than the tick duration.

| Setting | Meaning | Value |
| --- | --- | --- |
| `FIXED_DT` | Duration of one tick | 1/120 s |
| `MAX_CATCHUP_TICKS` | Ticks at most per frame | 5 |
| Elapsed clamp | Elapsed time at most per frame | 0.25 s |
| `SUBSTEPS` | Substeps in one tick | 2 |
| Substep duration | `FIXED_DT` divided by `SUBSTEPS` | 1/240 s |

## Substeps inside one tick

Each tick divides into `SUBSTEPS` substeps, a value of two substeps. Each substep advances the world by `FIXED_DT` divided by `SUBSTEPS`. The stages of one substep run in the order below.

1. Integrate particles, with gravity, damping and wind from world settings.
2. Pull a grabbed particle or body toward the grab point.
3. Step rigid bodies under gravity and damping.
4. Find contacts between rigid bodies.
5. Resolve contacts with impulses and positional correction.
6. Solve cloth constraints for the configured number of passes per substep.
7. Collide particles with the side walls and floor.
8. Collide bodies with the side walls and floor.

The tick count increments after the last substep. Trail recording appends one position per particle and body per tick, up to `TRAIL_LENGTH` entries of 120 positions. [Cloth, soft bodies and ropes](/docs/cloth.md) describes particle integration and constraint solving in detail. [Rigid bodies and collision](/docs/bodies.md) describes body stepping, contacts and the impulse solver in detail.

The diagram shows one frame flowing through the clock, the fixed tick, the substep stages, trail recording, rendering and counters.

![A frame flows from the clock through one fixed tick, two substeps of integration, contact resolution, constraint solving and bounds collision, then trail recording, rendering and the counters.](/docs/diagrams/simulation-loop.svg)

## Seeding and determinism

`SEED` has the value 1234 in `js/world.js`. `createWorld` builds one seeded generator from `js/rng.js` for each world. Preset builders and the opening state draw from that generator in a fixed order, so the same seed builds the same positions. Stepping a world consumes no values from the generator. Wind gusts derive from simulation time.

Live pointer input enters a run as a recorded event stamped with the current tick. A replay rebuilds the preset from its seed, applies each recorded event at its tick, and steps to the recorded tick. The same seed and the same recorded events produce the same positions at a given tick. [Scenarios](/docs/scenarios.md) describes presets, saving and replay.

## World bounds and resize

The world width equals the view width. The world height equals the view height minus a floor margin of 48 px, set by `VIEW_FLOOR_MARGIN` in `js/world.js`, with a minimum height of 1 px. Particles collide with the walls and floor inside each substep, and bodies collide with the walls and floor inside each substep.

A resize sets the world width and height from the view and clamps every body position inside the resized extent. Particles take their new bounds from the next substep collision. The camera clamps to the resized world at the same time.

## Performance counters

Each tick records a step duration in milliseconds around the tick call. The step counter shows the mean of the last 60 samples. The frame rate counter shows one divided by the frame interval in seconds, rounded to a whole number. The counters update on each frame beside the tick, body, particle and constraint counts.
