## Phase C1 - Canvas presentation and drag interaction

**Status:** active.
**Depends on:** C1r (done). The Drag button, `selectedTool` state and the optional `hooks.onSelectTool?.(tool)` report in `js/app.js` and `index.html` are in place and stay untouched in this phase.
**Scope:** canvas pointer drag and canvas presentation only. Create `js/interaction.js` with the pure helpers `outlineContains(outline, point)` and `nearestGrabbable(world, point)`, and `createPointerDrag(canvas, getWorld)`, whose handlers only call `recordEvent` with `{ type: "grab", targetId, point }` on a press over a target, `{ type: "move", point }` while held, and `{ type: "release" }` on release. Create `js/events.js` with `recordEvent` and `applyEvent` handling exactly the `grab`, `move` and `release` cases, writing `world.grab`. Add `grab`, `recordedEvents` and a deterministic `nextId` counter to the world in `js/world.js`, an id and a `pullGrab` step there, a circle `bodyOutline(body)` in `js/bodies.js`, and ids on particles in `js/cloth.js`. Draw pinned particles, free particles and constraints in distinct kind colors in `js/render.js`, bodies through `bodyOutline`, and mark the grabbed target. Wire `createPointerDrag` in `js/main.js` and enable or disable it from `onSelectTool`. No add or erase tools, camera, trails, toggles or keyboard control; those belong to C2 and C3.
**Gate level:** standard - user-visible interaction on the canvas, no durable state, config or security seam. Targeted headless checks in `check.mjs`, the fast gate and a scripted browser drag bound the risk.
**Simplicity statement:** this phase handles one grab lookup, three drag events, one pull in the existing step and three kind colors. The other plans' machinery stays out: no `MATERIALS` table, no sleeping bodies, no polygon bodies, no `pin` or `unpin` cases. A throw on an unknown event type, a grab for a missing id, or a `move` or `release` with no grab is the loud failure for those cases. `outlineContains` accepts a hand-built `polygon` outline because the helper's shape is part of its contract, and no body in this branch produces one yet.

**Current state (verified):**
- `index.html:15-17` - the `tools` group holds the Drag button (`data-tool="drag"`, `aria-pressed="true"`), added by C1r. `js/app.js:11-27` - `mountApp` keeps `selectedTool = "drag"`, renders `aria-pressed`, and reports a change through `hooks.onSelectTool?.(tool)` with no report for a repeated selection. No consumer of the hook exists yet.
- `js/main.js:16-26` - `world` is a `let` created by `createWorld(SEED, canvas.width, canvas.height)` and replaced in `onReset`; the sole `mountApp` call passes only `onReset` and `onTogglePause`. `sizeCanvas` sets the backing store to the CSS box, so canvas pixels equal CSS pixels in this phase. Device pixel ratio handling belongs to C2.
- `js/world.js:16-30` - `createWorld(seed, width, height)` returns `{ seed, rng, tick, width, height, settings, particles, constraints, bodies }` and calls `createOpeningState`, which adds one cloth patch at `{ x: 120, y: 60 }` with 10 columns, 6 rows and spacing 28, and circles at `(200, 80)` r18, `(320, 40)` r14 and `(420, 120)` r22. `stepWorld` runs two substeps of integrate, body step, constraint solve and collisions, then increments `tick`. No `grab`, no `recordedEvents`, no id counter exists.
- `js/cloth.js:11` - particles are `{ position, previous, pinned }` with `pinned` true on row 0. No `id` field exists on particles or bodies, and `makeFallingCircle` in `js/bodies.js:5` returns `{ kind: "circle", position, velocity, radius }`.
- `js/render.js` - `drawWorld` strokes the floor `#a3a4b8`, constraints `#ececf2`, particles `#a98ae0` (pinned radius 3, otherwise 2), and bodies `#ececf2` through `body.radius` and `body.position` directly. No `bodyOutline`, `MATERIALS` or `js/events.js` exists in this branch (verified by search over `js/` and `check.mjs`).
- `js/bodies.js` - no `wakeBody` and no `sleeping` field; `stepFallingBodies` integrates every body with gravity, floor bounce and walls in `js/world.js` (`collideBodies` clamps with `body.radius`).
- `style.css:17,36-44` - page background `#232434`, body text `#ececf2`, the one `button` rule. `docs/requirements.md` items 29, 30, 39 and 42 state the behaviour this phase lands; no docs page changes in this phase.

