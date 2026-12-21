# Simulation

The playground advances a seeded soft-body and rigid-body scene in fixed ticks of 1/120 second with two substeps each.

## Fixed tick and substeps

The world advances one tick at a time. A tick lasts 1/120 second and holds two substeps of 1/240 second each. The tick counter increases by one after both substeps complete.

Each substep runs these stages in order:

1. Integrate every unpinned particle under gravity, wind and damping.
2. Pull the grabbed target toward the grab point.
3. Step every rigid body under gravity and damping.
4. Rebuild the spatial hash from the body outlines.
5. Detect body contacts between candidate pairs.
6. Solve body contacts and the floor and wall contacts.
7. Solve the distance constraints for cloth, soft-body loops and ropes.
8. Clamp unpinned particles inside the world bounds.
9. Clamp every body inside the world bounds by its outline bounds.

The diagram shows one fixed tick as two substeps and the ordered stages inside one substep.

![One fixed tick of 1/120 second runs two substeps, and each substep runs nine stages from particle integration through the body bounds clamp in order.](/docs/diagrams/world-step.svg)

Particle integration, wind, constraint solving and tearing follow [cloth and soft bodies](/docs/cloth.md). Body integration, contact detection, impulse resolution and sleeping follow [rigid bodies and collision](/docs/bodies.md).

## Page architecture

The page has panel controls, an app controller and a frame loop. Panel controls send control events to the app controller, and the app controller calls the frame loop through control hooks. The frame loop owns the clock, the world, the renderer, pointer and keyboard input, trails, and scenario and event handling. The world step uses cloth constraints, rigid bodies, the spatial hash, the narrowphase test and the contact solver.

The diagram shows the relationships between these parts.

![Panel controls feed the app controller, which calls into the frame loop. The frame loop owns the clock, world, renderer, input, trails and scenarios, and the world step uses cloth, bodies, spatial hash, narrowphase and solver.](/docs/diagrams/page-architecture.svg)

## Readout clock and counters

The frame loop reads elapsed time between frames and adds it to a clock accumulator. The elapsed time for one frame is capped at 0.25 seconds. Each whole 1/120 second in the accumulator runs one tick and subtracts 1/120 second from the accumulator. One frame runs at most 5 ticks of catch-up work. When the accumulator holds a whole tick after that cap, the accumulator resets to zero.

The readout shows the tick, the mean step time in milliseconds, the frame rate, and the body, particle and constraint counts. The mean step time is the average of the last 60 step durations, displayed with two decimal places. The frame rate counts frames over the last 30 frame intervals and displays a rounded whole number. The world counts come from the active world and update every frame.

A paused simulation skips tick advancement, and the frame loop draws frames and updates the readout. A single-tick step from the keyboard runs one tick through the same step path.

## World settings

| Setting | Default | Effect |
| --- | --- | --- |
| `settings.gravityY` | 900 px/s² | Accelerates every unpinned particle and every awake body downward in world pixels per second squared. |
| `settings.damping` | 0.99 | Scales velocity on each substep for unpinned particles and awake bodies, and scales angular velocity for awake bodies. |
| `settings.constraintIterations` | 3 | Sets the number of distance constraint solve passes in each substep. |
| `settings.kinds` | `{}` | Maps a particle kind to optional `gravityY` and `damping` values that replace the world values for particles of that kind. |
| `settings.wind` | `{ x: -200, y: 0 }` | Gives the wind acceleration in world pixels per second squared at full strength. |
| `settings.windGust` | 1 | Gives the fraction from 0 to 1 of the wind strength that falls away at the low point of a wind cycle. |
| `settings.windPeriod` | 4 s | Gives the duration of one wind strength cycle. |
| `settings.stretchLimit` | 8 px | Gives the extension beyond a constraint rest length at which the constraint tears. |

The wind strength starts at full strength at tick zero, falls to `1 - settings.windGust` of full strength halfway through the period, and returns to full strength at the end of the period. The wind pushes along `settings.wind`. Per-kind overrides change gravity and damping only. [Cloth and soft bodies](/docs/cloth.md) describes wind and overrides for particles.

## Seeded generator and opening scene

The world seed initializes the one seeded generator for the whole simulation. The opening seed is `1234`. The same seed and the same input events reproduce the same ids, positions and states at every tick.

