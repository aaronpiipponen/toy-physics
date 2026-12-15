## Phase C1 - Canvas presentation and drag interaction

**Status:** active.
**Depends on:** `phases/done/C1r-drag-tool-button.md`, `phases/done/C1r2-circle-id-and-grab-order.md`, and the frozen contract at `phases/done/C1-canvas-presentation-and-drag-interaction.md`.
**Scope:** Re-prove the landed C1 outcome in table order after C1r2. The implementation landed at `159c2c3` and its contract stands frozen in `phases/done/`. This phase verifies that contract against current code, runs the headless checks, and supplies the browser scripted-drag proof named in the move-on gate. It builds nothing new unless verification finds a proven gap at a named line, and it does not redo C1. Keyboard equivalents, trails and toggles stay with C3. The remaining tools, camera and touch stay with C2. Panel styling stays with the polish plan. Item 30's clause that a held body keeps colliding belongs to the rigid-body plan. Materials distinct colors for plan-b materials arrive at the release merge, because this branch carries one body color and no `MATERIALS` table.
**Gate level:** standard - the verified behavior is user-visible pointer interaction and rendering, and the browser-load conditional gate applies to the acceptance proof. No production change is expected, so no new behavior is gated beyond that proof.
**Simplicity statement:** No sleeping state and no `wakeBody` exist on this branch, so the scoped phrase "and woken" adds no wake machinery here. A grabbed body gets its velocity set toward the grab point by `pullGrab`, and a grabbed particle moves partway with its velocity cleared. Nothing else is deliberately handled for a case with no code in this branch. No second drag path, no materials seam, and no placeholder rigid machinery are added.

**Current state (verified):**
- `js/events.js:4` - `recordEvent(world, event)` stamps the tick, pushes onto `world.recordedEvents`, applies and returns the stamped event. `applyEvent` (`js/events.js:12`) handles exactly `grab`, `move` and `release`, throws `grab names no particle or body` for a missing id, `move with no grab` or `release with no grab` with no grab, and `unknown event type <type>` otherwise.
- `js/world.js:27` - `createWorld(seed, width, height)` carries `grab: null`, `recordedEvents: []` and `nextId: 1` before `createOpeningState(world)` runs at `js/world.js:31`. `pullGrab(world)` (`js/world.js:93`) runs first in each substep at `js/world.js:111`, before `integrateParticles` at `js/world.js:112`: a particle target moves a quarter of the way to the point and clears velocity through `previous`, a body target gets velocity toward the point, and a pinned target does nothing.
- `js/bodies.js:4` - `makeFallingCircle(world, position, radius)` assigns `id: world.nextId`, increments the counter, then appends. `bodyOutline(body)` (`js/bodies.js:12`) returns `{ kind: "circle", center, radius }` and is the one shape read for drawing and hit testing in the new and changed code.
- `js/interaction.js:7` - `outlineContains(outline, point)` handles circle outlines by distance and convex polygon outlines by edge cross-product sign, and returns false for any other kind. `nearestGrabbable(world, point)` (`js/interaction.js:29`) returns the nearest unpinned particle within 24 pixels, else the containing body with the nearest center, else null, with ties by lowest id. `createPointerDrag(canvas, getWorld)` (`js/interaction.js:56`) returns `{ setEnabled(enabled) }`, starts enabled, and its handlers only call `recordEvent`. Disabling while dragging records a release.
- `js/render.js:5` - `KIND_COLORS` is `{ pinnedParticle: "#ffd166", freeParticle: "#6ee7a0", constraint: "#a3a4b8" }`. Pinned particles draw at radius 3, free particles at radius 2, constraints in the constraint color, the floor in `#4a4c6b`, bodies through `bodyOutline` in `#ececf2`, and a grabbed target carries a `#ff8a7a` stroke mark (radius 10 for a particle, outline radius plus 6 for a body) at `js/render.js:40`.
- `js/main.js:19` - `createPointerDrag(canvas, () => world)` wires the handlers, and `onSelectTool(tool)` at `js/main.js:28` enables the drag exactly for the `"drag"` tool. The reference element for the Drag button is the existing Pause and Reset buttons beside it in `index.html:18`: a plain `button` in the header panel.
- `index.html:15` - the `tools` panel group holds the Drag button (`id="drag-tool-button"`, `data-tool="drag"`, `aria-pressed="true"` at mount, from the C1r contract).
- `check.mjs:41` to `check.mjs:130` - existing blocks prove outline containment for polygon and body outlines, grab lookup preference and null in empty space, a recorded grab-move-release pulling a body toward the point without placing it there, kind colors pairwise distinct from body, background and floor colors, circle ids from `world.nextId`, and `pullGrab` first in the substep (the `143.75` assertion from C1r2).
- `js/bodies.js` has no `wakeBody`, `sleeping`, `MATERIALS`, `angle`, `mass`, `inertia` or `stepRigidBodies` symbol on this branch. `stepFallingBodies` remains until the release merge replaces it.

**Read first (do not invent):**
- `phases/done/C1-canvas-presentation-and-drag-interaction.md` - the frozen contract this phase re-proves and must not rebuild.
- `phases/done/C1r-drag-tool-button.md` - the Drag button shape and the `onSelectTool` reporting rule.
- `phases/done/C1r2-circle-id-and-grab-order.md` - the pullGrab-first order and the rule against restoring the earlier grab bracket at merge.
- `docs/requirements.md` items 29, 30 and 39 - canvas renders every item each frame, a pointer drag holds the grabbed target for the drag, and each kind renders in a distinct color.
- `js/events.js`, `js/interaction.js`, `js/render.js`, `js/world.js`, `js/bodies.js`, `js/main.js`, `index.html`, `check.mjs` - every file named above, at the signatures above.

