# Interaction Plan

> **Status:** scoped forward plan on branch `plan-c`.
> **Scope:** interaction mechanics: canvas rendering and colors, pointer drag, tools, camera, resize, trails, toggles, keyboard pause, single step and reset, keyboard equivalents for the pointer tools, and recorded pointer events (`docs/requirements.md` items 29 to 36, 38 to 42 and 61), and `docs/interaction.md`, this plan's part of item 67. Three clauses inside that range belong elsewhere: the visible styling of the selected-tool and toggle state of item 35 and the visible grouping and layout of item 38 belong to the polish plan, and item 30's clause that a held body keeps colliding belongs to the rigid-body plan. Item 37's frame-rate counter belongs to the polish plan. This plan puts its controls in the starting panel groups and marks state with `aria-pressed`, and styles nothing; the polish plan styles the panel.
> **Out of scope:** cloth physics and rigid collision (the cloth and rigid-body plans); scenarios, persistence and replay (the scenarios plan); performance counters, panel styling and accessibility polish (the polish plan).
> **Target:** a static playground a user operates by mouse, touch and keyboard at phone and desktop sizes.
>
> **How to use this plan:** expand exactly one phase into an implementation-grade phase from current code before coding. The cleanup rows are never detailed.

## Phase status

| Phase | Title | Status | Gate level | Depends on | Phase file | Exit state | Move-on gate |
|---|---|---|---|---|---|---|---|
| C1 | Canvas presentation and drag interaction | done | standard | - | `phases/done/C1-canvas-presentation-and-drag-interaction.md` | a pointer drag pulls the grabbed circle toward the pointer through recorded events and the tick counter advances | gates green, browser load with a scripted drag |
| C2 | Tools, camera and touch | done | standard | C1 | `phases/done/C2-tools-camera-and-touch.md` | tools add and erase through recorded events, the camera pans and zooms, and resize keeps the world scale | gates green |
| C3 | Trails, toggles and keyboard control | done | standard | C2 | `phases/done/C3-trails-toggles-and-keyboard-control.md` | trails and toggles operate, the keyboard pauses, single-steps and resets, and every pointer tool has a keyboard equivalent | gates green |
| SV | Closing survey | done | - | - | - | the survey note is accepted, or its remediation is done | the user accepts the survey results and its remediation is done |
| P4 | Closing survey remediation | done | standard | C3 | `phases/done/P4-closing-survey-remediation.md` | survey findings 1-7 are fixed: stale held input cleared on a replaced world, throw-only error assertions and corrected contract checks in `check.mjs`, and interaction comment/page wording | gates green; survey remediation accepted |
| UT | User test | done | - | SV | - | the browser stories pass: drag a body, add a body, erase it, toggle trails, pause and single-step from the keyboard, counters move, with `python3 serve.py` running at the configured `base_url` under the `toy-physics-serve` lock | the merged user test report is accepted |
| P5 | User test remediation | done | standard | UT | `phases/done/P5-user-test-remediation.md` | user test problems P1-P5 are fixed: control bar stays stable while readout changes, Add body adds a body, floor line and settled circles are fully visible at the default desktop view, default scene animates with visible trails, and a new cloth patch drops and sways after resuming | gates green; user test problems verified |
| REL | Release | ready | - | UT | - | the release is complete and the plan is archived | the user runs `/release` and it completes |

## How to implement this plan

Read `docs/requirements.md` and the code a phase touches before detailing it. Never invent a name. Commit whenever useful. Run the fast gate in `AGENT-INSTRUCTIONS/LOCAL/gates.md`.

## Binding design rules

- C1 edits `js/render.js`, `js/app.js`, `js/main.js`, `js/events.js` and the control block in `index.html`, and creates `js/interaction.js`.
- The scenarios plan edits the same app state in `js/app.js` and the panel in `index.html`. The shared files are `js/app.js` and the panel in `index.html`, and the settlement goes through the coordinator before the phase that serializes state is detailed. `js/main.js` is also edited in parallel by the scenarios and polish plans; those edits are ordinary parallel work resolved at merge.
- This plan reads the serialization seam `settings` on the world in `js/world.js`, which the scenarios plan writes.
- A drag is never a constraint. Live pointer input never writes `world.grab` or the world directly from a handler: every pointer action calls `recordEvent`, and its effect lives in the matching `applyEvent` case.