The opening preset holds two cloth patches, three falling circle bodies, one soft-body loop and one rope. The cloth patches are 10 columns by six rows at 28 pixel spacing, with origins at x 120 pixels and y 60 pixels, and at x 120 pixels and y 260 pixels. The three circles sit at width fractions 0.18, 0.32 and 0.44 and height fraction 0.78, with radii 18, 14 and 22 pixels. The soft-body loop sits around x 36 to 52 pixels and y 432 to 448 pixels with radius 24 pixels, 10 particles and a pinned top particle. The rope hangs from an origin at x 90 to 110 pixels and y 420 to 440 pixels with eight particles, 10 pixel spacing, a pinned first particle and a free last particle. The seed varies the loop and rope placement, while cloth patches and circles sit at fixed positions relative to the world size.

## World bounds and resize

The world width and height match the canvas CSS size, with the height reduced by a 24 pixel floor band under the play area. The floor lies at `world.height`. The canvas draws the floor band below `world.height` and a floor line along it.

Unpinned particles clamp to the floor and the side walls. Pinned particles skip integration and wall clamps. Bodies receive static floor, top, left wall and right wall contacts from their outline bounds, and the final bounds clamp shifts each body inside the world without changing velocity.

A window resize recomputes the canvas CSS size and sets the world width and height to the play area. Each body position shifts so its outline bounds lie inside the resized world, while body velocity, angle and other fields hold their values. Particles hold their positions. The world scale does not change.

## Persistence, reset and replay

A saved scenario is a version 1 record holding `version`, `seed`, `tick`, `nextId`, `settings`, `particles`, `constraints`, `bodies`, `paused` and `preset`. Each constraint writes its two endpoints as particle ids. The record leaves out the generator, the active grab, recorded events and viewport dimensions. Plain extra fields on settings, particles, constraints and bodies save and load with the record.

Load, import and saved-slot reads validate the whole record before replacing the active world. Invalid record data fails validation with an error whose message starts with `invalid scenario:` and leaves the active world, selected preset, paused state and clock accumulator untouched. The message names the failing field or rule, such as an unsupported version, a missing array, a non-finite number, a duplicate entity id, an unknown body kind or a constraint endpoint that names no particle. A missing saved slot reports `No saved slot named "<name>".` and an empty trimmed slot name reports `Enter a slot name.`.

**Reset** rebuilds the selected preset at tick zero with the same ids and positions, clears trails, recorded events, replay events, the clock accumulator and any grab, and restores the default camera view. Choosing another preset rebuilds that preset at tick zero. **Export** downloads `scenario.json` with the active scenario. **Import** reads a JSON scenario file through the same validation and restore path. A load or import restores the paused state, sets the Preset selector to the stored preset, and marks the run as having no starting preset until the next reset.

Live pointer and keyboard input enters the simulation only as recorded events. The recorded event types are `grab`, `move`, `release`, `addBody`, `addCloth`, `erase`, `pin` and `unpin`. Each event carries the tick at which it applies, and an event that names a particle or body carries its integer id. An event stamped tick t applies before the step that advances the world from tick t. **Replay** rebuilds the world from the run seed and starting preset, then applies the recorded events at their ticks. Replay reproduces identical positions at a given tick on every run from the same seed and events. Replay requires a reset preset and reports `Reset the scenario before replaying.` when the active run came from a load or import. [Scenarios and replay](/docs/scenarios.md) describes the preset list and the panel controls for saving, loading and replay.

## Canvas presentation

The canvas backing store uses the device pixel ratio, and drawing uses CSS pixel coordinates. Each frame clears the canvas, records trail positions, and draws the floor, every constraint, every particle, every body and the grabbed target mark. Trails draw under the world when the Trails toggle is on, and collision outlines draw over the world when the Collision shapes toggle is on.

The camera starts at zero offset and zoom 1. Each pan action shifts the view by 60 CSS pixels. Each zoom action scales the view by 1.25 about the canvas center, clamped from 0.5 to 4. A trail holds the last 48 positions of a particle or body. The draw colors are distinct for the background, page, floor, constraints, free particles, pinned particles, each material, the grab mark, trails and collision outlines.
