## Phase C1 - Canvas presentation and drag interaction

**Status:** active.
**Depends on:** none (starting tree at the seed `main` head).
**Scope:** create `js/interaction.js` with the pure helpers `outlineContains(outline, point)`, true when the point lies inside a `circle` outline's radius or inside a convex `polygon` outline's points, and `nearestGrabbable(world, point)`, returning the nearest unpinned particle within 24 pixels, else the nearest body whose `bodyOutline` contains the point, else `null`; and `createPointerDrag(canvas, getWorld)`, whose pointer handlers only call `recordEvent` with `{ type: "grab", targetId, point }` on press over a target, `{ type: "move", point }` while held and `{ type: "release" }` on release. Add the `grab`, `move` and `release` cases to `applyEvent` in `js/events.js`: `grab` finds the particle or body by `targetId` and sets `world.grab` to `{ target, point }`, `move` sets `world.grab.point`, `release` sets `world.grab` to `null`. The starting step's `pullGrab` then wakes a grabbed body and pulls it toward the point, never placing it there. Draw each kind (pinned particle, free particle, constraint) in its own color, every color distinct from the others, from each `MATERIALS` color and from the page background, and mark the grabbed target. Add a `Drag` tool button to the starting `tools` panel group in `index.html`, carrying `aria-pressed="true"` while selected; extend `check.mjs`. The panel is a bare functional panel: this phase adds the Drag control to its group and styles nothing. No visible styling of groups or of the pressed state and no item 71 polish belong here.
**Gate level:** standard - user-visible interaction on the canvas and panel, no durable state, config or security seam; targeted headless helper checks plus the fast gate and a scripted browser drag bound the risk.
**Simplicity statement:** this phase handles presentation colors, one grab lookup, the three drag events and one drag tool. The pull and the wake are the starting step's; this phase adds no second pull. It does not handle add and erase tools, camera pan and zoom, trails, toggles or keyboard control. Those belong to C2 and C3. That a held body keeps colliding with other bodies is not proven here, because the starting bodies do not collide with each other.

**Current state (verified):**
- `index.html` - a `header.hud` holding a `section.readout` with counters `counter-tick`, `counter-bodies`, `counter-particles` and `counter-constraints`, and four `section.panel-group` elements with `data-group` `tools` (empty), `toggles` (the Pause button, `aria-pressed`), `scenarios` (the Reset button) and `camera` (empty); a canvas `id="scene"` in `main.stage`. `style.css` gives the readout and the groups `display: contents`, so the header lays out as one row.
- `js/app.js` - `mountApp(document, hooks)` returns `update(world)` and calls `hooks.onTogglePause(paused)` and `hooks.onReset()`.
- `js/main.js` - creates `world` through `createWorld(SEED, width, height)`, replaces it in `onReset`, and runs the fixed-tick frame loop.
- `js/render.js` - `drawWorld(ctx, world, width, height)` draws the floor, constraints and particles in `#ececf2` and `#a98ae0`, and each body from `bodyOutline(body)` in `MATERIALS[body.material].color`, which is `#ececf2` for `default`. The page background in `style.css` is `#232434`.
- `js/events.js` - `recordEvent(world, event)` stamps `world.tick`, appends to `world.recordedEvents` and calls `applyEvent`; `applyEvent` handles `pin` and `unpin` by `targetId` and throws on any other type.
- `js/world.js` - `createWorld` sets `grab: null`. Each substep calls `pullGrab(world)`, which for a body target calls `wakeBody` and eases its `velocity` toward `world.grab.point`, and for a particle target moves it part of the way with no leftover velocity.
- `js/bodies.js` - `bodyOutline(body)` returns `{ kind: "circle", center, radius }`; `wakeBody(body)` sets `sleeping` to false; `MATERIALS` holds `default`.

