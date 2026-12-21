# Program architecture and fixed tick pipeline

This page describes the page layout, fixed tick frame loop, world state, rendering, recorded input and scenario storage of the playground.

## How the parts connect

The program separates the browser page, the frame loop, the simulation state, the input tools, the drawing and the scenario storage. The module map shows those parts and the calls that pass control between them.

![The page loads the frame loop, which creates the pointer tools, drives the fixed clock, calls the canvas drawing and updates the HUD wiring. Pointer tools record input events, the fixed clock steps the mutable world, and the world serializes into scenario slots.](/docs/diagrams/module-map.svg)

The page loads the frame loop, which creates the pointer tools. The frame loop calls `advanceClock` on the fixed clock and calls `drawWorld` on the canvas drawing. It also calls the update function that the HUD and panel wiring returns. The pointer tools record input events, and those events apply to the mutable world. The fixed clock invokes the step callback that advances the mutable world. The world serializes into the scenarios and slots part, which owns the presets and the local storage slots.

## The page and the frame loop

`index.html` holds an `aside` named Controls, a readout section and four control groups, plus a canvas named Physics playground canvas. `style.css` sets a two-column grid, the control states and the canvas backdrop. The only script is `js/main.js`, loaded as an ES module, and every file is served from the repository root.

The frame loop schedules its work through `queueFrame` in `js/main.js`. Each frame queues one `requestAnimationFrame` callback and one 34 millisecond timer. A queue token lets exactly one of the two callbacks run, so the frame runs even when the browser delivers no animation frame. Each callback calls `frame`.

`frame` reads `performance.now()`, divides the gap since the previous frame by 1000 to get the elapsed seconds and updates a smoothed frame rate. It clamps the elapsed time to 0.25 second. While the simulation is playing, it passes that time to `advanceClock` with a callback that calls `stepWorld` and records the step duration. It then reads the keyboard cursor from the pointer tools, calls `drawWorld`, and calls the update function with the world, the mean step time and the frame rate.

## Fixed ticks and catch-up

`FIXED_DT` is 1/120 second and `MAX_CATCHUP_TICKS` is 5. `advanceClock` adds the elapsed seconds to an accumulator and runs one whole tick at a time while the accumulator holds at least one fixed tick and fewer than five ticks have run. When the cap is reached with a full tick in the accumulator, it drops the leftover time by setting the accumulator to zero. A tick therefore runs two substeps of half a fixed tick each, and a slow frame runs at most five ticks.

The pipeline shows one frame from its callback to the readout.

![A frame callback measures elapsed time and advances the fixed clock by whole 1/120 second ticks up to five catch-up ticks. Each tick runs two substeps in order, then records trails and increments the tick, and the frame draws the world and updates the readout.](/docs/diagrams/fixed-tick-pipeline.svg)

A frame runs from a `requestAnimationFrame` callback or the 34 millisecond timer. It measures the elapsed time and clamps it to 0.25 second. The fixed clock consumes whole 1/120 second ticks, up to five catch-up ticks, and drops leftover time at the cap. Each due tick runs two substeps of one fixed tick. After both substeps of a tick, the step records trails and increments the tick. The frame then draws the world and updates the readout.

`stepWorld` runs each substep with `dt` equal to 1/120 second divided by two. Every substep calls the following functions in order:

1. `integrateParticles`
2. `pullGrab`
3. `stepRigidBodies`
4. `detectBodyContacts`
5. `solveContacts`
6. `solveClothConstraints`
7. `collideParticles`
8. `collideBodies`
9. `updateBodySleep`

After the second substep, `stepWorld` calls `recordTrails` once and adds one to `world.tick`. The step order is the same in both substeps.

## World state and systems

`createWorld` returns one mutable object that holds the simulation state. The object carries `seed`, the seeded generator `rng`, `tick`, `width`, `height`, `nextId`, `grab`, `recordedEvents`, `settings`, `particles`, `constraints`, `bodies` and `contacts`. The world lives in browser memory, and `js/world.js` holds the fixed step loop and the grab pull.

### Particles and constraints

Particles carry `id`, `kind`, `position`, `previous` and `pinned`. The kinds are `"cloth"`, `"soft"` and `"rope"`. `js/cloth.js` builds cloth patches, soft-body loops and ropes and adds their distance constraints to `world.constraints`. Each constraint holds `a`, `b` and `rest`, with `a` and `b` as particle objects. `solveClothConstraints` runs the configured number of iterations and removes a constraint whose length exceeds its rest length by more than `settings.stretchLimit`.

