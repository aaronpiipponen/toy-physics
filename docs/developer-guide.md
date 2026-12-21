# Developer guide

The playground runs as plain browser ES modules, and this guide maps each module to the behavior it owns.

## Module map

| File | Ownership |
| --- | --- |
| `index.html` | Page markup, control panel sections, canvas element and the module script entry |
| `style.css` | Page layout, panel groups, control states and phone width layout |
| `serve.py` | Local static server for the repository root |
| `check.mjs` | Headless deterministic checks over the modules and markup |
| `js/main.js` | Frame loop, runtime state, canvas sizing, scenario save, load, export, import, replay and control hooks |
| `js/app.js` | Readout counters, control event wiring, button states and the app controller setters |
| `js/world.js` | DOM-free world object, opening scene, fixed tick step, particle grab pull, wall clamps, resize and world serialization |
| `js/clock.js` | Fixed tick accumulator, catch-up cap and rolling step time statistics |
| `js/cloth.js` | Cloth patches, soft-body loops, ropes, pin helpers and distance constraint solve with tearing |
| `js/bodies.js` | Circle and polygon bodies, materials, outlines, bounds, sleeping and body integration |
| `js/solver.js` | Contact manifolds, static surface contacts, impulse iterations and position correction |
| `js/spatialHash.js` | Body broadphase over outline bounds and sorted candidate pairs |
| `js/narrowphase.js` | Separating axis contact test between circles and convex polygons |
| `js/events.js` | Recorded input events, their application and replay event cursor |
| `js/scenarios.js` | Built-in presets, scenario record wrappers, validation and replay |
| `js/interaction.js` | Pointer hit testing, tool state and pointer event recording on the canvas |
| `js/keyboard.js` | Keyboard shortcut mapping and keydown listener |
| `js/trails.js` | Recent position history per particle and body and trail pruning |
| `js/camera.js` | Camera pan, zoom, reset and screen-to-world mapping |
| `js/render.js` | Canvas drawing of the world, trails, collision outlines and draw color tables |
| `js/vec2.js` | Pure 2D vector helpers |
| `js/rng.js` | The one seeded random generator |

The DOM-free modules are `world.js`, `clock.js`, `cloth.js`, `bodies.js`, `solver.js`, `spatialHash.js`, `narrowphase.js`, `events.js`, `scenarios.js`, `interaction.js`, `keyboard.js`, `trails.js`, `camera.js`, `vec2.js` and `rng.js`. `check.mjs` imports them in Node. `render.js`, `app.js` and `main.js` hold the browser drawing and page wiring.

## Data structures

### World object

`createWorld(seed, width, height)` in `js/world.js` returns the world object.

| Field | Meaning |
| --- | --- |
| `seed` | World seed passed to the generator |
| `rng` | Generator object from `createRng(seed)` with a `next()` method |
| `tick` | Integer tick count, starting at 0 |
| `width`, `height` | World bounds in world pixels |
| `nextId` | Next integer id handed to a particle or body |
| `grab` | Null or `{ target, point }`, where `target` is the grabbed particle or body object and `point` is a world point |
| `recordedEvents` | Array of applied input events in order |
| `settings` | World settings object with fields in the table below |
| `particles` | Array of particle objects |
| `constraints` | Array of constraint objects with live endpoint references |
| `bodies` | Array of body objects |
| `contacts` | Contacts detected in the last substep by `detectContacts` |
| `candidatePairs` | Body pairs reported by the last `rebuildSpatialHash` call |

The `settings` defaults in `createBaseWorld` are `gravityY: 900`, `damping: 0.99`, `constraintIterations: 3`, `kinds: {}`, `wind: { x: -200, y: 0 }`, `windGust: 1`, `windPeriod: 4` and `stretchLimit: 8`.

### Particles and constraints

