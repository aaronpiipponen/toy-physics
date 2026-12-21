# Repository development map

This page maps the playground's repository layout, module ownership, common change points and headless check.

## Repository layout

The playground runs as plain files from the repository root, and `index.html` loads [style.css](/style.css) and the module entry point `js/main.js` directly as browser files.

| Path | Role |
|---|---|
| [index.html](/index.html) | Page markup with the **Controls** panel, the **Readout** section, the control groups and the `#scene` canvas |
| [style.css](/style.css) | Grid layout, panel and control styling, pressed and focus states, canvas backdrop and the phone media query |
| [js/](/js) | 17 ES modules holding the simulation, clock, rendering, scenarios, controls and browser wiring |
| [serve.py](/serve.py) | Python 3 static server for the directory holding the script, bound to the loopback interface on port `8911` by default |
| [check.mjs](/check.mjs) | Node headless check over the world modules, saved scenarios, clock and page markup |
| [docs/requirements.md](/docs/requirements.md) | Requirements list for the playground |

The subject pages under `docs/` describe cloth and soft bodies in [docs/cloth.md](/docs/cloth.md), rigid bodies in [docs/bodies.md](/docs/bodies.md), controls in [docs/interaction.md](/docs/interaction.md) and presets and replay in [docs/scenarios.md](/docs/scenarios.md).

## Module ownership

Each module in `js/` has one area of responsibility.

| Module | Responsibility |
|---|---|
| `js/main.js` | Browser entry point. Sizes the canvas backing store from the CSS box and device pixel ratio, builds the selected preset, owns the viewport, camera, paused flag and display flags, runs the animation-frame and timer loop, and passes scenario and control hooks to `mountApp` |
| `js/world.js` | DOM-free world state and fixed step loop. `createWorld`, `createOpeningState`, `stepWorld`, `resizeWorld`, `serializeWorld` and `deserializeWorld` live here, together with `FIXED_DT`, `SUBSTEPS`, `SEED`, `GRAB_EASE`, `GRAB_PULL_RATE` and `SCENARIO_VERSION` |
| `js/clock.js` | Fixed tick accumulator `advanceClock` with `MAX_CATCHUP_TICKS`, and rolling step-time mean `recordStepMs` over the last 60 samples |
| `js/app.js` | Panel wiring in `mountApp`. Fills the preset and slot lists, updates the **Readout** counters, handles pause, reset, toggles, tool buttons, camera buttons, `P`, `.` and `R` keys, save slots, import, export and replay, and writes errors to `#scenario-error` |
| `js/render.js` | Canvas drawing in `drawWorld`. Draws the floor line, constraints, trails, particles, bodies, collision shapes, grab mark and keyboard crosshair through the camera transform, and exports `KIND_COLORS` |
| `js/camera.js` | Camera state and view math in `createCamera`, `panCamera`, `zoomCamera` and `viewCenter`, with `PAN_STEP`, `ZOOM_STEP`, `MIN_ZOOM` and `MAX_ZOOM` |
| `js/interaction.js` | Pointer hit tests in `outlineContains`, `nearestGrabbable` and `nearestErasable`, and the canvas pointer and keyboard tool controller in `createPointerTools` |
| `js/scenarios.js` | Built-in `PRESETS`, `findPreset`, replay in `createReplayRecord` and `replayWorld`, scenario envelopes in `serializeScenario` and `deserializeScenario`, and local storage slots in `listSlotNames`, `saveSlot` and `loadSlot` |
| `js/cloth.js` | Cloth patches in `makeClothPatch`, soft bodies in `makeSoftBody`, ropes in `makeRope`, pin helpers in `pinParticle` and `unpinParticle`, and distance constraint solving in `solveClothConstraints` |
| `js/bodies.js` | Rigid body makers `makeFallingCircle` and `makePolygon`, `MATERIALS` and `materialPair`, outlines and bounds in `bodyOutline` and `bodyBounds`, rigid integration in `stepRigidBodies`, and sleeping in `updateBodySleep` and `wakeBody` |
| `js/events.js` | Recorded input events in `recordEvent` and `applyEvent`, covering the `pin`, `unpin`, `grab`, `move`, `release`, `addBody`, `addCloth` and `erase` types |
| `js/hash.js` | Spatial hash broadphase in `findCandidatePairs` with cell size `HASH_CELL_SIZE` of 64 world units |
| `js/sat.js` | Separating axis narrowphase in `satContact` for circle-circle, circle-polygon and polygon-polygon pairs |
| `js/solver.js` | Contact impulse solver in `solveContacts`, with two impulse passes, material friction and restitution, sleeping handling and positional correction |
| `js/trails.js` | Transient trail history in a `WeakMap`, with `recordTrails`, `trailFor` and `TRAIL_LENGTH` of 60 positions |
| `js/vec2.js` | Pure 2D vector helpers `add`, `sub`, `scale`, `dot`, `length` and `distance` |
| `js/rng.js` | Seeded generator `createRng` whose `next` method returns a value from 0 inclusive to 1 exclusive |

