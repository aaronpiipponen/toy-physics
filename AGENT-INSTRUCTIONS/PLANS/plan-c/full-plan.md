# Interaction Plan

> **Status:** scoped forward plan on branch `plan-c`.
> **Scope:** interaction mechanics: canvas rendering, pointer drag, tools, camera, trails, toggles and keyboard control (`docs/requirements.md` items 29 to 42). The panel is a bare functional panel with no grouped sections, no visible selected-tool or toggle state and no item 71 polish. It exists solely to operate and test these mechanics. Presentation requirements (panel grouping and layout, visible control state, and item 71 polish) belong to plan-e, and plan-e replaces the interim panel.
> **Out of scope:** cloth physics and rigid collision (the cloth and rigid-body plans); scenarios, persistence and replay (the scenarios plan); performance and accessibility polish (the polish plan).
> **Target:** a static playground a user operates by mouse, touch and keyboard at phone and desktop sizes.
>
> **How to use this plan:** expand exactly one phase into an implementation-grade phase from current code before coding. The cleanup rows are never detailed.

## Phase status

| Phase | Title | Status | Gate level | Depends on | Phase file | Exit state | Move-on gate |
|---|---|---|---|---|---|---|---|
| C1 | Canvas presentation and drag interaction | active | standard | - | `phases/C1-canvas-presentation-and-drag-interaction.md` | a pointer drag moves the grabbed circle and the tick counter advances | gates green, browser load with a scripted drag |
| C2 | Tools, camera and touch | planned | standard | C1 | - | tools add and erase, and the camera pans and zooms | gates green |
| C3 | Trails, toggles and keyboard control | planned | standard | C2 | - | trails, toggles and keyboard controls operate every tool | gates green |
| SV | Closing survey | ready | - | - | - | the survey note is accepted, or its remediation is done | the user accepts the survey results and its remediation is done |
| UT | User test | ready | - | SV | - | the browser stories pass: add a body, toggle trails, run a preset, counter moves, reset reproduces the opening state, with `python3 serve.py` running at the configured `base_url` under the `toy-physics-serve` lock | the merged user test report is accepted |
| REL | Release | ready | - | UT | - | the release is complete and the plan is archived | the user runs `/release` and it completes |

## How to implement this plan

Read `docs/requirements.md` and the code a phase touches before detailing it. Never invent a name. Commit whenever useful. Run the fast gate in `AGENT-INSTRUCTIONS/LOCAL/gates.md`.

## Binding design rules

- C1 edits `js/render.js`, `js/app.js` and the control block in `index.html`.
- The scenarios plan edits the same app state in `js/app.js` and the panel in `index.html`. The shared files are `js/app.js` and the panel in `index.html`, and the settlement goes through the coordinator before the phase that serializes state is detailed.
- This plan reads the serialization seam `settings` on the world in `js/world.js`, which the scenarios plan writes.

## Starting state

`js/render.js` holds `drawWorld(ctx, world, width, height)`. `js/app.js` holds `mountApp(document, hooks)` returning the counter `update(world)` function, with Pause and Reset buttons from `hooks.onTogglePause(paused)` and `hooks.onReset()`.

## Scoped phases

### C1 - Canvas presentation and drag interaction

`js/interaction.js` with `nearestGrabbable(world, point)` and `createPointerDrag(canvas, world, hooks)`; a `Drag` tool button in `index.html` beside Pause and Reset. A grabbed body stays a live body: it is pulled toward the pointer inside the step, never placed on it, so it keeps colliding with other bodies while held, and a sleeping body is woken on grab through the rigid-body plan's `wakeBody` once that exists. The grab never breaks while held.

### C2 - Tools, camera and touch

Tools to add a body, add cloth and erase, where erasing an item wakes every sleeping body in contact with it; camera pan and zoom; touch pointers at phone size; a canvas resize that keeps the world scale and every body inside the world, and a backing store that follows the device pixel ratio and draws in CSS pixels (items 40 and 41). Every pointer action (grab, move, release, add body, add cloth, erase) is emitted as a recorded event with the tick it happened at (item 42); the scenarios plan replays them.

### C3 - Trails, toggles and keyboard control

Trails from recent positions, toggles for trails, collision shapes and stats, and keyboard pause, single-step and reset.

## Cleanup

The plan ends with the cleanup stage: `SV` surveys the interaction module, the render path, the control panel and the keyboard and touch handling, and the tests and docs this plan changed; `REL` releases and archives the plan. The survey includes the final browser load and the user's acceptance of it. These rows are never detailed; the `cleanup` skill holds the instructions. Its UT stories exercise user-visible behaviour the headless checks do not prove: operating every tool and toggle at phone size and seeing each control's effect. The visible control state belongs to plan-e's user test.

## Carry-overs

- App state in `js/app.js` and the panel in `index.html` are shared with the scenarios plan. The settlement goes through the coordinator before the phase that serializes state is detailed. This plan reads `settings` on the world in `js/world.js` as its serialization read side.
