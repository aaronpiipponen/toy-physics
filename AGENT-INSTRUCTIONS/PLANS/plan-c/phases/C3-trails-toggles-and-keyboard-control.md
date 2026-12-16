## Phase C3 - Trails, toggles and keyboard control

**Status:** active.
**Depends on:** C2 (`phases/done/C2-tools-camera-and-touch.md`).
**Scope:** trails sampled per tick on the world and drawn when the Trails toggle is on; a Collision shapes toggle that strokes every body outline in `js/render.js`; a Stats toggle that shows and hides the readout section; toggle buttons in the `toggles` group beside Pause, carrying `aria-pressed` and styled no further (visible pressed styling belongs to the polish plan); keyboard pause, single step and reset through the existing `js/app.js` hooks; and a keyboard cursor with keys that operate every pointer tool through the same recorded events as the pointer. Create `docs/interaction.md` describing the tools, camera, toggles and keyboard controls as built, and name it from `README.md`. No frame-rate counter (polish plan), no panel styling, no serialization of trails, toggles or the keyboard cursor.
**Gate level:** standard - user-visible interaction (toggles, keyboard) plus a new per-tick trail record on the world, no durable saved state, config or security seam; targeted headless checks plus the fast gate and a scripted browser pass bound the risk.
**Simplicity statement:** trails are one transient `Map` on the world beside `grab` and `recordedEvents`, sampled at the end of `stepWorld` and purged when an item is erased. The keyboard cursor is one point plus a held-world check in `js/interaction.js`, recording the existing event types. This phase does not handle visible pressed state or a frame-rate counter (polish plan), saving any new state (scenarios plan reads `settings`; trails and the cursor are transient like `grab`), or keyboard equivalents beyond the stated keys.

**Current state (verified):**
- `js/world.js` - `createWorld(seed, width, height)` sets the transient `grab: null` and `recordedEvents: []` ("never part of a saved scenario", lines 23-26); `stepWorld(world)` runs substeps then `world.tick += 1` (:141-152). No trail history exists.
- `js/events.js` - `recordEvent(world, event)` stamps `tick`, appends, applies; `applyEvent` handles `pin`, `unpin`, `grab`, `move`, `release`, `addBody`, `addCloth`, `erase` and throws otherwise. `move` and `release` throw when `world.grab` is null. The `erase` case (:57-70) removes by identity and wakes every remaining body; it touches no trail entry because none exists.
- `js/render.js` - `drawWorld(ctx, world, width, height, camera, pixelRatio)` draws floor, constraints, particles, filled bodies via `bodyOutline`, then the grab ring. `traceOutline(ctx, outline, grow)` traces a body outline. `KIND_COLORS` and `GRAB_MARK_COLOR` are the only exported colors.
- `js/interaction.js` - `nearestGrabbable(world, point)` (unpinned particles then bodies) and `nearestErasable(world, point)` take an explicit world point; `createPointerTools` records `grab`/`move`/`release` for the pointer. No keyboard listener or cursor exists anywhere in `js/`.
- `js/app.js` - `mountApp(document, hooks)` owns `paused` (:17) and `selectedTool`; the Pause button click handler (:35-40) flips `paused`, swaps its text and `aria-pressed`, and calls `hooks.onTogglePause(paused)`. `hooks.onReset()` is the Reset button path (:41-43). No single-step hook exists.
- `js/main.js` - the frame loop steps only while unpaused through an accumulator (:81-90) and calls `drawWorld` and `update` every frame; `onReset` replaces the world object (:53-59), which is the identity the pointer controller already guards against.
- `index.html` - the readout is `section.readout` (:11-16); the `toggles` group holds only the Pause button (:23-25).
- `check.mjs` - one sequential script; the fake context at :227-237 records transforms and clears, and the pairwise color check at :254 covers `KIND_COLORS`, material colors and the page background.

**Read first (do not invent):**
- `docs/requirements.md` items 34, 35, 36, 61 and 67.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/phases/done/C2-tools-camera-and-touch.md` - the frozen pointer, camera and event contracts, including the held-world reset rule the keyboard grab repeats.
- `js/world.js`, `js/events.js`, `js/render.js`, `js/interaction.js`, `js/app.js`, `js/main.js`, `index.html`, `check.mjs` - the signatures above.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md`, `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` and `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md`.

