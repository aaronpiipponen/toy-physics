## Phase P4 - Closing survey remediation

**Status:** active.
**Depends on:** C3, frozen in `phases/done/C3-trails-toggles-and-keyboard-control.md`, and findings 1 to 7 of `findings/closing-survey-2026-12-21.md`.
**Scope:** fix survey findings 1 to 7 only. In `js/interaction.js`, clear a stale held pointer drag or keyboard grab on a replaced world before the early returns in `onPointerDown` and `onKeyDown`, and correct the `createPointerTools` doc comment wording. In `check.mjs`, replace four error-message assertions with throw-only assertions, make the pinned-exclusion fixture non-vacuous, and add inline assertions for an unknown outline kind, nearest-body ranking with overlapping bodies, and recorded `addCloth` and successful `erase` events. In `docs/interaction.md`, correct keyboard parity and ignored-key wording. Zero new test functions, no new scope, and no behavior change beyond clearing stale held state on a replaced world.
**Gate level:** standard - local input-state cleanup and headless inline assertions with a browser-load gate because `js/interaction.js` changes. There is no security, durable data or configuration seam; the browser load gate at desktop and phone width is the only conditional gate.
**Simplicity statement:** this phase fixes exactly the seven survey findings. It adds no general pointer-state framework, no new test function or suite, and no error recovery beyond clearing stale held state when the world was replaced. It deletes the two duplicated stale-keyboard-grab checks in the handlers and leaves every accepted or out-of-scope survey item untouched. The four test catch blocks only set an assertion flag and never swallow a product failure in product code.

**Current state (verified):**
- `js/interaction.js` - `createPointerTools(canvas, getWorld, getCamera)` returns `{ setTool, getKeyboardPoint }` and holds `tool`, `drag`, `keyboardPoint` and `keyboardGrab` in its closure. `endDrag(recordRelease)` clears `drag`, releases pointer capture when captured, and records `release` only when `recordRelease` is true.
- `js/interaction.js:95-115` - `onPointerDown(event)` clears a stale `keyboardGrab` at line 96, then returns at line 97 when `tool === null`, the button is not 0, `drag !== null` or `keyboardGrab !== null`. A stale `drag` from a replaced world therefore blocks the press.
- `js/interaction.js:133-181` - `onKeyDown(event)` filters modifier keys and unhandled keys, calls `preventDefault`, returns on `drag !== null` at line 139, and clears a stale `keyboardGrab` at line 140. A stale `drag` from a replaced world therefore makes every handled key return without acting.
- `js/interaction.js:117-131` - `onPointerMove` and `onPointerEnd` already clear a drag whose world was replaced. `setTool` at lines 183-190 records a `release` only when the world matches and clears `keyboardGrab`.
- `js/interaction.js:42-60` - the `createPointerTools` doc comment says `getKeyboardPoint()` is null "before the first keyboard tool action" at line 46 while lines 53-54 say "on the first keyboard tool action or arrow press". Lines 50-52 say only "keyboard tool keys" are ignored during a pointer drag, while lines 136-139 ignore all handled keys (`ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown`, `g`, `b`, `c`, `e`) while a drag is held.
- `js/main.js:33-38` - `onReset` replaces `world` with `createWorld(SEED, viewport.width, viewport.height)`, calls `resizeWorld`, and replaces `camera` with `createCamera()`. `createPointerTools` receives `() => world` and `() => camera` at line 31.
- `js/app.js:85-97` - the document `keydown` listener handles `p`, `.` and `r` independently of `js/interaction.js`, so those playback keys act during a pointer drag.
- `check.mjs:66-72,136-142,143-151,229-239` - four assertions set a boolean from `error.message.startsWith(...)` or `error.message.includes(...)`, testing error wording instead of only that the call throws.
- `check.mjs:89-100` - the `hitScene` query `{ x: 12, y: 0 }` puts unpinned particle id 2 at distance 2, id 3 at distance 8 and pinned particle id 1 at distance 12, so id 2 wins even without pinned filtering.
- `check.mjs:74-87` - circle and polygon `outlineContains` results are asserted, with no assertion that an unknown outline kind throws.
- `check.mjs:101-109` - every `nearestGrabbable` fixture holds at most one body, so body ranking by outline-center distance is unproven.
- `check.mjs:186-205,207-239` - `addCloth` and successful `erase` events are applied and checked through world state, with no assertion on their entries in `world.recordedEvents`.
- `docs/interaction.md:14,41` - line 14 says only "keyboard tool keys" are ignored during a pointer drag, and line 41 says keyboard keys provide the same pause, single step, reset and tool actions as the buttons although `index.html:17-39` has no single-step button.
- `index.html:17-39` - the panel has tools, toggles, Reset and camera buttons, with no single-step button.
- `docs/interaction.md:52` - the page says changing the tool or resetting the world ends a held grab; this stays true with the handler-entry stale-state clear.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/plan-c/findings/closing-survey-2026-12-21.md` - findings 1 to 7 are the whole scope; the accepted and out-of-scope lists are not acted on.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/full-plan.md` - the P4 scoped row and binding design rules; the phase status row is updated after this file exists.
- `js/interaction.js` - `outlineContains(outline, point)`, `nearestGrabbable(world, point)`, `nearestErasable(world, point)`, `createPointerTools(canvas, getWorld, getCamera)`, `endDrag(recordRelease)` and the four handlers.
- `js/main.js` - `onReset()` and `createPointerTools(canvas, () => world, () => camera)`; reset replaces the world and camera that the getters read.
- `js/app.js` - `mountApp(document, hooks)` and its `document` `keydown` listener handling `p`, `.` and `r`.
- `js/events.js` - `recordEvent(world, event)` stamps, applies and appends; `applyEvent(world, event)` handles the eight event types and throws on invalid input.
- `js/world.js` - `createWorld(seed, width, height)` returns `grab: null` and `recordedEvents: []`; `stepWorld(world)` advances one fixed tick.
- `js/bodies.js` - `bodyOutline(body)` returns `{ kind: "circle", center, radius }` for a circle and throws on an unknown body kind.
- `index.html` - the control panel buttons.
- `check.mjs` - the single headless script and its existing assertions named above.
- `docs/interaction.md` - the user page edited by this phase.
- `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - `base_url` is `http://127.0.0.1:8911/` and the shared lock is `toy-physics-serve`.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` - gate commands, server lock rules and prose rules.