**Seams the starting tree provides.** This plan owns the input side:
- `recordEvent(world, event)` and `applyEvent(world, event)` in `js/events.js`, with `world.recordedEvents`: the starting module handles `pin` and `unpin` and throws on any other type. This plan adds the cases `grab`, `move`, `release`, `addBody`, `addCloth` and `erase`; `grab` and `erase` name their particle or body by `targetId`, and every point is in world coordinates.
- `world.grab`: null or `{ target, point }`. The `grab`, `move` and `release` cases write it; the starting step's `pullGrab` pulls the target toward `point`.
- `wakeBody(body)` and `sleeping` in `js/bodies.js`: grabbing goes through `pullGrab`, which wakes the target; the `erase` case calls `wakeBody` on every body in the world.
- `makeFallingCircle(world, position, radius)` and `makeClothPatch(world, origin, columns, rows, spacing)`: the `addBody` and `addCloth` cases call them.
- `bodyOutline(body)` in `js/bodies.js`: grabbing, drawing and the collision-shape toggle read a body's shape only through it, handling both the `circle` and the `polygon` outline kinds.
- `MATERIALS` in `js/bodies.js`: a body is drawn in its material's color.
- Ids: events name particles and bodies by `id`.
- `hooks.onReset()` and `hooks.onTogglePause(paused)` from `mountApp`: the keyboard calls the same hooks as the buttons.
- The starting panel in `index.html`: tool buttons go in the `tools` group, toggles in the `toggles` group beside Pause, camera controls in the `camera` group, and a selected tool or an on toggle carries `aria-pressed="true"`. The stats readout is the starting `section.readout` region; the stats toggle shows and hides it.

## Starting state

`js/render.js` holds `drawWorld(ctx, world, width, height)`, which draws the floor, constraints and particles and each body from `bodyOutline` in its `MATERIALS` color; constraints and the default material share one color. `js/app.js` holds `mountApp(document, hooks)` returning the counter `update(world)` function, with Pause and Reset buttons calling `hooks.onTogglePause(paused)` and `hooks.onReset()`. `js/main.js` owns the frame loop, sizes the canvas backing store to its CSS box with no device pixel ratio, and replaces `world` on reset. `js/events.js` holds `recordEvent` and `applyEvent` for `pin` and `unpin`.

## Scoped phases

### C1 - Canvas presentation and drag interaction

`js/interaction.js` with `nearestGrabbable(world, point)`, `outlineContains(outline, point)` and `createPointerDrag(canvas, getWorld)`; the `grab`, `move` and `release` event cases writing `world.grab`; a `Drag` tool button in the `tools` panel group; each kind (pinned particle, free particle, constraint) and each material drawn in a distinct color against the background, and the grabbed target marked (items 29, 30 and 39). A grabbed body is pulled toward the pointer by the starting step and woken, never placed on it.

### C2 - Tools, camera and touch

Tools to add a body, add cloth and erase, through the `addBody`, `addCloth` and `erase` event cases, where erasing an item wakes every body in the world through `wakeBody` and clears a grab on the erased item; camera pan and zoom by a stated factor; touch pointers at phone size; a canvas resize that keeps the world scale and every body inside the world, and a backing store that follows the device pixel ratio and draws in CSS pixels (items 31 to 33, 40 and 41).

### C3 - Trails, toggles and keyboard control

Trails from recent positions, toggles for trails, collision shapes and the stats readout, keyboard pause, single step and reset through the existing hooks (items 34 to 36), and a keyboard equivalent for every pointer tool, recorded through the same events as the pointer (item 61). `docs/interaction.md` describes the tools, camera, toggles and keyboard controls as built.

### P4 - Closing survey remediation

Fix the seven findings in `findings/closing-survey-2026-12-21.md`: clear stale held pointer drag or keyboard grab on a replaced world before the early returns in `js/interaction.js` pointer and keyboard handlers; replace error-message wording assertions in `check.mjs` with throw-only assertions; make the pinned-exclusion fixture actually require unpinned preference; add inline assertions for unknown outline kind, nearest-body ranking and `addCloth`/successful `erase` recorded events; fix the `js/interaction.js` keyboard-cursor and pointer-drag doc comments; and correct `docs/interaction.md` keyboard parity and ignored-keys wording. Zero new test functions; no new scope or new behavior beyond ending stale held state on a replaced world.

### P5 - User test remediation

Fix the five problems in `user-stories/report.md`, all real and non-interactive: P1 the control bar reflows when the tick readout width changes; P2 clicking Add body does not add a body; P3 the default view at 1280x720 clips the floor line and settled circles; P4 trails never appear and the default scene's cloth and circles do not move across long watches; P5 a new cloth patch never drops or sways after resuming. The user test is closed and is not retried; no shadow session is started. Changes stay within the current product code and tests, keep the fixed-tick seeded invariants, and add no build step, backend, dependency or external asset.

## Cleanup

The plan ends with the cleanup stage: `SV` surveys the interaction module, the event cases, the render path, the control panel and the keyboard and touch handling, and the tests and docs this plan changed; `REL` releases and archives the plan. The survey includes the final browser load and the user's acceptance of it. These rows are never detailed; the `cleanup` skill holds the instructions. Its UT stories exercise user-visible behaviour the headless checks do not prove: operating every tool and toggle at phone size and seeing each control's effect. Visible control state is not among these stories; it belongs to the polish plan.

## Carry-overs

- App state in `js/app.js` and the panel in `index.html` are shared with the scenarios plan. The settlement goes through the coordinator before the phase that serializes state is detailed. This plan reads `settings` on the world in `js/world.js` as its serialization read side.
