## Phase C1 - Canvas presentation and drag interaction

**Status:** active.
**Depends on:** none (starting tree at the seed `main` head).
**Scope:** create `js/interaction.js` with the pure helpers `outlineContains(outline, point)`, true when the point lies inside a `circle` outline's radius or inside a convex `polygon` outline's points, and `nearestGrabbable(world, point)`, returning the nearest unpinned particle within 24 pixels, else the nearest body whose `bodyOutline` contains the point, else `null`; and `createPointerDrag(canvas, getWorld)`, whose pointer handlers only call `recordEvent` with `{ type: "grab", targetId, point }` on press over a target, `{ type: "move", point }` while held and `{ type: "release" }` on release. The Drag tool is selected at page load, clicking the Drag button keeps it selected, and there is no deselected state in this phase; `createPointerDrag(canvas, getWorld)` keeps that signature and always handles pointer input while mounted, because Drag is the only tool. Add the `grab`, `move` and `release` cases to `applyEvent` in `js/events.js`: `grab` finds the particle or body by `targetId` and sets `world.grab` to `{ target, point }`, `move` sets `world.grab.point`, `release` sets `world.grab` to `null`. The starting step's `pullGrab` then wakes a grabbed body and pulls it toward the point, never placing it there. Draw each kind (pinned particle, free particle, constraint) in its own color, every color distinct from the others, from each `MATERIALS` color and from the page background, and mark the grabbed target. Add a `Drag` tool button to the starting `tools` panel group in `index.html`, carrying `aria-pressed="true"` while selected; wire that button in `js/app.js` without changing Pause, Reset, `mountApp(document, hooks)`, the returned `update(world)` or the `scenarios` group; extend `check.mjs`. The panel is a bare functional panel: this phase adds the Drag control to its group and styles nothing. No visible styling of groups or of the pressed state and no item 71 polish belong here.
**Gate level:** standard - user-visible interaction on the canvas and panel, no durable state, config or security seam; targeted headless helper checks plus the fast gate and a scripted browser drag bound the risk.
**Simplicity statement:** this phase handles presentation colors, one grab lookup, the three drag events and one drag tool. The pull and the wake are the starting step's; this phase adds no second pull. It does not handle add and erase tools, camera pan and zoom, trails, toggles or keyboard control, and it adds no hook or second activation path for the always-selected Drag tool because per-tool selection belongs with the other tools. That a held body keeps colliding with other bodies is not proven here, because the starting bodies do not collide with each other.

**Current state (verified):**
- `index.html` - a `header.hud` holding a `section.readout` with counters `counter-tick`, `counter-bodies`, `counter-particles` and `counter-constraints`, and four `section.panel-group` elements with `data-group` `tools` (empty), `toggles` (the Pause button, `aria-pressed`), `scenarios` (the Reset button) and `camera` (empty); a canvas `id="scene"` in `main.stage`. `style.css` gives the readout and the groups `display: contents`, so the header lays out as one row, and styles every `button` with the shared border, radius, color and focus outline.
- `js/app.js` - `mountApp(document, hooks)` reads the four counter outputs and the Pause and Reset buttons, toggles Pause through `hooks.onTogglePause(paused)` and calls `hooks.onReset()` on Reset, then returns `update(world)` writing the counters from `world.tick`, `world.bodies.length`, `world.particles.length` and `world.constraints.length`.
- `js/main.js` - sizes the canvas backing store to the CSS box with `sizeCanvas()`, creates `world` through `createWorld(SEED, width, height)`, replaces it in `onReset`, and runs the fixed-tick frame loop calling `drawWorld(ctx, world, canvas.width, canvas.height)` and `update(world)`.
- `js/render.js` - `drawWorld(ctx, world, width, height)` draws the floor in `#a3a4b8`, constraints and particles in `#ececf2` and `#a98ae0`, and each body from `bodyOutline(body)` in `MATERIALS[body.material].color`, which is `#ececf2` for `default`. The page background in `style.css` is `#232434`.
- `js/events.js` - `recordEvent(world, event)` stamps `world.tick`, appends to `world.recordedEvents` and calls `applyEvent`; `applyEvent` handles `pin` and `unpin` by `targetId` through `findParticle`, and throws on any other type.
- `js/world.js` - `createWorld` sets `grab: null`. Each substep calls `pullGrab(world)`, which for a body target calls `wakeBody` and eases its `velocity` toward `world.grab.point`, and for a particle target moves it part of the way with no leftover velocity.
- `js/bodies.js` - `bodyOutline(body)` returns `{ kind: "circle", center, radius }`; `wakeBody(body)` sets `sleeping` to false; `MATERIALS` holds `default`. The polygon outline shape `{ kind: "polygon", points }` in world space is the convex-polygon outline kind `outlineContains` accepts.
- `check.mjs` - a `node` script with a one-line header comment that asserts opening state, ids, stepping, circle outline, the grab pull, `pin` and `unpin` and the unknown-event error, then prints `ok`.