**Build plan:**
1. `js/interaction.js`, `createPointerTools` -> `onPointerDown(event)` and `onKeyDown(event)` - at the first statements of both handlers, before every early return (modifier, unhandled-key, tool, button, drag and keyboard-grab checks), clear stale held state against `getWorld()`:
   - when `drag !== null && getWorld() !== drag.world`, call `endDrag(false)`. `endDrag(false)` sets `drag = null`, releases pointer capture when `canvas.hasPointerCapture(pointerId)` is true, and records no `release` event.
   - when `keyboardGrab !== null && getWorld() !== keyboardGrab.world`, set `keyboardGrab = null` and record no event.
   Remove the now-duplicated stale `keyboardGrab` checks at `js/interaction.js:96` in `onPointerDown` and `js/interaction.js:140` in `onKeyDown`. Leave `onPointerMove`, `onPointerEnd` and `setTool` mismatch handling unchanged. No handler signature, return shape, event type or `recordEvent` path changes. This is the phase's only behavior change.
2. `js/interaction.js`, `createPointerTools` doc comment (current lines 42-60) - state that `getKeyboardPoint()` returns the keyboard cursor in world coordinates or null before the first arrow or tool key. State the ignored keys accurately: while a pointer drag is held, a second pointer press and the arrow keys and `G`, `B`, `C` and `E` are ignored, while the keyboard pause, single-step and reset keys act. While a keyboard grab is held, pointer presses and `B`, `C` and `E` are ignored, while `G`, the arrow keys and the keyboard pause, single-step and reset keys act. State that the keyboard cursor starts at the canvas center on the first arrow or tool key. State that a drag or keyboard grab whose world was replaced ends without recording a release and that the next pointer press or handled key clears the stale hold before its other checks. Keep no semicolons, history words or plan names.
3. `check.mjs` - keep the one inline script and add zero test functions:
   - Replace the four error-message assertions at current lines 66-72 (unknown event type), 136-142 (`grab` with an unknown target id), 143-151 (`move` and `release` without an active grab) and 229-239 (`erase` with an unknown target id). Catch any error and set the existing boolean flag to `true` without reading `error` or `error.message`. Keep each outer "did not throw" check failure message and the existing `recordedEvents` unchanged assertion.
   - Make the pinned-exclusion fixture non-vacuous: in `hitScene` at current lines 89-100, keep the fixtures and change the query to `nearestGrabbable(hitScene, { x: 1, y: 0 })` instead of `{ x: 12, y: 0 }`. Pinned id 1 is then at distance 1, unpinned id 2 at distance 9 and id 3 at distance 19. The existing `nearest.id !== 2` assertion passes only when pinned particles are excluded.
   - Add an unknown-outline-kind assertion after the circle and polygon assertions at current lines 74-87: call `outlineContains({ kind: "triangle" }, { x: 0, y: 0 })` inside a throw-only `try`/`catch` and throw a check error when nothing is caught. Do not inspect the error object.
   - Add a nearest-body ranking fixture with `particles: []` and two overlapping circle bodies, id 4 at `{ x: 100, y: 100 }` and id 5 at `{ x: 110, y: 100 }`, both radius 30. Assert `nearestGrabbable(fixture, { x: 118, y: 100 })` returns id 5: both outlines contain the point, and id 5's outline center is distance 8 from the point against distance 18 for id 4.
   - On `addClothWorld`, assert `recordedEvents.length === 1` and that its event has type `"addCloth"`, tick 0, and point `clothOrigin`.
   - On `eraseWorld`, after the successful `erase` record before the unknown-target assertion, assert `recordedEvents.length === 1` and that its event has type `"erase"`, `targetId === erasedParticle.id`, and tick 0. Keep the later assertion that a throwing `erase` leaves `recordedEvents.length` unchanged.