A particle has `id`, `kind`, `position`, `previous` and `pinned`. Both `position` and `previous` are `{ x, y }` world points. The particle kinds in the presets are `cloth`, `softbody` and `rope`. A constraint has two endpoint particle objects `a` and `b` and a `rest` length in world pixels. `serializeWorld` writes `a` and `b` as particle ids and `deserializeWorld` resolves them back to particle objects in the loaded particle array.

`makeClothPatch(world, origin, columns, rows, spacing)` in `js/cloth.js` appends `columns * rows` `cloth` particles in row-major order with the top row pinned and constraints between horizontal and vertical neighbors. `makeSoftBodyLoop(world, center, radius, count, pinTop)` places particle 0 at angle `-π/2`, adds `count` perimeter constraints and `floor(count / 2)` across-loop constraints joining particle `i` to particle `i + floor(count / 2)` for the first half. `makeRope(world, origin, count, spacing, pinFirst, pinLast)` places a vertical chain downward and joins consecutive particles. `pinParticle` and `unpinParticle` set the `pinned` flag.

### Bodies

Circle body fields are `id`, `kind: "circle"`, `position`, `velocity`, `angle`, `angularVelocity`, `radius`, `density`, `material`, `mass`, `inertia`, `sleeping` and `restTimer`. A polygon body has `kind: "polygon"` and `vertices` in place of `radius`. Each vertex is an offset from `position`, which is the center of rotation.

`makeFallingCircle(world, position, radius, density = 1, material = "default")` and `makeConvexPolygon(world, position, vertices, density = 1, material = "default")` append a body with zero velocity, zero angular velocity, `sleeping: false` and `restTimer: 0`. Both reject a material name that is not an own key of `MATERIALS` in `js/bodies.js` with `unknown material: <name>`.

`bodyOutline(body)` returns `{ kind: "circle", center, radius }` or `{ kind: "polygon", points }` with vertices rotated by `body.angle`. `outlineBounds(outline)` returns `{ minX, maxX, minY, maxY }`. Both throw on an unknown kind.

### Scenario and event records

`serializeScenario(world, paused, preset)` in `js/scenarios.js` returns the world record from `serializeWorld` plus `paused` and `preset`.

| Record field | Meaning |
| --- | --- |
| `version` | `SCENARIO_VERSION`, equal to 1 |
| `seed`, `tick`, `nextId` | World seed, tick count and next id |
| `settings` | Copied settings object |
| `particles` | Copied particle objects |
| `constraints` | Copied constraints with endpoint particle ids in `a` and `b` |
| `bodies` | Copied body objects |
| `paused` | Boolean paused state |
| `preset` | Name of a built-in preset |

The world record leaves out `rng`, `grab`, `recordedEvents`, `width` and `height`. Unknown plain fields on settings, particles, constraints and bodies pass through the save and load path.

An event record is `{ tick, type, ...fields }`. `recordEvent(world, event)` adds `tick: world.tick`, appends the event to `world.recordedEvents`, applies it to the world and returns it. Events with a particle or body target carry `targetId`. Point events carry `point`.

| Type | Fields | Effect in `applyEvent` |
| --- | --- | --- |
| `pin` | `targetId` | Sets the target particle `pinned` to true |
| `unpin` | `targetId` | Sets the target particle `pinned` to false |
| `grab` | `targetId`, `point` | Sets `world.grab` to the target particle or body and the point |
| `move` | `point` | Updates `world.grab.point`, throwing `no active grab` when no grab is active |
| `release` | None | Clears `world.grab`, throwing `no active grab` when no grab is active |
| `addBody` | `point` | Adds a default circle of radius 16 at the point |
| `addCloth` | `point` | Adds a six-column by four-row cloth patch at 20 pixel spacing with its top row pinned |
| `erase` | `targetId` | Deletes the target body or particle, deletes constraints naming an erased particle, clears a grab on the target and wakes every body |

A replay record is `{ seed, preset, events }`. `applyReplayEvents(world, events, cursor)` re-records events with `tick === world.tick` through `recordEvent` in recorded order and stops at the first event with another tick. `replayScenario(record, width, height, targetTick)` in `js/scenarios.js` builds `createWorld(record.seed, width, height)`, calls the preset `build`, then applies due events and steps `stepWorld` until `world.tick === targetTick`. Events stamped `targetTick` or after do not apply.