## Modules loaded in Node

`check.mjs` imports 14 of the 17 modules directly and runs in Node with no DOM. The direct imports are `js/rng.js`, `js/world.js`, `js/clock.js`, `js/scenarios.js`, `js/cloth.js`, `js/bodies.js`, `js/hash.js`, `js/sat.js`, `js/events.js`, `js/interaction.js`, `js/camera.js`, `js/render.js`, `js/trails.js` and `js/vec2.js`.

`js/solver.js` is loaded through `js/world.js` when the check steps a world. `js/main.js` reads `document` at load time, and `js/app.js` mounts controls through a passed `document`, so neither module is imported by the check. `check.mjs` reads `style.css` and `index.html` with `node:fs` as text for its palette and accessible-name assertions.

## Where to change behavior

| Behavior | Location | Details to keep consistent |
|---|---|---|
| Fixed tick duration | `FIXED_DT` in `js/world.js` | `FIXED_DT` is `1 / 120` second. `stepWorld` splits the tick into `SUBSTEPS` parts of `FIXED_DT / SUBSTEPS`, and `advanceClock` in `js/clock.js` compares the accumulator with `FIXED_DT` |
| Substeps per tick | `SUBSTEPS` in `js/world.js` | `SUBSTEPS` is 2. Each substep calls `integrateParticles`, `pullGrab`, `stepRigidBodies`, `detectBodyContacts`, `solveContacts`, `solveClothConstraints`, `collideParticles`, `collideBodies` and `updateBodySleep` in that order |
| Fixed seed | `SEED` in `js/world.js` | `SEED` is 1234. `js/main.js` passes `SEED` to `createWorld`, the check compares `SEED` with `SEED + 1`, and a saved scenario stores its own `seed` field |
| Gravity, damping, wind, stretch limit and constraint iterations | `createWorld` settings in `js/world.js` | The defaults are `gravityY` 900, `damping` 0.9999, `constraintIterations` 3, `kinds` empty, `wind` `{ x: 300, y: 0 }` and `stretchLimit` 24. Particle integration reads gravity, damping, wind and `settings.kinds` in `integrateParticles`, cloth solving reads `constraintIterations` and `stretchLimit` in `solveClothConstraints`, and rigid bodies read `gravityY` and `damping` in `stepRigidBodies` in `js/bodies.js` |
| Materials | `MATERIALS` in `js/bodies.js` | `MATERIALS` holds `default`, `rubber` and `ice`, and each entry sets `color`, `friction` and `restitution`. `materialPair` computes the pair values, `drawWorld` in `js/render.js` reads the color, and the palette assertion compares every material color with `KIND_COLORS` and the `style.css` body background |
| Camera pan and zoom | `PAN_STEP`, `ZOOM_STEP`, `MIN_ZOOM` and `MAX_ZOOM` in `js/camera.js` | `PAN_STEP` is 80 CSS pixels, `ZOOM_STEP` is 1.25, `MIN_ZOOM` is 0.5 and `MAX_ZOOM` is 4. `panCamera` converts CSS pixels to world units at the current zoom, `zoomCamera` holds the viewport center and clamps the zoom, and `js/main.js` holds the camera state passed to `drawWorld` and `createPointerTools` |
| Built-in presets | `PRESETS` in `js/scenarios.js` | Each `build(world)` clears particles, constraints and bodies and builds from `world.rng`. **Opening** delegates to `createOpeningState` in `js/world.js`. The preset names fill the **Preset** list and the saved `preset` field, and the replay check looks up the named preset |
| Scenario format and version | `SCENARIO_VERSION`, `serializeWorld` and `deserializeWorld` in `js/world.js` | `SCENARIO_VERSION` is 2. `validateParticle`, `validateBody` and `validateSettings` enforce the saved shape. `serializeScenario` and `deserializeScenario` in `js/scenarios.js` add the `paused` and `preset` fields. Slot data uses `SLOT_STORAGE_KEY` in `js/scenarios.js` |
| Event types | `applyEvent` in `js/events.js` | `recordEvent` stamps an event with `world.tick` and appends it to `world.recordedEvents` after `applyEvent` succeeds. `createPointerTools` in `js/interaction.js` and the **Add body** tool hook in `js/main.js` call `recordEvent`, and `replayWorld` applies recorded events through `applyEvent`. Added body radius and cloth dimensions are `ADD_BODY_RADIUS`, `ADD_CLOTH_COLUMNS`, `ADD_CLOTH_ROWS` and `ADD_CLOTH_SPACING` in `js/events.js` |
| Render colors | `KIND_COLORS` and `HIGHLIGHT_COLOR` in `js/render.js` | `KIND_COLORS` holds `pinnedParticle`, `freeParticle` and `constraint`. Material colors come from `MATERIALS` in `js/bodies.js`, the floor line uses `#a3a4b8` in `drawWorld`, and the page background is the `body` rule in `style.css` |
| Panel controls | `index.html` and `mountApp` in `js/app.js` | `mountApp` finds elements by id and attaches listeners. World actions and state live in the hooks object built in `js/main.js`. The `style.css` rule for `.panel-group:not(:has(button, select, input))` hides a group with no control |
| CSS layout | `style.css` | The `body` grid reserves 24vw for the panel and sets 32vw at widths up to 600px. Controls have `min-height: 40px`, `#scene` sets `touch-action: none`, and `.readout[hidden]` hides the readout with `visibility: hidden` |