4. `docs/interaction.md` - replace line 14 with: "While a pointer drag is held, other pointer presses are ignored, as are the arrow keys and the `G`, `B`, `C` and `E` keys. The playback keys `P`, `.` and `R` act during a pointer drag." Replace line 41 with: "The keyboard keys operate playback, advance the simulation by one tick, reset the world and operate the pointer tools." Keep the remaining sections and bullets; the other page statements match the built behavior.

**Callers / wiring to update:**
- `js/main.js:31` - `createPointerTools(canvas, () => world, () => camera)` already supplies the current world getter. After `onReset` at `js/main.js:33-38` replaces `world`, the new handler-entry check sees the replaced world. No edit.
- `js/app.js:85-97` - the document `keydown` listener already handles `p`, `.` and `r` during a held pointer drag. No edit; the corrected page now states this.
- `js/events.js:20-25` - `recordEvent` stamps, applies and appends events. The interaction handlers still call only `recordEvent` for world changes. No edit and no new event type.
- `js/world.js:29-55` - `createWorld` and `createOpeningState` build a fresh world with `grab: null` and `recordedEvents: []`. No edit.
- `js/bodies.js:24-29` - `bodyOutline` returns circle outlines for circle bodies. No edit; the new ranking fixture uses circle outlines.
- `index.html` - no edit; there is no single-step button, which the corrected keyboard paragraph reflects.
- No other caller changes: `outlineContains`, `nearestGrabbable` and `nearestErasable` keep their signatures and are called only from `js/interaction.js` and `check.mjs`.

**Config / schema / migrations:**
- None. No configuration key, schema, migration, generated file or saved record changes. The `check.mjs` assertions are test-only and not product records.

**Touched files:**
<!-- touched-files:start -->
- `js/interaction.js` - changed: clear stale held drag or keyboard grab on a replaced world at handler entry, remove duplicate stale checks, correct the `createPointerTools` doc comment.
- `check.mjs` - changed: throw-only error assertions, non-vacuous pinned fixture, unknown outline kind, overlapping-body ranking and recorded `addCloth` and successful `erase` inline assertions.
- `docs/interaction.md` - changed: keyboard parity and ignored-key wording.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Fix only findings 1 to 7. Do not act on the accepted or out-of-scope lists in the survey note, and add no scope beyond them.
- Do not change behavior beyond clearing a stale pointer drag or keyboard grab when `getWorld()` differs from the held world. A drag remains never a constraint, and a replacement world keeps its own `grab: null`.
- Do not edit `js/app.js`, `js/main.js`, `index.html`, `style.css`, `js/events.js`, `js/world.js` or `js/bodies.js`. `js/app.js` and `index.html` are shared protected files.
- Handlers write the world only through `recordEvent`; record no event while clearing a stale hold. `endDrag(false)` and clearing `keyboardGrab` must not call `recordEvent`.
- Zero new test functions, suites or helper modules. All added assertions stay inline in `check.mjs`. Do not delete, weaken or rewrite existing assertions except the four error-wording checks named in step 3.
- Throw-only assertions must not read `error.message`, error class or error name. The `catch` blocks in `check.mjs` set an assertion flag only; product code never catches and ignores an error.
- Comments and the page follow `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md`: present-tense current behavior, no history or plan/phase/survey names, no semicolons or dash punctuation in prose, American English, no author or date stamps.
- No build step, backend, dependency, external asset or absolute asset path. The page keeps relative paths, seeded randomness from `js/rng.js`, fixed-tick stepping, and no fluid simulation or cloth self-collision.