## Formulas and constants

### Particle integration

`stepWorld` in `js/world.js` uses `FIXED_DT = 1/120` and `SUBSTEPS = 2`, so `dt = FIXED_DT / SUBSTEPS = 1/240` seconds. The wind phase uses `seconds = world.tick * FIXED_DT`, which does not change between the two substeps of one tick.

`integrateParticles(world, dt)` computes `gust = 1 - settings.windGust * (1 - cos(2 * π * seconds / settings.windPeriod)) / 2`, then `windXStep = settings.wind.x * gust * dt * dt` and `windYStep = settings.wind.y * gust * dt * dt`. For each unpinned particle it reads `override = settings.kinds[particle.kind]`, `gravityY = override?.gravityY ?? settings.gravityY` and `damping = override?.damping ?? settings.damping`, then computes:

```text
vx = (position.x - previous.x) * damping
vy = (position.y - previous.y) * damping
previous.x = position.x
previous.y = position.y
position.x += vx + windXStep
position.y += vy + gravityY * dt * dt + windYStep
```

Pinned particles skip integration.

### Constraint solve and tearing

`solveClothConstraints(world, iterations)` in `js/cloth.js` runs a tearing pass first over `world.constraints`. A constraint is deleted with `splice` in place when `distance(a.position, b.position) > rest + settings.stretchLimit`. The list length changes during the scan.

The solve runs `iterations` passes over the remaining constraints in array order. A constraint with both endpoints pinned is skipped. A pair at zero distance is skipped. Otherwise `dx = b.position.x - a.position.x`, `dy = b.position.y - a.position.y`, `current = sqrt(dx * dx + dy * dy)` and `difference = (current - rest) / current`. When `a` is pinned, `b.position` shifts by `-(dx, dy) * difference`. When `b` is pinned, `a.position` shifts by `+(dx, dy) * difference`. When both are free, `a.position` shifts by `+(dx, dy) * difference * 0.5` and `b.position` shifts by `-(dx, dy) * difference * 0.5`.

### Mass, inertia and outlines

For a circle, `mass = density * π * radius * radius` and `inertia = 0.5 * mass * radius * radius`.

For a polygon with vertices in order, `makeConvexPolygon` sums over each edge `a` to `b` with `cross = a.x * b.y - a.y * b.x`, `twiceArea += cross` and `momentSum += cross * (a.x * a.x + a.x * b.x + b.x * b.x + a.y * a.y + a.y * b.y + b.y * b.y)`. The body uses `mass = density * abs(twiceArea) / 2` and `inertia = density * abs(momentSum) / 12`.

A polygon outline point is `{ x: position.x + vertex.x * cos - vertex.y * sin, y: position.y + vertex.x * sin + vertex.y * cos }` with `cos = cos(angle)` and `sin = sin(angle)`. Circle bounds are the center plus or minus the radius. Polygon bounds are the minimum and maximum point coordinates.

### Body integration and sleeping

`stepRigidBodies(world, dt)` in `js/bodies.js` loops over `world.bodies`. A grabbed body has `sleeping = false` and `restTimer = 0`. A sleeping body skips the rest of the step. Otherwise `isBodyMoving(body)` tests `hypot(velocity.x, velocity.y) > SLEEP_SPEED` with `SLEEP_SPEED = 8` or `abs(angularVelocity) > SLEEP_SPIN` with `SLEEP_SPIN = 0.5`. A moving body sets `restTimer = 0`. A body below both thresholds adds `dt` to `restTimer`, and at `SLEEP_TIME = 0.5` seconds it sets `sleeping = true`, zeroes both velocities and skips the rest of the step.