**Read first (do not invent):**
- `docs/requirements.md` items 29, 30, 39 and 42.
- `index.html`, `js/app.js`, `js/main.js`, `js/world.js`, `js/bodies.js`, `js/cloth.js`, `js/render.js`, `js/vec2.js` and `check.mjs` - the signatures above. `distance` in `js/vec2.js:22-24` is the distance helper.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md`.

**Build plan:**

1. `js/world.js` - in `createWorld`, add three fields to the world literal before `createOpeningState(world)` runs: `grab: null`, `recordedEvents: []` and `nextId: 1`. Every world in this branch comes from `createWorld` (the only callers are `js/main.js` and `check.mjs`), so the makers in step 2 may increment `world.nextId` directly. Add a private `pullGrab(world)` and call it at the start of each substep in `stepWorld`, before `integrateParticles` and `stepFallingBodies`:
   - If `world.grab` is null or its target is a pinned particle, do nothing.
   - Particle target: `position.x += (point.x - position.x) * 0.25` and the same for `y`, then set `previous` to a copy of the new `position` so no velocity remains.
   - Body target: set `velocity` to `(point - position) * 4` on each axis (pixels per second). The body then integrates toward the point in the same substep and never lands on it in one step.
2. Ids. `js/cloth.js`, `makeClothPatch` - each particle gains `id: world.nextId`, then `world.nextId += 1`. `js/bodies.js`, `makeFallingCircle` - the body gains `id: world.nextId`, then `world.nextId += 1`, in the same object literal and return. Ids are unique across particles and bodies within a world and increase in creation order.
3. `js/bodies.js` - add `bodyOutline(body)` returning `{ kind: "circle", center: { x: body.position.x, y: body.position.y }, radius: body.radius }`. It is the one read of a body's shape for drawing and hit testing in this phase.
4. `js/events.js` (create) - header `// Recorded pointer events and their application to the world.`
   - `recordEvent(world, event)` builds `const stamped = { ...event, tick: world.tick };`, pushes it onto `world.recordedEvents`, calls `applyEvent(world, stamped)` and returns `stamped`.
   - `applyEvent(world, event)` switches on `event.type` with exactly three cases:
     - `grab`: find the target by `[...world.particles, ...world.bodies].find((item) => item.id === event.targetId)`. Throw `new Error("grab names no particle or body")` when nothing matches. Set `world.grab = { target, point: { x: event.point.x, y: event.point.y } }` with a copied point.
     - `move`: throw `new Error("move with no grab")` when `world.grab` is null. Otherwise set `world.grab.point = { x: event.point.x, y: event.point.y }`.
     - `release`: throw `new Error("release with no grab")` when `world.grab` is null. Otherwise set `world.grab = null`.
     - Any other type throws `new Error(\`unknown event type ${event.type}\`)`. Later phases add cases to this switch; `pin` and `unpin` are not added here.
5. `js/interaction.js` (create) - header `// Pointer drag hit testing and the canvas pointer handlers.`
   - `outlineContains(outline, point)` - for `{ kind: "circle", center, radius }`, true when `distance(point, outline.center) <= outline.radius`. For `{ kind: "polygon", points }` with convex points in boundary order, true when every edge cross product `(b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x)` over consecutive point pairs (including the closing pair) has one sign or is zero. Any other `kind` returns false.
   - `nearestGrabbable(world, point)` - among unpinned particles with `distance(particle.position, point) <= 24`, return the nearest, ties by lowest `id`. Otherwise, among bodies whose `bodyOutline(body)` contains the point, return the one whose center is nearest, ties by lowest `id`. Otherwise return `null`. The return value is the particle or body object.
   - `createPointerDrag(canvas, getWorld)` returns `{ setEnabled(enabled) }` and starts enabled, matching the Drag tool selected at load. It keeps a private `dragging` flag and registers `pointerdown`, `pointermove`, `pointerup` and `pointercancel` on the canvas. A private `pointerPoint(event)` reads `canvas.getBoundingClientRect()` and returns `{ x: event.clientX - rect.left, y: event.clientY - rect.top }`.
     - `pointerdown`: do nothing when disabled or already dragging. Compute the point and `nearestGrabbable(getWorld(), point)`; do nothing when it is `null`. Otherwise set `dragging = true`, call `canvas.setPointerCapture?.(event.pointerId)`, and call `recordEvent(getWorld(), { type: "grab", targetId: target.id, point })`.
     - `pointermove`: do nothing unless enabled and dragging. Otherwise call `recordEvent(getWorld(), { type: "move", point })` with the current point.
     - `pointerup` and `pointercancel`: do nothing unless dragging. Otherwise set `dragging = false` and call `recordEvent(getWorld(), { type: "release" })`.
     - `setEnabled(false)`: set the flag false, and when dragging, set `dragging = false` and call `recordEvent(getWorld(), { type: "release" })` so a held grab never survives disabling. `setEnabled(true)` only sets the flag.
   - Handlers never write `world.grab` or any world field directly; every effect goes through `recordEvent`.