**Read first (do not invent):**
- `docs/requirements.md` items 29, 30, 39 and 42.
- `index.html`, `style.css`, `js/app.js`, `js/main.js`, `js/render.js`, `js/events.js`, `js/world.js`, `js/bodies.js` and `check.mjs` - the signatures above.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md`, `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` and `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md`.

**Build plan:**
1. `js/interaction.js` (create) with file header `// Pointer drag interaction: outline containment, grabbable lookup and recorded pointer events.`
   - `export function outlineContains(outline, point)`: for `outline.kind === "circle"` return true when `(point.x - outline.center.x) ** 2 + (point.y - outline.center.y) ** 2 <= outline.radius ** 2`; for `outline.kind === "polygon"` treat `outline.points` as the convex polygon's vertices in order and return true when the cross product of every edge `(point - a)` and `(b - a)` around the closed vertex loop has the same sign or is zero (point inside or on the boundary). Throw on any other `outline.kind`.
   - `export function nearestGrabbable(world, point)`: first scan `world.particles` in order and keep the unpinned particle whose Euclidean distance from `point` to `particle.position` is at most 24 and is strictly smaller than the best distance found so far; return that particle when one exists. Otherwise scan `world.bodies` in order, call `outlineContains(bodyOutline(body), point)`, and among matching bodies return the one whose outline center point is nearest to `point`, using `outline.center` for a circle and the average of `outline.points` for a polygon, with a strict `<` comparison so the earlier body wins a tie. Return `null` when neither search finds a target.
   - `export function createPointerDrag(canvas, getWorld)`: register `pointerdown`, `pointermove` and `pointerup` listeners on `canvas` and keep one local `activePointerId` value, initially `null`. The tool is always selected, so the listeners handle pointer input whenever mounted; no tool-selection argument, hook or global is used. Map a pointer event to world coordinates with `canvas.getBoundingClientRect()` and the backing store size: `x = (event.clientX - rect.left) * (canvas.width / rect.width)`, `y = (event.clientY - rect.top) * (canvas.height / rect.height)`. This is canvas backing coordinates equal to world coordinates; there is no camera transform in this phase. On `pointerdown`, return when `activePointerId !== null`; read `world = getWorld()`, compute `point`, and call `nearestGrabbable(world, point)`. When a target is found, store `activePointerId = event.pointerId`, call `canvas.setPointerCapture(event.pointerId)`, and call `recordEvent(world, { type: "grab", targetId: target.id, point })`. When no target is found, record nothing. On `pointermove`, return unless `event.pointerId === activePointerId`; compute `point` and call `recordEvent(getWorld(), { type: "move", point })`. On `pointerup`, return unless `event.pointerId === activePointerId`; call `recordEvent(getWorld(), { type: "release" })` and set `activePointerId = null`. Pointer capture on the canvas delivers that `pointerup` even when the pointer is released outside the canvas, so Build step 2's `release` event is still recorded. The handlers call only `recordEvent` as a world write and never assign `world.grab` or any other world field.
2. `js/events.js`, `applyEvent` - add the three event cases and a target lookup over particles and bodies.
   - `grab`: find the target by `event.targetId` in `world.particles` first, else in `world.bodies`; throw an `Error` when neither holds that id. Set `world.grab = { target, point: event.point }`.
   - `move`: throw an `Error` when `world.grab === null`; otherwise set `world.grab.point = event.point`.
   - `release`: throw an `Error` when `world.grab === null`; otherwise set `world.grab = null`.
   - Keep `pin`, `unpin`, `findParticle` and the error for an unknown event type. Do not add a second record path; `recordEvent` keeps appending stamped events and applying them before step.