For every awake or held body the step applies `velocity.x *= settings.damping`, `velocity.y = velocity.y * settings.damping + settings.gravityY * dt`, `angularVelocity *= settings.damping`, `position.x += velocity.x * dt`, `position.y += velocity.y * dt` and `angle += angularVelocity * dt`.

`pullGrab(world)` in `js/world.js` runs before the body step. For a body target it calls `wakeBody(target)`, computes `want = (point - position) * GRAB_PULL_RATE` with `GRAB_PULL_RATE = 12`, and moves velocity toward `want` by `GRAB_EASE = 0.25`. For a particle target it moves `position` toward `point` by `GRAB_EASE` and sets `previous` equal to the updated `position`.

### Contact test and manifolds

`outlineContact(outlineA, outlineB)` in `js/narrowphase.js` tests circle pairs directly with `depth = radiusA + radiusB - centerDistance`, returning null when `depth <= 0` and using normal `{ x: 1, y: 0 }` when the centers coincide.

Every other pair collects axes from the unit left normal of each non-zero polygon edge. A circle-polygon pair adds the axis from the circle center to the nearest polygon vertex when that distance is positive. Each outline projects onto an axis with circles using `center ± radius` and polygons using the point projection minimum and maximum. The axis overlap is `min(projectA.max - projectB.min, projectB.max - projectA.min)`. An overlap at or below zero returns null. The winning axis has the smallest overlap and becomes the depth. The normal flips when its dot product with `centerB - centerA` is negative, with a polygon center taken as the average of its points.

`solver.js` builds contact points in `manifoldPoints`. A polygon face whose outward normal matches the contact normal, or its opposite on the second shape, becomes the reference face, and the most opposed face of the other polygon becomes the incident face. `clippedFacePoints` projects both faces onto the reference tangent, intersects their tangent intervals, and returns the midpoints of the face points at one or two shared tangent coordinates. A separated interval returns one midpoint between the closest endpoints. Without a polygon reference face and incident polygon, the contact point is the midpoint of the two support points along the normal. `staticPoints` clips a polygon face against the matching floor, top, left wall or right wall face and filters for points that penetrate the surface, falling back to one support point opposite the normal.

### Solver constants and order

`js/solver.js` uses `SOLVER_ITERATIONS = 16` and `REST_SPEED = 1` world pixel per second. `pairProperties` computes `friction = sqrt(materialA.friction * materialB.friction)` and `restitution = max(materialA.restitution, materialB.restitution)`. For each contact point `preparePoints` computes `approach = -dot(vB - vA, normal)`, sets `bounce = contact.restitution` when `approach > 0` and `approach * contact.restitution >= REST_SPEED`, and sets `restitutionApproach = -bounce * max(approach, 0)`. Every velocity iteration solves toward that fixed target.

`solveContact` accumulates `normalImpulse` clamped to zero or greater and `tangentImpulse` clamped to the range from `-friction * normalImpulse` to `friction * normalImpulse`. An impulse at offset `r` changes `velocity` by `impulse * invMass` and `angularVelocity` by `cross(r, impulse) * invInertia`. `correctPosition` then shifts the two bodies once per contact by `depth` along the normal split by `invMassA / (invMassA + invMassB)` and `invMassB / (invMassA + invMassB)`.

`solveContacts` builds body contacts from `world.contacts` in array order. A contact between two sleeping bodies is skipped. When one body sleeps, a moving partner wakes it and otherwise the sleeping body gets zero inverse mass and zero inverse inertia. Static contacts come from awake bodies in body order. Each body tests the floor with normal `{ x: 0, y: -1 }` and depth `bounds.maxY - world.height`, the top with `{ x: 0, y: 1 }` and depth `-bounds.minY`, the left wall with `{ x: 1, y: 0 }` and depth `-bounds.minX`, and the right wall with `{ x: -1, y: 0 }` and depth `bounds.maxX - world.width`. Velocity iterations run over body contacts then static contacts, and position correction runs over body contacts then static contacts.

