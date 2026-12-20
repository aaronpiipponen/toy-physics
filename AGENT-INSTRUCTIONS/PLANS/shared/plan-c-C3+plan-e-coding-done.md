# Shared design: pair plan-c-C3+plan-e-coding-done

Settlement between plan-e (coding-done at this overlap, no held phase, no branch change, no resolution phase) and plan-c (held phase C3, resolution phase C3r2). This extends `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-B2+plan-c-coding-done.md` and `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-e-coding-done.md`. Each plan reaches this design with its own code on its own branch. Commits never move between plan branches, no branch is merged, rebased or cherry-picked onto another, and the release merge resolves textual conflicts by this design.

## 1. `js/app.js` merged target

- `mountApp(document, hooks, initiallyPaused = false)` keeps plan-e's one local `paused` seeded from `initiallyPaused`, one local display updater writing the `Play`/`Pause` text and `aria-pressed` (applied at mount), and one local `setPaused(nextPaused)` that sets `paused`, refreshes the display and calls `hooks.onTogglePause(paused)` once.
- The Pause click and the keyboard `P` key both toggle through `setPaused(!paused)`.
- `mountApp` returns `{ update, setPaused }` with `update(world, stepMs, frameRate)` writing plan-e's six counters: tick, step (`toFixed(2)`), fps (rounded), bodies, particles and constraints.
- Plan-c C3's branch-local work adds its tool/camera/toggle wiring against its C2 baseline `mountApp(document, hooks)` returning `update(world)`: three toggle buttons in the `toggles` group (state `trailsOn = false`, `collisionShapesOn = false`, `statsOn = true`; each updates its button's `aria-pressed`; Trails calls `hooks.onToggleTrails`, Collision shapes calls `hooks.onToggleCollisionShapes`; Stats sets `document.querySelector(".readout").hidden = !statsOn`), the document `keydown` listener and its local `togglePause` path. It adds no `initiallyPaused`, `setPaused` or clock code on the plan-c branch.
- The `keydown` listener ignores events with `ctrlKey`, `metaKey` or `altKey`, or whose target tag name is `INPUT`, `TEXTAREA` or `SELECT`; it does not ignore a focused `BUTTON`. `P`/`p` toggles pause, `S`/`s` calls `hooks.onSingleStep()`, `R`/`r` calls `hooks.onReset()`; other keys are left alone.
- Merged hooks union: `onReset`, `onTogglePause`, `onSelectTool`, `onCameraControl`, `onToggleTrails`, `onToggleCollisionShapes`, `onSingleStep`, plus later plan-d D2 hooks. `setPaused` remains the one path for the Pause button, keyboard `P` and plan-d load/import.

## 2. `js/main.js` merged target

- Combines plan-e's clock and counters (`advanceClock`, `MAX_CATCHUP_TICKS`, `recordStepMs`, `stepStats`, `frameTimes`/`frameRate`, `update(world, stepStats.stepMs, fps)`, reduced-motion initial `paused`) with plan-c C2/C3's `viewWidth`/`viewHeight`/`pixelRatio`, `sizeCanvas`, `resizeWorld`, camera/pan/zoom, `pointerTools`, `selectedTool`, `createKeyboardTools`, trails (`createTrails`, `recordTrailSample`, `clearTrails`, `showTrails`, `showCollisionShapes`) and the C3 hooks `onSingleStep`, `onToggleTrails`, `onToggleCollisionShapes`.
- Mount is `const { update, setPaused } = mountApp(document, hooks, paused)` with the reduced-motion `paused`; `hooks.onTogglePause` feeds the frame-loop `paused`.
- Trails sample per fixed `stepWorld` tick inside the `advanceClock` callback (and after `onSingleStep`, reset and enabling Trails), never per display frame.
- `drawWorld(ctx, world, viewWidth, viewHeight, camera, { showTrails, showCollisionShapes, trails, cursor: keyboardTools.getCursor() })` after `ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)`.
- Plan-c C3 implements its branch-local `js/main.js` against its C2 baseline (no plan-e clock, counters, reduced-motion start or `setPaused`); the release merge resolves to the combined target above.

## 3. `index.html` merged target

- Plan-e E4's labelled sidebar panel stays: each `section.panel-group` has as first child `<h2 class="group-label" id="group-<data-group>-label">Name</h2>` and `aria-labelledby="group-<data-group>-label"` replacing `aria-label`; `section.readout` keeps `aria-label="Readout"` and plan-e's six counters (tick, step, fps, bodies, particles, constraints).
- Plan-c C1/C2/C3's buttons sit inside those existing groups after the `h2`: tools = Drag, Add body, Add cloth, Erase; toggles = Pause, Trails, Collision shapes, Stats; scenarios = plan-d's preset/Reset/D2 controls (plan-c branch only Reset); camera = the six pan/zoom buttons.
- C3's three toggle buttons copy `pause-button` markup with `aria-pressed` and inherit plan-e E4/E5 selector styling; every control has text or an `aria-label`.
- Plan-e's branch is fixed; plan-c C3 on its branch adds its controls to the existing groups on the C2 baseline.

