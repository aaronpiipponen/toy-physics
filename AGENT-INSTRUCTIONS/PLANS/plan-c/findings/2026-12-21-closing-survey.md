# Closing survey — plan-c (interaction), 2026-12-21

## Method and state

- Stage: cleanup, closing survey row `SV`. Branch `plan-c`, final tested head `0309d17` (base before remediation `847b0f2`). Worktree clean.
- Four independent read-only `ops-scout` areas ran in parallel: A input/events/camera (`sv-2026-12-21-area-a-input-events.md`), B render/trails/keyboard/docs (`sv-2026-12-21-area-b-render-docs.md`), C controller/main/panel/CSS (`sv-2026-12-21-area-c-controller-panel.md`), D checks/gates/plan records/scope (`sv-2026-12-21-area-d-tests-plan.md`).
- One independent read-only `ops-scout` cross-checked all findings and claims claim by claim (`sv-2026-12-21-cross-check.md`); this orchestrator wrote this note from the saved returns and remediation evidence.
- Survey scope per full-plan: interaction module, event cases, render path, control panel, keyboard and touch handling, tests and docs this plan changed.

## Verified healthy

All high-risk seams confirmed by cross-check at `847b0f2` and unchanged by remediation except `js/trails.js`/`js/main.js` prune call:
- Pointer and keyboard input only record events through `recordEvent`; no handler writes `world.grab` or the world directly; drag never enters `world.constraints`; events apply in `js/events.js` with the settled shapes and throws.
- One DOM sync per control family: `setPaused` sole Pause writer, `setSelectedTool` sole tool writer, `setToggle` sole toggle writer/readout hider; app.js holds no app state; keyboard calls the same controller/hooks paths.
- Renderer: five-argument `drawWorld(ctx, world, width, height, camera)` with exact C2r4 doc comment, camera transform, no clearing (caller clears), branch floor at `height - 1`; `drawTrails` and `drawCollisionShapes` are additive camera-transformed exports; bodies traced only through `bodyOutline`/`traceOutline`; scene, overlay and background colors pairwise distinct on this branch.
- Camera, pointer tools, erase wake/constraint cleanup, DPR viewport, `resizeWorld` resize path, trails store, keyboard mapping, toggle markup and hidden readout rule, relative asset paths, one seeded RNG, fixed ticks, DOM-free core modules, one-sentence module headers.
- `check.mjs` one top-level script, zero test functions added/deleted, isolated worlds, green; fast gate green (`node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`); `serve.py` unchanged.
- Scope: only plan-c files; no plan-a/b/d/e code pulled in; protected shared files edited only under settled coordinator contracts; no pushes; nothing committed to `main`.

## Findings and resolution

Remediation phase C4 ("Closing survey remediation") fixed all plan-c findings, verified at head `0309d17` (`phases/done/C4-closing-survey-remediation.md`):
1. **Erased item's trail lingered while paused** (found by cross-check; real low defect). `recordTrails` ran only on stepping while erase changes only `world`, so with Trails on and paused the erased item's trail stayed drawn. Fixed with one exported `pruneTrails(trails, world)` in `js/trails.js`, used by `recordTrails` and called once per frame in `js/main.js` before overlay drawing; it reads the world, appends no positions and does not step. Covered by one new top-level `check.mjs` assertion block without stepping (0 new test functions).
2. **`docs/interaction.md` precision** (B1–B4): reach stated as 24 world units (24 pixels at default zoom) for Drag and Erase; Drag no longer says "pressed particle" (nearest unpinned particle within reach or body under pointer); keyboard G and E rows state reach, pinned rule, body fallback and no-op; camera range reads "from zoom 0.5 to 4"; touch sentence names every control including Pause and Reset. Page follows the documentation style guide.
3. **`js/interaction.js` JSDoc** `nearestGrabbable`/`nearestErasable` wording changed from "24 pixels" to "24 world units" (comment-only; runtime unchanged).
4. **Plan-record cleanups (orchestrator):** deleted stale duplicate `phases/C1-canvas-presentation-and-drag-interaction.md`; added missing `**Status:** done.` lines to done C1, C2r and C2r2 phase files; made `full-plan.md` bodyOutline statement branch-aware (branch returns circle outlines; polygon arrives with rigid-body plan at release merge).

## Final browser load

C4's browser-load conditional gate ran once at final head `0309d17` on port 8912 under the `toy-physics-serve` lock: desktop 1280x800 and phone 360x640 with zero console errors, counters advancing, paused Erase removing the erased trail immediately with tick unchanged (desktop tick 257 bodies 3 to 2 trail pixels 326 to 182; phone tick 304 bodies 4 to 3 trail pixels 59 to 1), Reset rebuilding the world, phone touch controls working, server PID stopped and port confirmed closed, lock released. Screenshots `/tmp/opencode/plan-c-c4-desktop-paused-trails.png`, `plan-c-c4-desktop-before-erase.png`, `plan-c-c4-desktop-after-erase.png`, `plan-c-c4-phone-before-erase.png`, `plan-c-c4-phone-after-erase.png`. The plan-c branch page loads with zero console errors at desktop and phone widths.

## Out-of-scope / user-review list (not plan-c defects on this branch)

- Cross-branch release-merge items (assigned to release merge-resolution pass by shared designs): adapt `js/world.js` union (`createBaseWorld` settings incl plan-a `stretchLimit`, plan-c `outlineBounds`/`resizeWorld`, plan-d serialization, plan-b contacts/solver); merged `drawWorld` floor band `#3a3c5a` at `world.height` inside camera transform with `FLOOR_BAND_HEIGHT = 24` reduced world height on build/reset/resize and plan-c `KIND_COLORS`/grab mark; plan-e panel/styles/clock/step-fps/six counters and reduced-motion initial pause; plan-d scenario/replay hooks and `viewport = sizeCanvas()` discipline (including plan-d D3r4 wording that still passes full viewport.height); merged `check.mjs` union incl `#3a3c5a` distinctness and top-level name-collision cleanup.
- Polish/plan-e layout: hidden `.readout[hidden]` removes counters from the flex-wrap `.hud` and shifts the Stats button on toggle (desktop dx 632.44/dy -41, phone dy -67); visible `aria-pressed` styling, panel grouping/layout, item 71 polish, and other `docs/` pages (cloth, scenarios, README) belong to other plans/release.
- Existing/starting-tree or cross-plan observations: `recordEvent` appends before `applyEvent` so rejected events stay logged; `stepFallingBodies` ignores `sleeping` (rigid-body plan); `createOpeningState` uses literal positions though comment says seeded; `js/events.js:6-7` and `js/world.js:24-25` inherited comments mention replay/saved-scenario behavior absent on this branch; `LOCAL/project.md` does not list new modules/docs and `ui-reference.md` describes the starting page (read-only in toy run); `sizeCanvas` `Math.max(1,...)` harmless degeneracy guard vs literal wording; `onReset` leaves accumulator/lastTime on branch (merged rebuild zeros accumulator); low coverage nits (setTool unknown throw, outlineContains unknown kind, exact 24 boundary, keyboard non-string key) not contract-required; seed RNG assertion weak.

## Acceptance

SV is `planned` pending the user's acceptance of this survey and its remediation; UT remains `ready` for the user-story step after acceptance.
