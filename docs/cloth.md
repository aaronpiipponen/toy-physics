# Cloth and soft bodies

The playground simulates particles connected by distance constraints as cloth patches, soft-body loops and ropes.

## Particles and integration

Each particle carries an integer id, a kind, a position, a previous position and a pinned flag. The kinds are `cloth`, `softbody` and `rope`. Pinned particles hold their positions and skip integration and wall clamps.

An unpinned particle integrates once per substep, with two substeps per 1/120 second tick. Integration derives velocity from the distance between the particle position and its previous position, scales that displacement by damping, and adds gravity and wind displacements for the substep. Gravity pulls downward and wind pushes along the world wind direction. The settings and defaults appear in [Simulation](/docs/simulation.md).

Every unpinned particle clamps to the floor at the world height and to the left and right walls. A particle that crosses a boundary lands on it with its previous position set to the same point, so the boundary stops further motion across it. Pinned particles skip this clamp.

## Cloth patches

A cloth patch is a grid of `cloth` particles at a spacing. Horizontal and vertical neighbors carry distance constraints, each with a rest length equal to the initial neighbor distance. The top row is pinned when the patch is built.

The opening preset holds two patches of 10 columns by six rows at 28 pixel spacing, with origins at x 120 pixels and y 60 pixels, and at x 120 pixels and y 260 pixels. Each patch has 60 particles and 104 constraints. Cloth placement is the same for every seed. Under the default wind, both patches sway while their pinned top rows hold their positions, and every constraint length lies within 2 pixels of its rest length through the sampled wind motion.

An **Add cloth** action builds a patch of six columns by four rows at 20 pixel spacing with its top row pinned at the event point.

## Soft-body loops

A soft-body loop is a closed ring of `softbody` particles around a center at a radius, with the first particle at the top of the ring. One constraint joins each consecutive pair, including the last particle to the first, at a rest length equal to the initial chord length. A second set of constraints joins each particle in the first half of the loop to the particle halfway around the ring at the initial distance between them. The ring of perimeter constraints holds the loop closed, and the across-loop constraints hold the ring open as it rocks in the wind. The top particle can be pinned.

The opening preset holds one loop of 10 particles at a radius of 24 pixels with its top particle pinned. The loop carries 15 constraints, with 10 around the perimeter and five across the loop.

## Ropes

A rope is a vertical chain of `rope` particles downward from an origin at a spacing. One constraint joins each consecutive pair at a rest length equal to the initial distance between the pair. The first end and the last end can each be pinned.

The opening preset holds one rope of eight particles at a spacing of 10 pixels with the first particle pinned and the last particle free. The pinned first particle holds its position while the free lower end swings as the wind strength cycles.

## Seeded placement

The world seed initializes the one seeded generator. The same seed reproduces tick-zero ids and positions. The opening soft-body loop center sits between x 36 and 52 pixels and between y 432 and 448 pixels. The opening rope origin sits between x 90 and 110 pixels and between y 420 and 440 pixels. Loop and rope placement varies with the seed, while the cloth patches sit at fixed positions. The opening world holds 230 constraints in total.

## Pinning and runtime pin events

Pinning marks a particle as pinned, so the particle holds its position. In a distance constraint a pinned endpoint acts as a fixed anchor while the other endpoint moves toward its rest distance. Unpinning clears the flag, so the particle integrates and clamps again.

Runtime pin and unpin actions are recorded events of types `pin` and `unpin`. Each event carries the target particle id and applies at its recorded tick. The events follow the same recorded input path as pointer tools, so a replay applies them at the same ticks. A pin event marks the particle pinned at its current position, and an unpin event clears the pinned flag.

## Tearing

A distance constraint tears when the distance between its endpoints exceeds its rest length plus `settings.stretchLimit`, which defaults to 8 pixels. Tearing applies to extension only. A constraint shorter than its rest length does not tear.

The tearing pass runs at the start of every constraint solve, before the solve passes. It checks every constraint of every kind, including constraints with pinned endpoints. A torn constraint is deleted from the world constraint list in place, and the order of the other constraints does not change. A torn constraint is never restored or reconnected, and its particles continue to simulate. The pointer grab is not a constraint, so tearing does not affect a grab.

## Wind and per-kind overrides

The wind strength starts at full strength at tick zero, falls smoothly to `1 - settings.windGust` of full strength halfway through `settings.windPeriod`, and returns to full strength at the end of the period. The wind pushes along `settings.wind` at the strength `settings.wind` gives in world pixels per second squared at full strength. With the default `windGust` of 1 and `windPeriod` of 4 seconds, the wind drops to zero halfway through each four-second cycle.

An entry in `settings.kinds` for a particle kind overrides the world `gravityY` and `damping` values for particles of that kind. Each entry can set either value or both. Wind applies to every unpinned particle in every kind.

## Constraint solving

Each substep runs the tearing pass once, then solves the remaining distance constraints `settings.constraintIterations` times, with a default of three passes. Each pass moves the endpoints of every constraint toward their rest distance. When one endpoint is pinned, the other endpoint takes the whole correction and the pinned endpoint holds its position. When both endpoints are pinned, the constraint is left untouched. A constraint with two free endpoints splits the correction between them. The solve stops moving a pair when both endpoints coincide.

## Opening scene composition

The opening preset places two cloth patches, three falling circle bodies, one soft-body loop and one rope. The cloth patches account for 120 particles and 208 constraints, the loop for 10 particles and 15 constraints, and the rope for eight particles and seven constraints. The three circles sit at width fractions 0.18, 0.32 and 0.44 and height fraction 0.78, with radii 18, 14 and 22 pixels. The circle bodies follow [Rigid bodies and collision](/docs/bodies.md).

## Cloth drape check

The headless check lifts every unpinned cloth particle 12 pixels with wind set to zero, then steps the world 600 ticks. At the end, every cloth constraint length lies within 0.1 pixels of its rest length, every unpinned cloth particle has moved downward by more than 10 pixels from its lifted position, and every cloth particle moves no more than 0.1 pixels on the following tick.

## Wind motion check

The headless check steps a fresh opening world to tick 2400 and samples ticks 600, 720 and every 120 ticks through tick 2400. At every sample the pinned rope top and soft-body loop top hold their positions, the loop spans more than 40 pixels in width and in height, the world holds 230 constraints, and every constraint length lies within 2 pixels of its rest length. Across the samples, a bottom-row particle of each cloth patch moves more than 20 pixels in x, the free rope lower end moves more than 10 pixels in x, and the soft-body loop bottom moves more than 8 pixels in x.