**Read first (do not invent):**
- `docs/requirements.md` items 29, 30, 39 and 42.
- `index.html`, `style.css`, `js/app.js`, `js/main.js`, `js/render.js`, `js/events.js`, `js/world.js`, `js/bodies.js` and `check.mjs` - the signatures above.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md`, `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` and `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md`.

**Build plan:**
1. `js/interaction.js` (create) - `outlineContains` and `nearestGrabbable` as pure helpers with the stated preference order and 24 pixel radius. `createPointerDrag(canvas, getWorld)` registers pointer handlers on the canvas while the Drag tool is selected, reads the current world through `getWorld()` and maps the pointer to world coordinates; its handlers call only `recordEvent`.
2. `js/events.js` - the `grab`, `move` and `release` cases. `grab` throws when no particle or body carries the `targetId`; `move` and `release` throw when `world.grab` is `null`.
3. `js/render.js` - an exported table of kind colors, one per kind, distinct from the material colors and the background, and a mark on `world.grab.target` while it is set.
4. `index.html` and `js/app.js` - a `Drag` tool button in the `tools` group with an accessible name, `aria-pressed` following its selection, wired through the existing hooks shape.
5. `js/main.js` - create the pointer drag with a `getWorld` that returns the current world, so a reset keeps dragging working.
6. `check.mjs` - `nearestGrabbable` prefers a particle inside its radius, finds a body inside its outline and returns `null` on empty space; `outlineContains` is true inside and false outside a hand-built square `polygon` outline; a `grab` event through `recordEvent` on a body marked `sleeping` leaves it awake and closer to the point after one tick without being placed on it, `move` updates the point, and `release` leaves `world.grab` `null`; the kind colors exported from `js/render.js`, every `MATERIALS` color and the background are pairwise different, so the check also covers any material added to the table later.

**Callers / wiring:**
- `js/main.js` owns the frame loop and creates the pointer drag.
- `js/app.js` and the `index.html` panel are shared with the scenarios plan and change only through a coordinator resolution.

**Config / schema:**
- None. `world.grab` and `world.recordedEvents` are starting fields. Retained records: none.

**Touched files:**
- `js/interaction.js` - created: outline test, grabbable lookup, pointer drag.
- `js/events.js` - changed: `grab`, `move` and `release` cases.
- `js/render.js` - changed: kind colors and the grabbed-target mark.
- `js/app.js` - changed: Drag button wiring.
- `js/main.js` - changed: pointer drag creation.
- `index.html` - changed: Drag button in the `tools` group.
- `check.mjs` - changed: lookup, outline and drag event cases.

**Rules / MUST NOT:**
- Shared app-state files `js/app.js` and the panel in `index.html` change only through a coordinator resolution with the scenarios plan.
- A pointer handler never writes `world.grab` or any world field; it calls `recordEvent`. The drag is never added to `world.constraints`.
- Bodies are located and drawn only through `bodyOutline`, never through `radius` directly.
- No build step, backend, dependency, external asset or absolute path.
- The starting page elements carry no accepted-reference status in `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md`.
- Permanent comments never name a plan or a phase.

**Tests:**
- Adapt `check.mjs`: the three `nearestGrabbable` cases, the polygon outline case, the drag event sequence and the color distinctness assertion. At most 3 new test functions; this phase adds none as test functions and extends the one script.
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load with a scripted pointer drag, because the interaction changes.

**Acceptance test:**
- Executor: agent. Run `node check.mjs` and confirm it prints `ok`. Serve the root with `python3 serve.py`, open the page, select Drag, drag a circle with a scripted pointer, and confirm the circle is pulled toward the pointer, the `tick` counter advances, and the console carries no error.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `nearestGrabbable` follows the stated preference order and radius, and `outlineContains` handles both outline kinds.
- [ ] Pointer handlers only record `grab`, `move` and `release` events, and `applyEvent` turns them into `world.grab`.
- [ ] Each kind and material draws in a distinct color against the background.
- [ ] Named checks pass and the scripted drag pulls the grabbed circle toward the pointer.
- [ ] Safety commit on branch `plan-c` and a verification receipt.

**Exit:** a user drags a body or particle on the canvas, the grabbed target is pulled toward the pointer through recorded events, and the tick counter keeps advancing.