**Tests:**
- New/changed/deleted: `check.mjs` - zero new test functions and zero deleted test functions. Inline assertions added and changed as build plan step 3 (unknown outline kind, overlapping-body ranking, recorded `addCloth` and successful `erase` events, throw-only error assertions, non-vacuous pinned-exclusion fixture). Budget maximum is 3 new test functions and 0 are used.
- Fast gate: `node check.mjs` prints `ok`. Run `node --check` once per `js/` file, including `node --check js/interaction.js`, then `python3 -m py_compile serve.py` and `git diff --check`.
- Conditional gates:
  - Browser load is required because `js/interaction.js` changes, and it is the final browser gate at desktop and phone width. Take the `toy-physics-serve` shared lock before starting the server, stop only the server process started with its own captured PID, confirm the port no longer listens, then release the lock.
  - Server port is 8911 from `base_url` in `AGENT-INSTRUCTIONS/LOCAL/user-test.json`. Start from the `plan-c` worktree with `cd <worktree>` on its own line and `python3 serve.py --port 8911 > <log> 2>&1 & pid=$!`, or `(cd <worktree> && exec python3 serve.py --port 8911) > <log> 2>&1 & pid=$!`. After `kill "$pid"`, confirm the port no longer listens with `ss -ltn` or a failing `curl`, then release `toy-physics-serve`. Never kill by port, process name or `pkill`. If the port still answers after killing the captured PID, do not kill that listener; record its port and visible PID from `ss -ltnp` and report it.
  - Browser evidence on the tested head: at desktop 1280x800 and phone 375x667 open `http://127.0.0.1:8911/`, confirm the counters advance, confirm zero console and page errors, and inspect a screenshot at each width. Then at desktop width select Drag, press the pointer on a body and hold it, press `R` (or Reset) while the pointer is held, press `B`, and confirm the body counter increases by one with zero console errors, which proves the stale drag was cleared and keys act after the world replacement.
  - Agent generation gate: not applicable, no agent file or model assignment changes.
- Slow gate: none. The browser load gate runs once by the phase implementer on the tested head and blocks completion.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`; run the fast gate commands for every `js/` file, `serve.py` and `git diff --check`.
- Hold `toy-physics-serve`, start `python3 serve.py --port 8911` from the `plan-c` worktree with its own captured PID as the conditional gate states, and open `http://127.0.0.1:8911/`.
- At desktop 1280x800 confirm the tick and counters advance, zero console or page errors, and inspect the screenshot. Select Drag, hold a pointer press on a body, press `R` or Reset while the press is held, then press `B`; confirm the body count increases by one and zero console errors. Release the pointer.
- At phone 375x667 confirm the page loads with advancing counters, zero console or page errors, and inspect the screenshot.
- Stop only the server PID started in this session, confirm port 8911 no longer answers with `ss -ltn` or a failing `curl`, and release `toy-physics-serve`. If the port still answers, do not kill the listener; record its port and visible PID from `ss -ltnp` and report it.
- Expected result: all fast-gate commands pass, the page loads and animates at both widths with zero console errors, and the held-drag reset probe adds one body.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied for standard.
- [ ] Findings 1 to 7 are fixed; accepted and out-of-scope survey items are untouched.
- [ ] `onPointerDown` and `onKeyDown` clear a stale drag through `endDrag(false)` and a stale `keyboardGrab` through assignment, before every early return and without recording an event; the duplicate checks at current lines 96 and 140 are gone.
- [ ] `check.mjs` has throw-only error assertions with no error-message inspection, a non-vacuous pinned fixture, and inline assertions for unknown outline kind, overlapping-body ranking, recorded `addCloth` and successful `erase`; no new test function is added and no existing assertion is deleted or weakened.
- [ ] The `js/interaction.js` doc comment and `docs/interaction.md` match the built keyboard cursor, ignored-key and keyboard parity behavior.
- [ ] Fast phase gate passes: `node check.mjs` prints `ok`, `node --check` passes for every `js/` file, `python3 -m py_compile serve.py` passes, and `git diff --check` is clean.
- [ ] Browser load gate passes at desktop 1280x800 and phone 375x667 with advancing counters, zero console and page errors, inspected screenshots, and the held-drag reset probe adding one body; the server was stopped by its own PID, the port was confirmed closed and the `toy-physics-serve` lock was released.
- [ ] Test budget respected (REPO-RULES §3a); the verification receipt reports 0 test functions added and 0 deleted, and any line counts are observations only.
- [ ] The named `docs/interaction.md` page is updated in this change, none of its statements is stale or wrong, and it refers to no plan or phase.
- [ ] Safety commit on branch `plan-c`.
- [ ] Revision-bound verification receipt exists for the tested head, and the browser gate evidence is recorded there.
- [ ] On passing evidence: compress this file into `phases/done/P4-closing-survey-remediation.md` (frozen contract only) and flip the P4 row in `full-plan.md` to `done`. `REVIEW AND ADVANCE` then leaves the `UT` row `ready` and reports it, because the user-test phase has no phase document, advancer or implementer.

**Exit:** survey findings 1 to 7 are fixed: a held pointer drag or keyboard grab on a replaced world clears before the handlers' early returns and records no release, `check.mjs` assertions are throw-only and cover the unknown outline kind, non-vacuous pinned exclusion, overlapping-body ranking and recorded `addCloth` and successful `erase` events with zero new test functions, the `js/interaction.js` comments and `docs/interaction.md` match the built behavior, and the fast gate and the desktop and phone browser load gate pass.