3. `js/render.js` - export `KIND_COLORS = { pinnedParticle: "#ff9d5c", freeParticle: "#5ce1c2", constraint: "#7fb7ff" }` and use it in `drawWorld`: stroke constraints in `KIND_COLORS.constraint`, fill pinned particles in `KIND_COLORS.pinnedParticle` and free particles in `KIND_COLORS.freeParticle`, keep the floor `#a3a4b8` and each body's fill at `MATERIALS[body.material].color`. All three kind colors are distinct from each other, from `#ececf2` (`default` material) and from the `#232434` page background. After drawing bodies, when `world.grab !== null`, stroke a grabbed-target ring in `#ff4d6d` with line width 2: use `bodyOutline(target)` for a body (a circle path at `radius + 4` for `circle`, or a polygon path through `points` for `polygon`) and a circle centered on `target.position` at radius 6 for a particle.
4. `index.html` - in the existing `tools` `section.panel-group` only, replace the empty element with:
   ```html
   <section class="panel-group" data-group="tools" aria-label="Tools">
     <button id="drag-button" type="button" aria-pressed="true">Drag</button>
   </section>
   ```
   Keep every other element unchanged, including Pause, Reset and the `scenarios` group. The button carries the accessible name `Drag` from its text and starts selected with `aria-pressed="true"`.
5. `js/app.js`, `mountApp` - keep the Pause and Reset element lookups, click handlers and the returned `update(world)` function unchanged. Add `const dragButton = document.getElementById("drag-button");` and a click listener on it that calls `dragButton.setAttribute("aria-pressed", "true")`, so clicking Drag keeps it selected. Do not add a hook for the Drag button and do not change the `mountApp(document, hooks)` signature or its returned function. This keeps the additive edit compatible with the scenarios plan's D1 contract, which adds a `<select id="preset-select">` in the `scenarios` group and a `hooks.onPresetChange(name)` hook while keeping Pause, Reset and `mountApp(document, hooks) -> update(world)`.
6. `js/main.js` - import `createPointerDrag` from `./interaction.js`, and after `world` is created and `mountApp` is mounted, call `createPointerDrag(canvas, () => world)`. The `getWorld` closure returns the current `world` binding, so the pointer drag keeps working after `onReset` replaces `world`.
7. `check.mjs` - update the header comment to `// Headless deterministic check for the opening world state, ids, outlines, grab pull, recorded drag events, grabbable lookup and kind colors.` Extend the existing script with no new test function: import `nearestGrabbable` and `outlineContains` from `./js/interaction.js`, `KIND_COLORS` from `./js/render.js`, and `MATERIALS` beside `bodyOutline` from `./js/bodies.js`.
   - `nearestGrabbable`: with a hand-built world holding a pinned particle, a free particle and a body, assert the free particle at distance at most 24 from the point wins even when a body outline also contains the point; assert a body is returned when no particle is within 24 and its outline contains the point; assert `null` for a point outside every particle radius and body outline.
   - `outlineContains`: assert true for a point inside and false for a point outside the hand-built square convex polygon outline `{ kind: "polygon", points: [{ x: 10, y: 10 }, { x: 30, y: 10 }, { x: 30, y: 30 }, { x: 10, y: 30 }] }`, using `{ x: 20, y: 20 }` and `{ x: 40, y: 20 }` as the points.
   - Drag events: on a fresh world, mark a body `sleeping`, record a `grab` event for that body's id with a point offset from its position, and assert `world.grab.target` is the body and `world.grab.point` is the point; step once and assert the body is awake and its distance to the point decreased without its position becoming the point; record a `move` event with a new point and assert `world.grab.point` changed; record a `release` event and assert `world.grab` is `null`.
   - Colors: collect the three `KIND_COLORS` values, every `MATERIALS` entry's `color` and `#232434` for the page background, and assert every pair is different.

**Callers / wiring to update:**
- `js/main.js` - owns the frame loop and creates the pointer drag with `createPointerDrag(canvas, () => world)`, so `onReset` world replacement is read through `getWorld`.
- `js/app.js` - `mountApp` adds the Drag button listener; Pause, Reset, `mountApp(document, hooks)` and its returned `update(world)` stay unchanged.
- `index.html` - the `tools` group gains the `drag-button`; the `toggles` and `scenarios` groups stay unchanged.
- `js/events.js` - `recordEvent` and `applyEvent` callers are `js/interaction.js` and `check.mjs`; the drag passes `{ type: "grab", targetId, point }`, `{ type: "move", point }` and `{ type: "release" }` events in world coordinates.
- `js/interaction.js` - imports `recordEvent` from `./js/events.js`, `bodyOutline` from `./js/bodies.js`, and exports the three helpers above.
- `js/render.js` - `drawWorld` reads `world.grab` and `KIND_COLORS`; `check.mjs` imports `KIND_COLORS`.

**Config / schema:**
- None. `world.grab` and `world.recordedEvents` are starting fields. Retained records: none.