`collideBodies` in `js/world.js` shifts each body position by its outline bounds when the bounds cross the floor, top or side walls, without changing velocity. `resizeWorld(world, width, height)` writes `width`, `height` and each body `position` only.

### Spatial hash, trails, camera and clock

`js/spatialHash.js` uses `CELL_SIZE = 48`. Each body enters cells from `floor(bounds.minX / CELL_SIZE)` to `floor(bounds.maxX / CELL_SIZE)` on x and the matching y range. Every unordered pair of distinct bodies in a shared cell is deduplicated with key `<a.id>:<b.id>` and ordered so `a.id < b.id`. `candidatePairs` sorts by `a.id` then `b.id`.

`js/trails.js` uses `TRAIL_LENGTH = 48`. `recordTrails` appends the position of every particle and body, holds the 48 most recent positions per trail and calls `pruneTrails`. `pruneTrails` deletes trails whose id names no live particle or body.

`js/camera.js` uses `PAN_STEP = 60` CSS pixels, `ZOOM_FACTOR = 1.25`, `MIN_ZOOM = 0.5` and `MAX_ZOOM = 4`. The camera holds `offsetX`, `offsetY` and `zoom`, starting at zero offset and zoom 1. `screenToWorld` maps a CSS pixel point to `{ x: (point.x - offsetX) / zoom, y: (point.y - offsetY) / zoom }`. A pan action adds 60 to `offsetX` for `pan-left`, subtracts 60 for `pan-right`, adds 60 to `offsetY` for `pan-up` and subtracts 60 for `pan-down`. A zoom action multiplies or divides `zoom` by 1.25, clamps to the zoom range, computes `ratio = nextZoom / zoom`, moves `offsetX` to `viewport.width / 2 - (viewport.width / 2 - offsetX) * ratio` and does the same for `offsetY`. `resetCamera` writes zero offsets and zoom 1.

`js/clock.js` uses `MAX_CATCHUP_TICKS = 5` and a step sample count of 60. `advanceClock(clock, elapsedSeconds, stepOnce)` adds the elapsed time to `clock.accumulator`, runs `stepOnce` and subtracts `FIXED_DT` while `clock.accumulator >= FIXED_DT` and fewer than 5 ticks have run, then resets `clock.accumulator` to zero when it holds a whole `FIXED_DT`. `recordStepMs(stats, ms)` pushes the sample, drops the oldest above 60 samples, stores the mean in `stats.stepMs` and returns it.

In `js/main.js`, the frame loop caps a frame's elapsed time at 0.25 seconds. The frame rate uses `FRAME_RATE_SAMPLES = 30`, holds at most 31 frame timestamps and computes `(timestamps.length - 1) / spanSeconds`. `queueFrame` schedules `requestAnimationFrame` and a 34 millisecond timeout with one shared token so one frame callback runs per frame.

### Seeded generator

`createRng(seed)` in `js/rng.js` sets `state = seed >>> 0`. Each `next()` call sets `state = (state + 0x6d2b79f5) | 0`, then `t = state`, `t = Math.imul(t ^ (t >>> 15), t | 1)`, `t ^= t + Math.imul(t ^ (t >>> 7), t | 61)` and returns `((t ^ (t >>> 14)) >>> 0) / 4294967296`. The opening seed `SEED` in `js/world.js` is 1234.

### Preset definitions

The page and `replayScenario` call `createWorld(seed, width, height)` and then the preset `build(world)`. Every preset `build` calls `clearScene`, which empties `particles`, `constraints` and `bodies` without resetting `nextId`, `rng`, `settings` or `tick`. `createWorld` first populates the opening scene, so a preset build continues from the generator state and next id after that opening build. The page passes the canvas CSS width and the canvas CSS height minus `FLOOR_BAND_HEIGHT = 24` as the world width and height.

