## Phase C1 - Canvas presentation and drag interaction

**Status:** active.
**Depends on:** none (starting tree at the seed `main` head).
**Scope:** create `js/interaction.js` with the pure helper `nearestGrabbable(world, point)` returning the nearest unpinned particle within 24 pixels, else the nearest body whose circle contains the point, else `null`, and `createPointerDrag(canvas, world, hooks)` holding the pointer against that target each frame: a particle through a `grab` constraint `{ a: particle, b: null, rest, anchor }` solved in the cloth pass, and a body by a pull toward the pointer applied inside the step, so a held body keeps colliding and is never placed on the pointer by overwriting its position or velocity; the grab never breaks while held; add a `Drag` tool button in `index.html` beside Pause and Reset; extend `check.mjs` with the `nearestGrabbable` cases. The panel is a bare functional panel: this phase adds the Drag control to the existing panel row and presents the grabbed target. No panel grouping, visible selected-tool or toggle state and no item 71 polish belong here.
**Gate level:** standard - user-visible interaction on the canvas and panel, no durable state, config or security seam; targeted headless helper checks plus the fast gate and a scripted browser drag bound the risk.
**Simplicity statement:** this phase handles presentation of the starting kinds, one grab helper and one drag tool. The panel is a bare functional panel: this phase adds the Drag control to the existing panel row and presents the grabbed target. No panel grouping, visible selected-tool or toggle state and no item 71 polish belong here. It does not handle add and erase tools, camera pan and zoom, trails, toggles or keyboard control. Those belong to C2 and C3. Pointer input enters replay only as recorded events, from the scenarios plan.

**Current state (verified):**
- `index.html` - canvas `id="scene"`, counters `counter-tick`, `counter-bodies`, `counter-particles` and `counter-constraints`, and Pause and Reset buttons.
- `js/app.js` - `mountApp(document, hooks)` returns `update(world)` and calls `hooks.onTogglePause(paused)` and `hooks.onReset()`.
- `js/render.js` - `drawWorld(ctx, world, width, height)` draws the floor, constraints, particles and falling circles.
- `js/world.js` - `settings` on the world is the serialization seam this plan reads. The scenarios plan writes it.
- `js/cloth.js` - `solveClothConstraints(world, iterations)` satisfies constraints in place.

**Read first (do not invent):**
- `docs/requirements.md` items 29, 30 and 42.
- `index.html`, `js/app.js`, `js/render.js`, `js/world.js`, `js/cloth.js` and `check.mjs` - the signatures above.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md`, `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` and `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md`.

**Build plan:**
1. `js/interaction.js` (create) - `nearestGrabbable(world, point)` as a pure helper with the stated preference order and 24 pixel radius. `createPointerDrag(canvas, world, hooks)` registers pointer handlers, for a grabbed particle sets a `grab` constraint and holds its anchor at the pointer each frame through the cloth pass, for a grabbed body records the pointer point on the world so the step pulls the body toward it, never breaks the grab while held, and calls hooks on grab and release. When the rigid-body plan's `wakeBody` exists, a grabbed sleeping body is woken through it.
2. `index.html` - add a `Drag` tool button beside Pause and Reset in the same panel row. `js/app.js` wires the button state through the existing hooks shape.
3. `check.mjs` - cases for a particle preferred inside its radius, a body inside its circle, and `null` on empty space.

**Callers / wiring:**
- `js/main.js` owns the frame loop and calls the drag hold each frame.
- `js/app.js` and the `index.html` panel are shared with the scenarios plan and change only through a coordinator resolution.

**Config / schema:**
- None. Retained records: none. Recorded pointer events belong to the scenarios plan.

**Touched files:**
- `js/interaction.js` - created: grabbable lookup and pointer drag.
- `js/render.js` - changed: presentation of the grabbed target.
- `js/app.js` - changed: Drag button wiring.
- `index.html` - changed: Drag button in the panel.
- `check.mjs` - changed: `nearestGrabbable` cases.

**Rules / MUST NOT:**
- Shared app-state files `js/app.js` and the panel in `index.html` change only through a coordinator resolution with the scenarios plan.
- No build step, backend, dependency, external asset or absolute path.
- The starting page elements carry no accepted-reference status in `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md`.
- Permanent comments never name a plan or a phase.

**Tests:**
- Adapt `check.mjs`: the three `nearestGrabbable` cases. At most 3 new test functions; this phase adds none as test functions and extends the one script.
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load with a scripted pointer drag, because the interaction changes.

**Acceptance test:**
- Executor: agent. Run `node check.mjs` and confirm it prints `ok`. Serve the root with `python3 serve.py`, open the page, drag a circle with a scripted pointer, and confirm the circle moves with the pointer, the `tick` counter advances, and the console carries no error.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `nearestGrabbable` follows the stated preference order and radius.
- [ ] The Drag button sits beside Pause and Reset and the drag holds its target each frame.
- [ ] Named checks pass and the scripted drag moves the grabbed circle.
- [ ] Safety commit on branch `plan-c` and a verification receipt.

**Exit:** a user drags a body or particle on the canvas, the grabbed target follows the pointer, and the tick counter keeps advancing.