**Build plan:**
1. `js/world.js` - trail history.
   - Export `TRAIL_LENGTH` = 20.
   - `createWorld` adds `trails: new Map()`, keyed by particle or body `id` with an array of recent `{ x, y }` positions. Extend the `createWorld` doc comment: `trails` is transient input-style state like `grab`, sampled each tick, never part of a saved scenario, and an erase removes the erased item entry.
   - Add a module-private `recordTrails(world)` called at the end of `stepWorld` after `world.tick += 1`: for every particle and every body, append a copy of its current `position` to `world.trails` under its `id` (creating the array when absent) and drop the oldest entries beyond `TRAIL_LENGTH`. Sampling runs whether or not trails are shown, so toggling trails on shows the recent path at once. A reset world starts with an empty map.
2. `js/events.js` - in the `erase` case, after the removal, `world.trails.delete(target.id)`. Nothing else changes; trails never enter a recorded event.
3. `js/render.js` - trails, collision shapes and the keyboard cursor.
   - Export `TRAIL_COLOR` = `"#b388ff"` and `SHAPE_COLOR` = `"#06d6a0"`, each with a one-line doc comment in the file style. Both differ from every `KIND_COLORS` value, the default material color, `GRAB_MARK_COLOR`, the floor color and the page background.
   - Change the signature to `drawWorld(ctx, world, width, height, camera, pixelRatio, showTrails, showShapes, cursor)`.
   - When `showTrails` is true, draw trails after the constraints and before the particles: for each entry of `world.trails` with at least two points, one path through its stored points in order, stroked at `lineWidth` 1 in `TRAIL_COLOR`.
   - When `showShapes` is true, after the filled bodies loop, stroke each body with `traceOutline(ctx, bodyOutline(body), 0)` at `lineWidth` 2 in `SHAPE_COLOR`.
   - When `cursor` is not `null`, after the grab ring, stroke a ring of radius 8 world units at `cursor` in `GRAB_MARK_COLOR` at `lineWidth` 2.
   - All other drawing is unchanged.
4. `js/interaction.js` - the keyboard cursor and tool keys.
   - Export `CURSOR_STEP` = 24 (world units per arrow press).
   - Export `createKeyboardTools(getWorld)` returning `{ handleKeyDown(event), handleKeyUp(event), getCursor() }`. It owns a cursor point (world coordinates, `null` until the first handled key) and a held world for a keyboard grab. `getCursor()` returns a copy of the cursor or `null`.
   - Both handlers return `true` when the key is recognised and handled, `false` otherwise, so the caller calls `preventDefault` only for handled keys. An event with `ctrlKey`, `metaKey` or `altKey` set returns `false` and changes nothing.
   - The cursor starts at the centre of the current world (`width / 2`, `height / 2`) on first use and is clamped into `[0, world.width]` by `[0, world.height]` on every move.
   - `handleKeyDown`: `ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown` move the cursor by `CURSOR_STEP` (key repeat allowed). When a keyboard grab is held on the current world object, an arrow also records `{ type: "move", point }` with a copy of the cursor; when `getWorld()` returns a different object than the held world, the held state is dropped and nothing is recorded. `KeyG` (repeat ignored) records `{ type: "grab", targetId, point }` for `nearestGrabbable(world, cursor)` when one matches, and holds that world. `KeyB` records `{ type: "addBody", point }` and `KeyC` records `{ type: "addCloth", point }` at a copy of the cursor; `KeyE` records `{ type: "erase", targetId }` for `nearestErasable(world, cursor)` when one matches. Repeat `KeyG`, `KeyB`, `KeyC` and `KeyE` events return `true` and record nothing. Any other code returns `false`.
   - `handleKeyUp`: `KeyG` records `{ type: "release" }` on the held world when `getWorld()` still returns it, clears the held state either way, and returns `true`. Any other code returns `false`.
   - Handlers only call `recordEvent`; the keyboard changes no pointer tool selection and writes no world field directly. Every event point is a fresh copy of the cursor.
5. `index.html` - in the `toggles` group beside Pause add `<button id="trails-button" type="button" aria-pressed="false">Trails</button>`, `<button id="shapes-button" type="button" aria-pressed="false">Collision shapes</button>` and `<button id="stats-button" type="button" aria-pressed="true">Stats</button>`.
6. `js/app.js` - toggles and keyboard pause, step and reset.
   - Keep the toggle state here beside `paused`: trails off, collision shapes off, stats on. Wire each new button so a click flips its state, sets its own `aria-pressed`, and then: trails calls `hooks.onToggleTrails(on)`, collision shapes calls `hooks.onToggleShapes(on)`, and stats sets the readout section (`document.querySelector("section.readout")`) `style.display` to `""` when on and `"none"` when off, with no hook.
   - Refactor the Pause button handler into one `togglePause()` function inside `mountApp` (flip `paused`, swap text and `aria-pressed`, call `hooks.onTogglePause(paused)`); the button click calls it.
   - Register one `keydown` listener on `document`: ignore events with `ctrlKey`, `metaKey` or `altKey`, and ignore `event.repeat`. `KeyP` calls `togglePause()`, `KeyS` calls `hooks.onSingleStep()`, `KeyR` calls `hooks.onReset()`.
   - Update the file header sentence to name the toggles and the keyboard controls.