## Local commands

Run the local server from the repository root:

```bash
python3 serve.py
```

`serve.py` binds the loopback interface on port `8911`, prints the served URL and serves the directory holding the script. Pass another port with `--port`:

```bash
python3 serve.py --port <port>
```

Run the headless check from the repository root:

```bash
node check.mjs
```

The check prints `ok` after its assertions finish.

## What check.mjs covers

`check.mjs` is a Node script that builds worlds through the DOM-free modules and throws an error on the first failed assertion. Its sections cover the following behavior.

### Opening world, placement and resize

The check confirms unique particle and body ids at 960 by 540 and the same id order on two builds. It confirms every opening particle and body starts inside the world at 960 by 540 and at 265 by 844, and that `resizeWorld` from 729 by 516 to 265 by 820 holds every item inside. It checks that the seeded generator returns non-negative values and that soft and rope placement matches across two builds with the same seed and differs with `SEED + 1`.

The opening cloth corner is pinned and holds its position, while a free cloth particle moves more than 1 pixel in 60 ticks. Two opening worlds agree on all particle and body positions after 600 ticks, every pinned opening particle holds its start position, and the opening world holds 227 constraints with every length within 2 pixels of rest length.

At canvas sizes 360 by 640, 390 by 750 and 960 by 540 the opening layout has 120 cloth particles, the right patch sits to the right of and lower than the left patch, every particle and body starts inside the canvas, and after 600 ticks the world holds 227 constraints within 2 pixels of rest length. Every particle sits strictly inside the walls, the rightmost cloth particle sits below the width, and every body sits within its bounds.