| Preset | Build definition |
| --- | --- |
| `Opening` | `clearScene` then `createOpeningState`: two 10 by 6 cloth patches at 28 pixel spacing with origins `(120, 60)` and `(120, 260)` and pinned top rows, three default circles at width fractions `0.18`, `0.32` and `0.44` and height fraction `0.78` with radii 18, 14 and 22, a seed-placed soft-body loop of 10 particles at radius 24 centered at `x = 44 ± 8` and `y = 440 ± 8` with its top pinned, and a seed-placed rope of eight particles at spacing 10 from `x = 100 ± 10` and `y = 430 ± 10` with its first particle pinned and its last particle free |
| `Cloth drape` | A 12 by 8 cloth patch at 24 pixel spacing with origin `x = 40 + rng * max(0, width - 40 - 11 * 24)` and `y = 40 + rng * max(0, height * 0.25)`, interior top-row particles unpinned so the two top corners hold, and every constraint rest length scaled by 1.2 |
| `Rope drop` | An 18 by 1 cloth patch at 14 pixel spacing with origin `x = 40 + rng * max(0, width - 80 - 17 * 14)` and `y = 30 + rng * max(0, height * 0.15)`, first and last particles pinned after the middle particles are unpinned, and every constraint rest length scaled by 1.3 |
| `Ball rain` | 24 default circles with radius `6 + rng * 12`, `x = radius + rng * max(0, width - 2 * radius)` and `y = radius + rng * max(0, height * 0.4)` |
| `Stack corner` | Eight circles built from the floor upward, each with radius `8 + rng * 10`, `y = bottom - radius`, `x = radius + 6 + rng * 4`, `sleeping: true`, then `bottom = y - radius` |
| `Stress` | `settings.gravityY = 0` and 2,000 circles of radius 4 with `x = 4 + rng * max(0, width - 8)`, `y = 4 + rng * max(0, height - 8)`, speed `80 + rng * 160` and horizontal velocity of that speed with a random sign |

### Input, colors and page constants

`js/interaction.js` uses `GRAB_RADIUS = 24` world units. `nearestGrabbable` finds the nearest unpinned particle within 24 world pixels, then the nearest body whose outline contains the point. `nearestErasable` includes pinned particles. Polygon containment uses the winding direction of edge cross products. `applyPointTool` records `addBody`, `addCloth` or `erase` events and throws `unknown point tool: <tool>` for another tool. `toggleGrabAt` records `release` when a grab is active, otherwise `grab` on a grabbable target. `createPointerTools` maps pointer presses, moves and releases to the same recorded events and accepts `null`, `"drag"`, `"addBody"`, `"addCloth"` and `"erase"` as tool values.

`js/keyboard.js` maps the lowercased key `" "` to `togglePause`, `"."` to `step`, `"r"` to `reset`, `"g"` to `grab`, `"b"` to `addBody`, `"c"` to `addCloth` and `"e"` to `erase`. `resolveKeyAction` ignores a repeated key, a ctrl, meta or alt modifier, an unmapped key and an editable target (`INPUT`, `TEXTAREA`, `SELECT` or `isContentEditable`). `main.js` wires the keyboard actions to `togglePause`, `stepAndRecord`, `onReset`, `toggleGrabAt`, `applyPointTool` for the three point tools.

Draw colors live in `js/render.js`: `KIND_COLORS.constraint` is `#7ccf9a`, `KIND_COLORS.freeParticle` is `#5bb8e8`, `KIND_COLORS.pinnedParticle` is `#f0a54b`, the grab mark is `#a98ae0`, `TRAIL_COLOR` is `#8c90b8` and `COLLISION_SHAPE_COLOR` is `#ff4d6d`. `drawWorld` fills the floor band with `#3a3c5a` and strokes the floor line with `#a3a4b8`. The canvas background is `#1a1b28` in `style.css`, and the page background is `#232434`. Material colors live in `MATERIALS` in `js/bodies.js`.

`style.css` sets the panel group layout, the pressed control state (`#5a1e9c` fill with `#a98ae0` border), the focus outline (`2px solid #a98ae0`), a minimum control height of 40 pixels, the scenario alert color `#e6c07b` and a phone-width layout at 640 pixels and below.