7. `js/main.js` - view state, hooks and keyboard wiring.
   - Add module state `showTrails = false` and `showShapes = false`; hooks `onToggleTrails(on)`, `onToggleShapes(on)` set them, and `onSingleStep()` calls `stepWorld(world)` once when `paused` is true and does nothing while running.
   - Create `const keyboard = createKeyboardTools(() => world);` and register `keydown` and `keyup` listeners on `window` that call `preventDefault()` only when the matching handler returns `true`.
   - The frame loop calls `drawWorld(ctx, world, viewWidth, viewHeight, camera, pixelRatio, showTrails, showShapes, keyboard.getCursor())`.
8. `check.mjs` - extend the one script, no new test functions:
   - Trails: on a fresh world, step three ticks and assert the first body's trail holds three points ending at its current position; step past `TRAIL_LENGTH` ticks and assert the length stays at `TRAIL_LENGTH`; record an `erase` on that body and assert its trail entry is gone.
   - Keyboard: import `createKeyboardTools` and `CURSOR_STEP`. Drive a fresh 960 by 540 world through fake events `{ code, repeat, ctrlKey, metaKey, altKey }`: an `ArrowRight` down from no cursor returns `true` and `getCursor()` sits `CURSOR_STEP` right of the centre; a `KeyB` down grows the body count by one at the cursor and a repeated `KeyB` adds none; a `KeyG` down then grabs the body at the cursor, a further `ArrowRight` sets `world.grab.point` to the moved cursor, a repeated `KeyG` records no second grab, and `KeyG` up releases (`world.grab` null); after swapping the world the getter returns, an arrow held grab records no `move` on the new world; a `KeyB` with `ctrlKey` and a `KeyZ` both return `false` and record nothing.
   - Render: extend the fake context `stroke()` to record the active `strokeStyle`. Draw a stepped world with trails and shapes on and a cursor set, and assert the recorded strokes include `TRAIL_COLOR` and `SHAPE_COLOR`; draw again with both off and no cursor and assert neither color appears. Add `TRAIL_COLOR` and `SHAPE_COLOR` to the pairwise color check at the end of the script.
9. `docs/interaction.md` - create the page (user page: interface labels exactly as shown, no code identifiers beyond key names in code formatting):
   - H1 "Interaction controls". First paragraph: one sentence of at most 30 words stating that the page describes the canvas tools, camera buttons, toggles and keyboard controls.
   - A section for the pointer tools (Drag, Add body, Add cloth, Erase) naming the `Tools` group buttons and what one canvas press does under each.
   - A section for the camera buttons (Pan left, Pan right, Pan up, Pan down, Zoom in, Zoom out, Reset view) in the `Camera` group.
   - A section for the toggles (Trails, Collision shapes, Stats, Pause) stating what each shows or hides, that Stats hides the counters readout, and that trails show recent positions.
   - A section for the keyboard listing each key and action: arrow keys move the keyboard cursor, `G` held grabs and releases on keyup with arrows pulling the target, `B` adds a body at the cursor, `C` adds cloth at the cursor, `E` erases at the cursor, `P` pauses and resumes, `S` advances one tick while paused, `R` resets the world.
10. `README.md` - after the requirements sentence, add one sentence naming `docs/interaction.md` as the description of the interaction controls.

**Callers / wiring to update:**
- `js/main.js` - imports `createKeyboardTools` from `./interaction.js`; supplies `onToggleTrails`, `onToggleShapes` and `onSingleStep` to `mountApp`; passes the three new arguments to `drawWorld`.
- `js/app.js` - the new hooks are called only from the toggle buttons and the keyboard listener; `onTogglePause` and `onReset` keep their existing call sites through `togglePause()` and the Reset button.
- `js/render.js` - callers of `drawWorld` after this phase are the `js/main.js` frame loop and the fake-context calls in `check.mjs`, both updated above.
- `js/events.js` - the `erase` case is the only trail purge; `js/world.js` `stepWorld` sampling is the only trail writer.