**Touched files:**
<!-- touched-files:start -->
- `js/interaction.js` - created: `outlineContains`, `nearestGrabbable` and `createPointerDrag`.
- `js/events.js` - changed: `grab`, `move` and `release` cases with target lookup and grab-state errors.
- `js/render.js` - changed: exported `KIND_COLORS`, per-kind drawing colors and the grabbed-target mark.
- `js/app.js` - changed: additive Drag button wiring in `mountApp`; Pause/Reset and return value unchanged.
- `js/main.js` - changed: import and create the pointer drag with `() => world`.
- `index.html` - changed: add the `drag-button` inside the `tools` panel group.
- `check.mjs` - changed: grabbable lookup, polygon outline, drag event sequence and color distinctness assertions; header comment updated.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- In `js/app.js`, change only the Drag button wiring inside `mountApp`: keep the Pause handler, Reset handler, `mountApp(document, hooks)` signature, returned `update(world)` and the `hooks` shape untouched. In `index.html`, change only the `tools` group by adding the `drag-button`; leave Pause, Reset and the `scenarios` group untouched. The scenarios plan's D1 contract adds `<select id="preset-select">` in the `scenarios` group and `hooks.onPresetChange(name)`; do not rename, relocate or remove them, and do not add a tool-selection hook.
- The Drag tool has no deselected state in this phase: `aria-pressed="true"` at page load and after every click, `createPointerDrag(canvas, getWorld)` keeps its two-argument signature and always handles pointer input while mounted. Do not invent a hook, a selected flag or a second activation mechanism; per-tool activation arrives with the other tools.
- A pointer handler never writes `world.grab` or any world field; it calls `recordEvent`. The drag is never added to `world.constraints`.
- Bodies are located and drawn only through `bodyOutline`, never through `radius` directly.
- Do not change `style.css`; this phase adds no visible styling of groups or of the pressed state and no item 71 polish. The Drag button uses the existing button styling.
- No build step, backend, dependency, external asset or absolute path.
- The starting page elements carry no accepted-reference status in `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md`.
- Permanent comments never name a plan or a phase.

**Tests:**
- Adapt `check.mjs` (no new test functions; REPO-RULES §3a): the three `nearestGrabbable` cases, the polygon `outlineContains` case, the grab/move/release event sequence and the kind/material/background color distinctness assertion, as detailed in Build plan step 7. The script header comment is updated in the same change.
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load with a scripted pointer drag, because the page, a `js/` module and the canvas interaction change. At desktop width and at phone width, open the page, confirm counters move, the Drag button shows `aria-pressed="true"`, clicking it keeps that value, and the console carries zero errors, with a screenshot at each width.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Take the `toy-physics-serve` lock, serve the root from the plan worktree with `python3 serve.py --port 8912`, and stop only the PID that command started while holding the lock.
- Open `http://127.0.0.1:8912/` at desktop width and at phone width. Confirm the Drag button is present in the tools group with `aria-pressed="true"`, clicking it keeps `aria-pressed="true"`, the tick counter advances, and the console has zero errors. Take a screenshot at each width and state what each shows.
- Drag a falling circle with a scripted pointer and confirm the circle is pulled toward the pointer, the diagonal length of its travel is less than the pointer's distance as it is pulled rather than placed on the pointer, the grabbed target is marked, and the `tick` counter keeps advancing.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `nearestGrabbable` follows the stated preference order and 24 pixel radius for particles, then body outline containment, and `outlineContains` handles both `circle` and `polygon` outlines.
- [ ] Pointer handlers only record `grab`, `move` and `release` events with pointer coordinates mapped through the canvas rect and backing size, pointer capture records `release` outside the canvas, and `applyEvent` turns them into `world.grab` with the stated throws.
- [ ] `KIND_COLORS` are pairwise distinct from each other, every `MATERIALS` color and `#232434`, `drawWorld` uses them, and a grabbed target is marked.
- [ ] `index.html` adds exactly the `drag-button` in the `tools` group with `aria-pressed="true"`, and `js/app.js` keeps Pause, Reset, `mountApp(document, hooks)` and the returned `update(world)` unchanged while keeping the Drag button selected.
- [ ] Named checks pass and the scripted drag pulls the grabbed circle toward the pointer.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports functions added/deleted. Any line counts are observations, not gates.
- [ ] Fast phase gate and the browser-load conditional gate from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` §1 pass; no slow gate is required.
- [ ] Permanent comments name no plan or phase and `docs/` stays unchanged because no `docs/` page changes behavior.
- [ ] Safety commit on branch `plan-c` and a revision-bound verification receipt exist.
- [ ] On passing evidence: compress this file into `phases/done/C1-canvas-presentation-and-drag-interaction.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** a user drags a body or particle on the canvas, the grabbed target is pulled toward the pointer through recorded events while the Drag button stays selected, and the tick counter keeps advancing.