### Rigid bodies and contacts

`js/bodies.js` builds circles and convex polygons with mass, inertia, material, sleeping state and a rest timer. Material entries in `MATERIALS` carry a color, friction and restitution. `js/hash.js` rebuilds a spatial hash on each call and returns candidate pairs. `js/sat.js` tests a pair and returns a contact with a normal, a penetration and one or two points. `js/solver.js` resolves the contacts with impulse passes and a positional correction. The world stores the contacts of the last substep in `world.contacts`.

### Sleeping bodies

A body sleeps when its linear speed is at or below 2 world units per second and its absolute angular speed is at or below 0.05 radians per second for 0.5 second. A sleeping body takes no gravity, damping or integration, acts as static in the solver, and wakes on contact with an awake body that moves above either threshold. The grab target is always awake.

### System ownership

`js/world.js` owns the world object, the step order and the grab pull. `js/cloth.js` owns particle construction, pin helpers and constraint solving. `js/bodies.js` owns body construction, outlines, materials, floor contact and the sleep update. `js/hash.js`, `js/sat.js` and `js/solver.js` own candidate pairs, narrowphase contacts and contact resolution. `js/trails.js` owns the transient trail history. `js/render.js` reads the world and draws it. `js/events.js` owns how an input event changes the world. `js/scenarios.js` owns presets, saved scenarios and replay.

## Rendering and device pixels

`sizeCanvas` in `js/main.js` sizes the canvas backing store to the CSS box times `window.devicePixelRatio`, and the viewport is measured in CSS pixels. The world height is the canvas height minus a 24 pixel floor margin. `drawWorld` clears the backing store in device pixels and sets a transform of the device pixel ratio times the camera zoom. It draws the floor line, the constraints, the trails when enabled, the particles, the bodies, the collision shapes when enabled, the grab mark and the keyboard cursor.

## Seeded randomness and recorded input

### Seeded generator

`js/rng.js` holds the one seeded generator. `createRng` takes a seed and returns a `next` function that advances its internal state and returns a number from zero up to but not including one. `createWorld` gives each world its own generator from the world seed. The opening scene uses seed 1234 and draws the soft-body center and the rope origin from that generator.

### Recorded events

Every change from pointer input enters the world through `recordEvent` in `js/events.js`. It stamps the event with `world.tick`, applies it through `applyEvent`, appends the stamped event to `world.recordedEvents` and returns it. The handled types are `pin`, `unpin`, `grab`, `move`, `release`, `addBody`, `addCloth` and `erase`. A target field carries the world id of its particle or body as `targetId`. A `move` or `release` without an active grab throws, and an unknown type throws.

The pointer and keyboard tools in `js/interaction.js` map a pointer press or a key press to a world point through the camera and call `recordEvent`. The keyboard keys `G`, `B`, `C` and `E` grab, add a body, add a cloth patch and erase at the keyboard cursor. The keyboard cursor starts at the canvas center and moves 20 CSS pixels per arrow press, divided by the zoom. Every live input reaches the world through `recordEvent`.

## Deterministic replay

A replay record holds the world seed, the preset name and a copy of the recorded events. `replayWorld` rebuilds a world from the seed and the preset, applies each event before the step of its tick up to the target tick, and returns the world at that tick with the record's events as its `recordedEvents`. The recorded events and the transient `world.grab` are not part of a saved scenario. The headless check builds each preset twice, replays an event sequence, and verifies identical positions at the checked tick.

## Saved scenarios and slots

`serializeWorld` returns a JSON-safe copy of the saved world fields. The copy carries a format version of 2, the seed, the tick, the next id, the width, the height, the settings, the particles, the bodies and the constraints, with each constraint endpoint written as a particle id. It omits `grab` and `recordedEvents`. `serializeScenario` adds the paused or playing state and the preset name to that copy. `deserializeWorld` and `deserializeScenario` reject an unknown version, a field of the wrong type and a constraint endpoint that names no particle.

The scenarios panel saves a scenario under the name typed in Slot name. `saveSlot` trims the name, stores the scenario in one object under the `physics-playground.slots` key in `localStorage`, and returns the trimmed name. `listSlotNames` returns the stored names sorted, and `loadSlot` returns the stored scenario for a name. Loading sets the world from the saved fields, applies the saved paused or playing state and selects the saved preset. Export writes the same JSON to a download named scenario.json, and import reads a JSON file and applies the same validation.