**Config / schema / migrations:**
- None. No config keys, schema or migrations. Retained records: `world.trails` is transient per-tick sampling owned by `js/world.js` and consumed only by `drawWorld` when the Trails toggle is on; it is never serialized, recorded as an event, or part of a saved scenario, like `world.grab` and `world.recordedEvents`. The keyboard cursor is view state in `js/interaction.js` via `js/main.js` and is never stored on the world.

**Touched files:**
<!-- touched-files:start -->
- `js/world.js` - changed: `TRAIL_LENGTH`, the `trails` map on the world, per-tick sampling in `stepWorld`.
- `js/events.js` - changed: `erase` deletes the erased item trail entry.
- `js/render.js` - changed: `TRAIL_COLOR` and `SHAPE_COLOR`, `drawWorld` gains showTrails, showShapes and cursor arguments with trail, shape and cursor drawing.
- `js/interaction.js` - changed: `CURSOR_STEP` and `createKeyboardTools` with cursor, grab sequencing and held-world drop.
- `js/app.js` - changed: Trails, Collision shapes and Stats toggles, shared `togglePause()`, keyboard P, S and R listener.
- `js/main.js` - changed: toggle state and hooks, single-step hook, keyboard listeners, `drawWorld` arguments.
- `index.html` - changed: Trails, Collision shapes and Stats buttons in `toggles`.
- `check.mjs` - changed: trail sampling and cap, keyboard cursor and event cases, trail and shape render cases, color check extension.
- `docs/interaction.md` - created: tools, camera, toggles and keyboard controls as built.
- `README.md` - changed: one sentence naming `docs/interaction.md`.
- Adds: nothing.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Keyboard input enters the world only through `recordEvent` with the existing event types; no new event types, and no handler writes a world field, a body, a particle or the camera.
- Trails are sampled in `stepWorld` only, purged by the `erase` case and by world replacement, and never written to `recordedEvents`, `settings` or any saved shape.
- A keyboard grab held across a reset records nothing on the new world, matching the pointer controller rule from C2.
- The keyboard does not select or change the pointer tool; `G`, `B`, `C` and `E` act at the cursor regardless of the selected pointer tool.
- Single step advances exactly one tick and only while paused; it does not touch the frame accumulator.
- No visible styling of toggles or pressed state, and no frame-rate counter (polish plan). No build step, backend, dependency, external asset or absolute path.
- Permanent comments and `docs/interaction.md` never name a plan or a phase.

**Tests:**
- Adapt `check.mjs`: the trail sampling, cap and erase purge, the keyboard cursor and grab sequencing including the replaced-world drop, and the trail, shape and cursor render cases from step 8. Zero new test functions; this phase extends the one script.
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load, because the page, `js/` modules and stylesheet seam changed. Script the toggles and keyboard at desktop width and confirm the counters and tick move as specified, with zero console errors. Take the `toy-physics-serve` lock before starting `serve.py` and stop only the server this session started, by its PID.
- Slow gate: none.

**Acceptance test:**
- Executor: agent. Run `node check.mjs` and confirm it prints `ok`. Serve the root with `python3 serve.py` under the `toy-physics-serve` lock and open the page at desktop width.
- Click Trails and confirm recent-position paths appear behind the moving bodies, click Collision shapes and confirm each body outline gains a stroked ring, click Stats and confirm the counters readout hides and reappears on a second click.
- Press `B` and confirm the bodies counter rises by one, hold `G` with the cursor over a body and press an arrow key to confirm the body is pulled, release `G`, press `P` to pause (the Pause button shows Play) and `S` to confirm the tick counter advances by one while paused, press `R` and confirm the tick counter returns to 0, all with zero console errors.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] Trails sample every tick up to `TRAIL_LENGTH`, purge on erase and reset, and draw only while the Trails toggle is on.
- [ ] Collision shapes stroke every body outline only while its toggle is on, and Stats shows and hides the readout section.
- [ ] Keyboard pause, single step while paused, and reset act through the same hooks and button states as the panel buttons.
- [ ] Every pointer tool has a keyboard equivalent recording the same event types at the clamped cursor, with a held grab dropped silently across a reset.
- [ ] `docs/interaction.md` describes the controls as built and `README.md` names it; no page is stale and none refers to a plan.
- [ ] Named checks pass; test budget respected (0 new test functions).
- [ ] Safety commit on branch `plan-c` and a verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/<id>-<title>.md` and flip the `full-plan.md` status row to `done`.

**Exit:** a user toggles trails, collision shapes and the stats readout from the panel, pauses, single-steps and resets from the keyboard, and operates every pointer tool from the keyboard at a visible cursor, with every keyboard action entering the world as a recorded event.