## 4. `style.css` merge

- Plan-e E4/E5 own all presentation (`body` row, `.hud` sidebar, labelled sections, 40 px controls, pressed/hover/active/focus rules, phone query, palette).
- Plan-c C3 adds only `[hidden] { display: none; }`. At the release merge that rule must come after the `.readout`/`.panel-group` rules so it overrides plan-e's `display: flex` readout and hides the Stats readout when `hidden` is set; plan-e E5's presentation rules are kept.
- Plan-e's branch does not add `[hidden]` and E5 does not touch it; plan-c's branch-local `[hidden]` rule targets its C2 `display: contents` baseline. The release merge adds C3's rule after the merged readout/panel-group rules.

## 5. `check.mjs` merge

- One script. The release merge keeps one copy of the shared opening assertions, then plan-e's added blocks (clock batching independence, catch-up cap, rolling step mean and the accessible-name check over the merged `index.html`), plan-c's added blocks (C1/C2 interaction, camera and resize checks, C3 trail assertions and the extended drawing-color check including `GRABBED_MARK_COLOR`, `TRAIL_COLOR`, `COLLISION_SHAPE_COLOR`) and the plan-a, plan-b and plan-d blocks additively.
- Merged imports are the de-duplicated union of live imports: `readFileSync` from `node:fs`; the one bodies import `{ bodyOutline, makeFallingCircle, makePolygonBody, MATERIALS }`; the world import with `{ createWorld, stepWorld, resizeWorld, SEED, FIXED_DT }`; `{ MAX_CATCHUP_TICKS, advanceClock, recordStepMs }` from `./js/clock.js`; `makeRope` from `./js/rope.js`; `makeClothPatch` from `./js/cloth.js`; one import from each of `./js/rng.js`, `./js/vec2.js`, `./js/events.js`, `./js/interaction.js`, `./js/camera.js`, `./js/render.js`, `./js/trails.js` and any other live plan imports (such as plan-b's spatial hash, narrowphase and plan-d's scenarios exports) as their designs state; no side-effect `import "./js/cloth.js";`.
- Plan-e's added top-level locals (`single`, `batched`, `singleClock`, `batchedClock`, `runSingle`, `runBatched`, `singleSnap`, `batchedSnap`, `cappedClock`, `cappedTicks`, `cappedCount`, `stats`, `page`) and plan-c's added locals are distinct. The shared opening names (`snapshot`, `first`, `second`, `ids`, `rng`, `a`, `b`, `outline`, `grabbed`, `body`, `point`, `constraintCount`, `pinned`, `loose`, `unknownThrew`) come once from the shared opening copy, not duplicated.
- Plan-c's branch-local `check.mjs` keeps its own side-effect cloth import and no clock or accessibility code; plan-e's branch is fixed. The accessible-name check must pass on the merged `index.html` including all plan-c and plan-d controls.

## 6. Branch assignments and resolution phase

- Plan-e: its branch `js/app.js`, `js/main.js`, `index.html`, `style.css` and `check.mjs` are fixed as landed; its remaining E5 (presentation CSS) and E3 (README) do not touch this overlap. Plan-e needs no branch change and writes no resolution phase.
- Plan-c C3: implements its branch-local interaction work against the C2 baseline per its phase document; its `check.mjs` additions stay local; it does not import or copy plan-e clock, `initiallyPaused`/`setPaused`, labelled-panel markup or presentation CSS on the plan-c branch.
- Release merge-resolution pass: resolves `js/app.js`, `js/main.js`, `index.html`, `style.css` and `check.mjs` to the target shapes above (one `setPaused` path, combined main loop with fixed-tick trail sampling, labelled panel markup with plan-c controls, `[hidden]` after readout/panel-group rules, combined check script).
- Only plan-c has a resolution phase: `AGENT-INSTRUCTIONS/PLANS/plan-c/phases/C3r2-shared-app-conformance.md`, a no-code conformance phase confirming plan-c's branch baseline and C3 branch-local assignment against the shared designs and recording release merge ownership. `C3r` is taken by the plan-b pair. Plan-c adds an active C3r2 row directly after C3r and resets C3 to `planned` with its Phase file cleared so it runs C3r2 then re-details C3 fresh citing all three shared designs.