A 960 by 540 opening world stepped for 1800 ticks then compared between ticks 2400 and 2460 moves cloth, soft and rope particles by more than 0.5 pixels, holds 227 constraints, and holds every particle strictly inside the walls.

### Cloth, soft bodies, ropes and tearing

A soft body is checked as a closed braced ring. It has at least four particles, an internal constraint count of twice the particle count minus two, a perimeter constraint for every adjacent pair including the closing pair, and a chord from each particle to the particle two indices ahead where that index exists. Opening rope particles have the first particle pinned, the last particle unpinned and one constraint per adjacent pair. A free four-particle rope has three chained constraints and no pins, and an end-pinned three-particle rope pins only the last particle.

Wind checks confirm a rope with zero wind and zero gravity holds its start positions. With a positive x and y wind, free rope particles move in both directions while a pinned start particle holds its position. A zero gravity override on cloth holds the cloth particles without changing `settings.gravityY`, and a zero damping override on a rope holds the rope particles without changing `settings.damping`. Setting `constraintIterations` to 0 leaves a stretched rope pair at 30 pixels, and setting it to 1 returns the pair to its rest length of 10 within `1e-6`.

Tearing checks use `stretchLimit` 5. A stretched soft-body loop loses exactly the three constraints that touch the stretched particle and retains three constraints linking the other particles. An intact two-particle rope retains its constraint. A compressed pair past its rest length does not tear, and a stretched pair with both endpoints pinned tears.

A windless 8 by 6 cloth patch at spacing 20 has every horizontal and vertical constraint present after 600 ticks and every constraint length within 2 pixels of rest length. Pin and unpin events hold a particle of each kind, cloth, soft and rope, at its position for 10 ticks, and the unpinned particle moves in the following 10 ticks. A moving rope particle retains its previous position while pinned, and unpin copies its current position into `previous` so the particle starts from rest on the next step.

### Rigid bodies, materials and collision

A polygon square is checked for mass equal to density times area and inertia equal to `mass * 800 / 12`. Its outline is a polygon with four points, and its bounds span the rotated square after a 45-degree turn. Circle outlines report the circle kind and radius.

Separating axis checks cover a circle-polygon overlap with normal along positive x and penetration 5, two overlapping squares with penetration 10 and one or two points, a contained square in both argument orders with penetration 40, a separated circle pair returning `null`, and a circle-circle overlap with penetration 5. Stepping a world with two overlapping squares stores one contact on `world.contacts`.

The spatial hash check builds grids of 25 and 100 circles on a 4000 by 4000 world. Candidate pairs have `a.id < b.id`, contain no duplicates, and sort by `a.id` then `b.id`. The 100-body pair count is positive, at most eight times the 25-body count, and below `100 * 99 / 4`.

`materialPair` checks confirm the default and rubber values, the geometric mean friction and maximum restitution for an ice and rubber pair, and a throw on an unknown material name. A rubber pair separates faster than a default pair after one tick. An off-center circle contact changes a square's angular velocity and angle. A two-square stack is asleep at tick 300, holds its positions and sleep state for 60 more ticks, and a sleeping body without contact neither integrates nor wakes. A sleeping target wakes on contact with a moving body and receives a contact impulse. A grabbed body is always awake while held and contacts another body without penetrating it by more than 0.5 pixels.

### Events, hit tests and pointer tools

Events checks cover `pin` and `unpin` by particle id, tick stamping, and a throw on an unknown event type. Grab, move and release events apply in order, and a grab with an unknown target id throws as do move and release without an active grab. A grab event wakes and pulls a body toward the grab point without placing the body on the point and without adding a constraint.

An `addBody` event adds one radius 16 default-material circle at the event point, stamps it at tick 0 and records it. An `addCloth` event adds 12 particles and 17 constraints from a 4 by 3 patch at spacing 20, pins the first particle at the event point, and records the event once. An `erase` event on a particle removes that particle and every constraint that references it, wakes every remaining body, and records the event once. An `erase` event on a body removes the body, clears a grab on it and wakes the remaining bodies. An unknown erase target throws and does not record an event.