## Where to change a behavior

### Add a preset

Add an entry to `PRESETS` in `js/scenarios.js` with a unique `name` and a `build(world)` that calls `clearScene` and fills the scene from `world.rng`. Add a matching `<option>` to `#preset-select` in `index.html`. `deserializeScenario` validates the `preset` field against `PRESETS`, and `index.html` controls the visible order. Preset builds must produce the same positions for the same seed.

### Change a material

Edit the `MATERIALS` table in `js/bodies.js`. Each material carries `color`, `friction` and `restitution`. `render.js` reads `color`, and `solver.js` reads `friction` and `restitution`. A material key outside own properties throws `unknown material: <name>`. `check.mjs` asserts material colors are distinct from each other and from the page background.

### Tune the step, solver or sleep behavior

The tick length and substep count are `FIXED_DT` and `SUBSTEPS` in `js/world.js`. The default settings sit in `createBaseWorld` in `js/world.js`. Grab pull constants `GRAB_EASE` and `GRAB_PULL_RATE` are in `js/world.js`. Solver iteration count and restitution cutoff are `SOLVER_ITERATIONS` and `REST_SPEED` in `js/solver.js`. Sleep thresholds and rest time are `SLEEP_SPEED`, `SLEEP_SPIN` and `SLEEP_TIME` in `js/bodies.js`. The broadphase cell size is `CELL_SIZE` in `js/spatialHash.js`. Clock constants `MAX_CATCHUP_TICKS` and the 60 step samples live in `js/clock.js`, and `FRAME_RATE_SAMPLES = 30` lives in `js/main.js`. `check.mjs` covers `FIXED_DT` behavior, `MAX_CATCHUP_TICKS`, the 60 sample mean, the camera constants, `CELL_SIZE` through the spatial hash candidate test, `TRAIL_LENGTH` and several settings defaults.

### Add a tool or event

Add the event type to the `applyEvent` switch in `js/events.js` and record it through `recordEvent` so live and replay paths apply it identically. Add the tool value to `TOOL_VALUES` and the pointer handlers in `js/interaction.js`, then add a `data-tool` button to the Tools group in `index.html`. Add the action to `applyPointTool` or the pointer handlers, wire the hook in `js/main.js` `hooks.onSelectTool`, and add a keyboard action to `KEY_ACTIONS` in `js/keyboard.js` when a key shortcut is needed.

### Change a keyboard mapping

Edit `KEY_ACTIONS` in `js/keyboard.js`. Keys are lowercased before lookup. The action name must match a function name passed in the `actions` object to `createKeyboardControls` in `js/main.js`.

### Change the colors

Edit `KIND_COLORS`, `TRAIL_COLOR`, `COLLISION_SHAPE_COLOR` or the inline floor colors in `js/render.js`, `MATERIALS` colors in `js/bodies.js`, or the page colors in `style.css`. `check.mjs` asserts that kind colors, material colors, the page background and the overlay palette are pairwise distinct and asserts the exact trail and collision shape colors.

## Validation rules and error messages

`deserializeWorld` in `js/world.js` validates a world record before building it. `deserializeScenario` in `js/scenarios.js` validates the outer scenario record before calling `deserializeWorld`.