6. `js/render.js` - export `KIND_COLORS` as `{ pinnedParticle: "#ffd166", freeParticle: "#6ee7a0", constraint: "#a3a4b8" }`. In `drawWorld`: stroke the floor `#4a4c6b` (the border grey from `style.css`), constraints with `KIND_COLORS.constraint`, pinned particles with `KIND_COLORS.pinnedParticle` at radius 3 and free particles with `KIND_COLORS.freeParticle` at radius 2 (two loops over `world.particles`). Draw each body at `bodyOutline(body).center` with `bodyOutline(body).radius`, fill `#ececf2` as before. After the bodies, when `world.grab` is set, stroke a mark in `#ff8a7a` with `lineWidth` 2: radius 10 at the particle position when the target is in `world.particles`, otherwise a circle of `bodyOutline(target).radius + 6` at its center. `drawWorld` receives worlds without a `grab` field only if a caller builds one by hand; `check.mjs` and `js/main.js` both use `createWorld`, which sets `grab: null`.
7. `js/main.js` - import `createPointerDrag` from `./interaction.js`. After `sizeCanvas()` and the `world` creation, before the `mountApp` call, add `const pointerDrag = createPointerDrag(canvas, () => world);` so `getWorld` reads the current `let world` after a reset. Add `onSelectTool(tool) { pointerDrag.setEnabled(tool === "drag"); }` to the `mountApp` hooks object. No other change to `js/main.js`.
8. `index.html`, `js/app.js`, `style.css` - no edit in this phase. C1r wired the Drag button and the hook; C2 owns further tools and the device pixel ratio.
9. Docs - no page changes. `docs/requirements.md` items 29, 30, 39 and 42 already state this behaviour, and `docs/interaction.md` belongs to C3.

**Callers / wiring to update:**
- `js/main.js` - the only wiring point: `createPointerDrag` creation and the `onSelectTool` hook entry. `app.js` needs no edit because the hook already exists and is optional.
- `js/world.js` `stepWorld` - the only step change: one `pullGrab(world)` call per substep. `integrateParticles`, `stepFallingBodies`, `solveClothConstraints` and the collide helpers keep their lines.
- `check.mjs` - imports the new symbols (step 10). No other caller of `drawWorld`, `makeClothPatch` or `makeFallingCircle` exists.

**Config / schema / migrations:**
- None. No config key, migration or file format.
- Retained records and their named consumer/owner: `world.recordedEvents` holds one stamped event per pointer action. Its consumer is replay under the scenarios plan; its owner is the world, written only by `recordEvent`. `world.grab` is transient step state owned by `applyEvent` and consumed by `pullGrab` and `drawWorld`. Ids are consumed by the `grab` case lookup and by `nearestGrabbable` tie-breaking.

**Touched files:**
<!-- touched-files:start -->
- `js/interaction.js` - created: `outlineContains`, `nearestGrabbable`, `createPointerDrag`.
- `js/events.js` - created: `recordEvent`, `applyEvent` with `grab`, `move` and `release`.
- `js/world.js` - changed: `grab`, `recordedEvents`, `nextId` fields; `pullGrab` in the step loop.
- `js/bodies.js` - changed: body `id`; `bodyOutline(body)`.
- `js/cloth.js` - changed: particle `id`.
- `js/render.js` - changed: `KIND_COLORS`, kind-colored particles and constraints, bodies through `bodyOutline`, grabbed-target mark.
- `js/main.js` - changed: `createPointerDrag` creation and the `onSelectTool` hook.
- `check.mjs` - changed: hit-test, event and color assertions.
- Adds: `js/interaction.js`, `js/events.js`
<!-- touched-files:end -->

**Rules / MUST NOT:**
- A pointer handler never writes `world.grab` or any world field; it calls `recordEvent` only. The drag never enters `world.constraints`.
- Bodies are located and drawn only through `bodyOutline(body)`, never through `radius` directly, in the new and changed code. Existing collision code in `js/world.js` and `js/bodies.js` keeps its `radius` reads; this phase does not rewrite it.
- Do not add a `MATERIALS` table, sleeping bodies, polygon bodies, `pin` or `unpin` cases, or any C2 or C3 mechanic (tools, camera, trails, toggles, keyboard, device pixel ratio).
- Do not edit `index.html`, `js/app.js` or `style.css`. The shared app-state files change only through a coordinator resolution, and C1r already landed this plan's side of it.
- No build step, backend, dependency, external asset or absolute path. All randomness stays in `js/rng.js`; this phase adds no randomness.
- Permanent comments never name a plan or a phase.