`outlineContains` accepts points inside a circle or polygon and rejects outside points, and an unknown outline kind throws. `nearestGrabbable` prefers the nearest unpinned particle within 24 pixels, includes a particle at exactly 24 pixels, excludes one at 25 pixels, finds a body inside its outline, ranks overlapping bodies by outline center distance, and returns `null` in empty space. `nearestErasable` finds a pinned particle within 24 pixels, finds a body inside its outline, and returns `null` in empty space.

### Camera, resize, trails and draw colors

Camera checks confirm `PAN_STEP` is 80, a horizontal pan moves 80 CSS pixels at zoom 1 and 40 at zoom 2, a vertical pan changes only y, and `viewCenter` returns the center of the default view and accounts for camera offset and zoom. A zoom-in step multiplies zoom by 1.25 while holding the viewport center fixed, a zoom-out step reverses it, and repeated steps clamp at 4 and 0.5.

`resizeWorld` clamps a body beyond each edge to its radius or bound, flips the velocity along that axis, does not change the other axis, and does not move an inside body.

Trail checks confirm a fresh item has an empty trail, one step records the current position, the trail caps at `TRAIL_LENGTH`, the last point is the current position, and an untracked object returns an empty array. Opening bodies move in the first 60 ticks and fill trails with a horizontal span above 1 pixel. An added cloth patch pins its top row, swings at the bottom row, and moves by more than 0.5 pixels between ticks 2400 and 2460. Erasing a bottom-left cloth corner removes one particle and two constraints, and the remaining patch moves by more than 0.5 pixels over the next 60 ticks.

The draw-color check reads the `body` background color from `style.css`, confirms `KIND_COLORS` holds `pinnedParticle`, `freeParticle` and `constraint`, and confirms the background, three kind colors and three material colors all differ.

### Presets, scenarios, slots and replay

The check finds six presets, builds each twice, and compares positions at tick zero and after 30 ticks. **Stress** holds 2,000 bodies. **Cloth drape** moves more than 5 pixels in 600 ticks, and a rebuild matches its tick zero positions. **Opening** holds its pinned particles at tick zero positions and moves free cloth particles by more than 1 pixel in 60 ticks. **Stack corner** holds 25 sleeping bodies that do not move over 600 ticks in five rows of five distinct positions.

Serialized worlds are independent of mutation of the source world after serialization and omit `grab` and `recordedEvents`. A world round trip through `serializeWorld` and `deserializeWorld` retains constraint endpoints as particles of the loaded world, and the loaded world matches the stepped source world after 40 more ticks. A scenario envelope round trip retains the paused boolean and preset name for both paused and playing states and matches the serialized world. `deserializeScenario` throws on version 99, a nonnumeric seed, a nonboolean paused value and a missing preset.

Slot checks use an in-memory storage stub. `saveSlot` trims a name, `listSlotNames` sorts names, `loadSlot` returns the saved scenario, a missing slot and a blank name throw, and a slot named `__proto__` saves, lists and loads. Corrupt slot JSON and non-object slot data throw.

Replay checks record a pin at tick 0 and an unpin at tick 15 on **Cloth drape**, step to tick 40, and confirm the record seed, preset and events. `replayWorld` to tick 40 matches the recorded run and a second replay matches the first. The replayed world holds a cloned event list for its record. Replay to tick 15 applies the event stamped at tick 15 before returning.

### Clock and step-time statistics

Two worlds stepped through `advanceClock` with 14 frames of 0.02 seconds and seven frames of 0.04 seconds run the same nonzero tick count and produce identical particle and body positions. A single 0.25 second frame runs `MAX_CATCHUP_TICKS` ticks and clears the accumulator. `recordStepMs` computes the mean of 60 samples and drops the oldest sample when a 61st is added.

### Page markup and accessible names

The accessible-name check removes HTML comments from `index.html`, scans every `button`, `select` and `input`, and throws when a control has neither a non-empty `aria-label` nor non-empty text content. It also requires at least one such control in the page.
