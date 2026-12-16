# Simulation loop

The simulation loop advances the world in fixed ticks and records step timing statistics for the HUD counters.

The diagram shows elapsed time entering the fixed tick clock, each tick running the substep sequence, and step durations deriving the timing statistics.

![Elapsed time feeds a fixed tick clock capped at five ticks per frame. Each tick runs a substep sequence and increments the tick counter before the frame renders. Step durations derive the step timing statistics along a dashed relationship.](/docs/diagrams/simulation-loop.svg)

## Fixed ticks

`js/world.js` defines `FIXED_DT` as `1 / 120` seconds and `SUBSTEPS` as 2. A tick has a duration of `FIXED_DT`. Each substep uses the duration `FIXED_DT / SUBSTEPS`.

`stepWorld` in `js/world.js` runs the substeps for one tick and increments `world.tick` by one after the substeps complete.

## Substep order

Each substep runs the following calls in order.

1. `pullGrab(world)`
2. `integrateParticles(world, dt)`
3. `stepRigidBodies(world, dt)`
4. `solveContacts(world, dt)`
5. `solveClothConstraints(world, world.settings.constraintIterations)`
6. `collideParticles(world)`
7. `collideBodies(world)`

`pullGrab` and `integrateParticles` act on particles. `stepRigidBodies` integrates rigid bodies. `solveContacts` resolves body contacts. `solveClothConstraints` satisfies distance constraints. `collideParticles` and `collideBodies` clamp particles and bodies inside the world bounds.

## Frame clock

The `frame` function in `js/main.js` computes elapsed seconds from successive `performance.now()` readings and caps the value at 0.25 seconds with `Math.min(0.25, ...)`. A paused frame computes the elapsed value and skips the clock and stepping calls.

`advanceClock` in `js/clock.js` adds the elapsed value to `clock.accumulator`. The function runs one step for each whole `FIXED_DT` span in the accumulator, up to `MAX_CATCHUP_TICKS` ticks in one frame, and subtracts `FIXED_DT` for each tick run. `MAX_CATCHUP_TICKS` is 5. A leftover accumulator value at or above one tick after the cap clears to 0.

The frame callback in `js/main.js` calls `stepWorld` inside `advanceClock` for each due tick while the simulation plays. After stepping, the frame records trails for a stepped frame and draws the world.

## Timing statistics

`recordStepMs` in `js/clock.js` records one step duration per call, retains the last 60 samples, and sets `stats.stepMs` to the mean of the retained samples. The frame callback in `js/main.js` measures each `stepWorld` call with `performance.now()` readings around the call and passes the difference to `recordStepMs`.

The `frameRate` function in `js/main.js` retains the last 60 frame intervals and returns 1000 divided by the mean interval in milliseconds. The value is 0 with no retained interval. The `update` function in `js/app.js` writes `stats.stepMs` to the step counter and the rounded frame rate to the fps counter.

## Determinism

`createWorld` in `js/world.js` builds one seeded generator with `createRng(seed)` from `js/rng.js` and stores the generator as `world.rng`. Preset builds that draw random values call `world.rng.next()`.

`js/world.js` defines `SEED` as 1234. The frame loop entry in `js/main.js` builds presets with `createWorld(SEED, width, height)`, so the opening scene uses seed 1234.

Contacts resolve in ascending body `id` order, as [Collision](/docs/bodies.md#collision) states. A given seed, preset build, world size and recorded event sequence therefore produce one step sequence. Replay applies that sequence, as [Replay](/docs/scenarios.md#replay) states.

## Verification

`check.mjs` steps two worlds built with `SEED` for 600 ticks and compares the particle positions and body positions, angles and angular velocities between the two worlds.

`check.mjs` also compares a replayed world against the recorded run at the target tick, including the recorded events and the end pin state. The clock blocks in `check.mjs` compare batched and unbatched `advanceClock` runs at the same tick count, verify the catch-up cap at `MAX_CATCHUP_TICKS`, and verify the 60 sample rolling mean in `recordStepMs`.