**Tests:**
- Extend the existing `check.mjs` script with assertion blocks. Zero new test functions (REPO-RULES §3a); the script is the project's one headless harness and already holds the determinism check, which stays first and unchanged in behaviour.
- Import `nearestGrabbable` and `outlineContains` from `./js/interaction.js`, `recordEvent` from `./js/events.js`, `KIND_COLORS` from `./js/render.js` and `bodyOutline` from `./js/bodies.js`.
- Outline cases: a hand-built square polygon `{ kind: "polygon", points: [{x:0,y:0},{x:10,y:0},{x:10,y:10},{x:0,y:10}] }` contains `{x:5,y:5}` and not `{x:15,y:5}`. For the first body of a fresh `createWorld(SEED, 960, 540)`, `outlineContains(bodyOutline(body), body.position)` is true and a point 100 pixels to the right of the center is false.
- Lookup cases on a fresh `createWorld(SEED, 960, 540)`: the point `{x: 200, y: 80}` lies inside the first body's outline and within 24 pixels of an unpinned particle, and `nearestGrabbable` returns that particle, proving particle preference. A point inside a body and farther than 24 pixels from every unpinned particle returns that body: use the third body center moved for the check only if needed - simpler, assert on the returned value at `{x: 420, y: 120}` only after confirming in the run that no unpinned particle is within 24 pixels; otherwise pick the body point from the live world in the check by scanning bodies for one whose center is farther than 24 pixels from every unpinned particle, and assert `nearestGrabbable` returns it. `{x: 480, y: 270}` returns `null`.
- Event sequence on a fresh world: take `world.bodies[0]` and the point `{ x: body.position.x + 100, y: body.position.y + 60 }`. Record `{ type: "grab", targetId: body.id, point }`, then `{ type: "move", point }`, then step 60 ticks. Assert the body's distance to the point is smaller than at grab time, its position is not the point, and `world.grab` is not null. Record `{ type: "release" }` and assert `world.grab` is null and `world.recordedEvents` holds exactly the three stamped events in order with `tick` values set.
- Color case: the three `KIND_COLORS` values are pairwise different and none equals `#ececf2`, `#232434` or `#4a4c6b`.
- Fast gate: `node check.mjs`, `node --check` on every `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load with a scripted pointer drag, because `js/main.js`, `js/render.js` and the new modules change. Run it under the `toy-physics-serve` lock with a server this session starts; stop only that server by its own PID.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Serve the root with `python3 serve.py` on the configured port under the `toy-physics-serve` lock. Open the page at desktop width, confirm zero console errors and advancing counters.
- Script a pointer drag on the canvas: press at a point on a settled falling circle (circles settle on the floor at their creation x; read the settled position from a screenshot or by waiting for the bounce to stop), move the pointer 80 pixels right and 40 pixels up in several steps, then release. Confirm the circle moves toward the pointer path, the tick counter keeps advancing after release, and the console carries no error. Take a screenshot after the press move and one after release; the first shows the grabbed mark around the circle.
- Repeat the load only (no drag) at phone width: zero console errors, counters advance, no overlap and no horizontal scroll. The Drag button still reads `aria-pressed="true"`.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `outlineContains` handles circle and convex polygon outlines; `nearestGrabbable` prefers the nearest unpinned particle within 24 pixels, then the nearest containing body, then `null`.
- [ ] Pointer handlers call only `recordEvent`; `applyEvent` writes `world.grab` for `grab`, `move` and `release` and throws on any other type or a missing target.
- [ ] `pullGrab` wakes nothing extra and places nothing on the pointer: a grabbed body eases toward the point, a grabbed particle moves partway with no leftover velocity, and a pinned particle does not move.
- [ ] `world.grab`, `world.recordedEvents` and `nextId` exist on every `createWorld` world; particle and body ids are unique and assigned in creation order.
- [ ] Pinned particles, free particles and constraints draw in the three `KIND_COLORS` values, bodies draw through `bodyOutline` in `#ececf2`, and the grabbed target carries the `#ff8a7a` mark while held.
- [ ] `onSelectTool` enables the pointer drag for `"drag"` and disables it (releasing any held grab) for any other tool; reset keeps dragging working through `getWorld`.
- [ ] Named checks pass (`node check.mjs` prints `ok`) and the scripted browser drag pulls the grabbed circle toward the pointer with zero console errors.
- [ ] Test budget respected (REPO-RULES §3a). The receipt reports functions added and deleted (zero and zero for this phase).
- [ ] Fast phase gate and the browser load conditional gate pass. Slow gates: none.
- [ ] Named docs pages: none require an edit, and no page refers to a plan.
- [ ] Safety commit on branch `plan-c` with a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/C1-canvas-presentation-and-drag-interaction.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** a user presses on a particle or a falling circle, drags, and the target is pulled toward the pointer through recorded `grab`, `move` and `release` events that replay can consume; each kind draws in its own color and the grabbed target is marked. Tools, camera and touch arrive in C2.