| Error message | Condition |
| --- | --- |
| `invalid scenario: record must be an object` | The record is null, not an object or an array |
| `invalid scenario: version must be 1` | `version` is not 1 |
| `invalid scenario: <field> must be a finite number` | `seed`, `tick` or `nextId` is missing or not finite |
| `invalid scenario: settings must be an object` | `settings` is not a plain object |
| `invalid scenario: settings.<key> must be a finite number` | `gravityY`, `damping` or `constraintIterations` is missing or not finite |
| `invalid scenario: <field> must be an array` | `particles`, `constraints` or `bodies` is not an array |
| `invalid scenario: particle must have a finite id` | A particle has no finite numeric `id` |
| `invalid scenario: particle.position must have finite x and y numbers` | A particle position or previous point is invalid |
| `invalid scenario: particle.pinned must be a boolean` | A particle has no boolean pinned flag |
| `invalid scenario: body must have a finite id` | A body has no finite numeric `id` |
| `invalid scenario: body.position must have finite x and y numbers` | A body position or velocity point is invalid |
| `invalid scenario: body.kind must be circle or polygon` | A body kind is neither circle nor polygon |
| `invalid scenario: body.radius must be a finite number` | A circle body has no finite radius |
| `invalid scenario: body.vertices must hold at least three points` | A polygon has fewer than three vertices |
| `invalid scenario: body.vertices must have finite x and y numbers` | A polygon vertex is invalid |
| `invalid scenario: particle and body ids must be unique` | Two particles or bodies share an id, or a body reuses a particle id |
| `invalid scenario: constraint must have a finite rest length` | A constraint has no finite rest length or is not an object |
| `invalid scenario: constraint endpoint names no particle` | A constraint endpoint id names no particle in the record |
| `invalid scenario: paused must be a boolean` | The outer `paused` field is not boolean |
| `invalid scenario: preset must name a built-in preset` | The outer `preset` field is not a string or names no entry in `PRESETS` |

`deserializeWorld` also requires finite `x` and `y` on `particle.position`, `particle.previous`, `body.position` and `body.velocity`, and rejects a constraint endpoint that names no particle. A validation error leaves the live world untouched because `applyScenario` in `js/main.js` validates before assigning the returned world.

Other thrown errors in the modules are plain `Error` objects with these message categories:

- `unknown material: <name>` from `makeFallingCircle` and `makeConvexPolygon`
- `unknown preset: <name>` from `rebuild` and `replayScenario`
- `unknown event type: <type>`, `no particle with id <id>`, `no particle or body with id <id>` and `no active grab` from `js/events.js`
- `unknown point tool: <tool>`, `unknown tool: <tool>` and `no outline containment for kind <kind>` from `js/interaction.js`
- `unknown toggle: <name>` from `js/app.js`
- `unknown camera action: <action>` from `js/camera.js`
- `no outline for body kind <kind>`, `no bounds for outline kind <kind>`, `no support point for outline kind <kind>`, `no projection for outline kind <kind>`, `no center for outline kind <kind>`, `no draw path for outline kind <kind>` and `no static face for normal (<x>, <y>)` from the body, contact, solver and render helpers

Panel alerts report `Enter a slot name.` for an empty trimmed slot name, `No saved slot named "<name>".` for a missing saved slot, `Reset the scenario before replaying.` when a replay has no starting preset, and `Exported scenario.json.` after an export download.

## Checks and gate commands

`check.mjs` is a Node script that imports the DOM-free modules and reads `index.html`. It asserts with thrown errors and prints `ok` with exit code 0 when every check passes. The checks cover two-world determinism over 600 ticks, unique ids, opening placement and seed variation, circle and polygon mass and inertia, outlines and bounds, floor settling, pinned particle hold, grab pull and held-body contact, recorded events and replay, spatial hash candidate count growth, SAT contacts including containment, material rejection and color distinctness, friction and restitution pairs, polygon wall contact, off-center floor impulse spin, stacked polygon sleeping and waking, seeded preset reproducibility, scenario save and load round trips, invalid record rejection, exact reset, clock batching and catch-up cap, step timing, accessible control names in `index.html`, camera actions and mapping, pointer and erase lookup, add and erase events, world resize, trail history and pruning, keyboard mapping, cloth constraints, per-kind overrides, wind, seeded loops and ropes, tearing, runtime pinning and the cloth drape and wind motion checks.

Run the fast gate after a change:

```bash
node check.mjs
node --check js/main.js
python3 -m py_compile serve.py
git diff --check
```

Run `node --check` once per file under `js/`. A documentation-only change requires a reread of every changed file and `git diff --check`. The browser load gate serves the repository root with `python3 serve.py` and checks the page and controls at desktop width and at phone width.