**Build plan:**
1. Verify-only audit. Read each current-state line above against the live file. Confirm every frozen-contract bullet in the two done files is present at the named symbol. Change no production file. If any bullet is missing or drifted, stop and report the root-cause line by name instead of rebuilding the phase. Only the advancer may fold a proven one-line correction into this phase.
2. `check.mjs` - change nothing unless step 1 or step 3 finds a named proof gap at a specific line. Zero new test functions in that case too (adapt the existing block that covers the behavior). The existing blocks already cover outline containment, grab lookup, the recorded grab sequence pulling a body without placing it, kind colors, circle ids and pullGrab-first order.
3. Browser acceptance. Serve the root and run the scripted drag in the Acceptance test. Confirm the grab mark, the pulled-not-placed body, advancing counters and zero console errors at desktop width, and a clean load at phone width.
4. No `docs/` page changes. No behavior changes, and `docs/interaction.md` belongs to C3.

**Callers / wiring to update:**
- None expected. The live wiring is `js/main.js:19` (`createPointerDrag`) and `js/main.js:28` (`onSelectTool` enabling it exactly for `"drag"`), with `mountApp` reporting tool changes through `hooks.onSelectTool?.(tool)` per the C1r contract. Step 1 confirms this wiring only.

**Config / schema / migrations:**
- None. No settings key, schema or migration changes.
- Retained records: none added. `world.recordedEvents` and `world.grab` are the existing C1 records. Their consumer is the recorded-event application in `js/events.js`, owned by that module.

**Touched files:**
<!-- touched-files:start -->
- `check.mjs` - changed only if step 1 or step 3 proves a named gap: adapt the existing covering block, zero new test functions
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT rebuild C1, add a second drag path, or write `world.grab` from a pointer handler outside `recordEvent` and its `applyEvent` cases.
- MUST NOT add `wakeBody`, a `sleeping` field, a `MATERIALS` table, rigid circle fields or `stepRigidBodies`. Those are plan-b and release merge work, and this branch has no such symbol.
- MUST NOT move `pullGrab` from the first substep slot or restore the earlier grab bracket (between particle integration and the body step) at merge time.
- MUST NOT change `KIND_COLORS`, the grab mark colors or radii, the 24 pixel grab radius, or the Drag button shape. All stand frozen in the done contracts.
- MUST NOT add panel styling. Visible styling of tool state belongs to the polish plan.
- No build step, backend, dependency or external asset; all randomness from `js/rng.js`. Permanent comments never name a plan or a phase.

**Tests:**
- New/changed/deleted: none expected. `check.mjs` blocks at lines 41 to 130 already prove the frozen contract. Zero new test functions, inside the REPO-RULES §3a budget. No existing check is deleted or weakened.
- Fast gate: `node check.mjs`, `node --check` on `check.mjs` and on every `js/` file the phase touches (none expected, so on `check.mjs` alone), `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because the move-on gate names a browser load with a scripted drag. Agent generation: not run, no agent files change.
- Slow gate (over two minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Take the `toy-physics-serve` lock, then serve the root with `python3 serve.py --port <port>` on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json`. Open the page at desktop width and confirm zero console errors.
- Confirm the tick counter advances without input. With the Drag button selected (its `aria-pressed` is `"true"` beside the Pause and Reset buttons), press on a body on the canvas, hold, and move the pointer a clear distance. Confirm the `#ff8a7a` grab mark ring shows on the grabbed target, the body moves toward the pointer and does not land on it, and the tick counter keeps advancing. Release the pointer and confirm the mark clears.
- Repeat the load at phone width. Confirm counters advance and zero console errors. No subjective look judgment is needed: the proof is the observed mark, motion, counter movement and clean console.
- Stop only the server process this session started, by its PID, while holding the lock.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] Every frozen-contract bullet in `phases/done/C1-canvas-presentation-and-drag-interaction.md` and `phases/done/C1r-drag-tool-button.md` is confirmed present at its named symbol, with no production rebuild.
- [ ] `node check.mjs` prints `ok`, including outline containment, grab lookup, the recorded grab sequence, kind colors, circle ids and the `143.75` pullGrab-first assertion, with zero new test functions.
- [ ] Browser scripted drag shows the grab mark, pulls the body toward the pointer without placing it there, keeps counters advancing, and reports zero console errors at desktop width and a clean load at phone width.
- [ ] No `wakeBody`, `sleeping`, `MATERIALS`, rigid field or placeholder machinery added, and no styling added.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports functions added and deleted. Any line counts are observations, not gates.
- [ ] Fast phase gate and the browser-load conditional gate pass; slow gates ran once by named owner (none here).
- [ ] The named `docs/` pages are updated in this change, none is stale or wrong, and none refers to a plan. (No docs page changes in this phase.)
- [ ] Safety commit. A verify-only pass with no file change still records its receipt against the tested head.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence only when separate acceptance was required.
- [ ] On passing evidence: leave `phases/done/C1-canvas-presentation-and-drag-interaction.md` as the frozen contract (refresh it only if a step changed a seam), and flip the `full-plan.md` C1 row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** the landed C1 contract stands re-proven headlessly and by a browser scripted drag, with the Drag tool pulling a grabbed body toward the pointer and never placing it there, and no production change beyond a proven one-line correction.
