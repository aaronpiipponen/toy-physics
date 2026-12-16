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
| C1r | Drag tool button | done | standard | - | `phases/done/C1r-drag-tool-button.md` | the tools group holds the selected Drag button and tool changes report through `hooks.onSelectTool?.(tool)` | gates green, browser load |
| C1r2 | Circle id and grab order | done | minimal | C1 | `phases/done/C1r2-circle-id-and-grab-order.md` | ids assign from `world.nextId` in the maker and `pullGrab` runs first in the substep, proven headless with no production change | gates green |
| C1 | Canvas presentation and drag interaction | done | standard | C1r2 | `phases/done/C1-canvas-presentation-and-drag-interaction.md` | a pointer drag pulls the grabbed circle toward the pointer through recorded events and the tick counter advances | gates green, browser load with a scripted drag |
| C2r | Cloth kind and grab order | done | standard | C1 | `phases/done/C2r-cloth-kind-and-grab-order.md` | cloth particles carry `kind: "cloth"` beside the landed `id`, and the grab-order check stays at exactly 143.75 within 0.001 with `world.settings.windX = 0` set in its block | gates green, browser load |
| C2r2 | Tools group label | done | standard | C1 | `phases/done/C2r2-tools-group-label.md` | the tools group is led by the visible `h2.panel-group-label` "Tools" (class only), and the merged group order with the "Camera" label is recorded for C2 | gates green, browser load |
| C2r3 | Apply before record | done | standard | C1, C2r, C2r2 | `phases/done/C2r3-apply-before-record.md` | a rejected event leaves nothing in `world.recordedEvents`, and the held C2 detail records the merged eight-case contract | gates green, browser load |
| C2r4 | Outline extents resize | done | minimal | C2r3 | `phases/done/C2r4-outline-extents-resize.md` | held C2 detail specifies `resizeWorld` against `bodyOutline` extents, drops the no-wake premise and radius clamp, and records erase wake-all-remaining as merge-supplied | gates green (documentation gate: changed files re-read plus `git diff --check`) |
| C2 | Tools, camera and touch | done | standard | C1, C2r, C2r2, C2r3, C2r4 | `phases/done/C2-tools-camera-and-touch.md` | tools add and erase through recorded events, the camera pans and zooms, and resize keeps the world scale | gates green |
| C2r5 | World size and replay invalidation | done | minimal | C2 | `phases/done/C2r5-world-size-and-replay-invalidation.md` | the binding rules record CSS pixel world size, captured argument `replayBase` and resize invalidation, with no product code change | gates green (documentation gate: changed file re-read plus `git diff --check`) |
| C3r | Stats toggle and the one readout | done | minimal | C2, C2r5 | `phases/done/C3r-stats-toggle-and-the-one-readout.md` | the held C3 detail states the Stats toggle hides the one post-collapse readout group and `update(world)` writes each quantity once, with no product code change | gates green (documentation gate: changed files re-read plus `git diff --check`) |
| C3 | Trails, toggles and keyboard control | done | standard | C2, C2r5, C3r | `phases/done/C3-trails-toggles-and-keyboard-control.md` | trails and toggles operate, the keyboard pauses, single-steps and resets, and every pointer tool has a keyboard equivalent | gates green |
| SV | Closing survey | done | - | - | - | the survey note is accepted, or its remediation is done | the user accepts the survey results and its remediation is done |
| C4 | Survey remediation: drag cancellation and input guards | done | standard | SV | `phases/done/C4-survey-remediation-drag-cancellation-and-input-guards.md` | reset during a drag throws nothing, a second touch cannot steer a drag, shortcuts ignore form fields, reset clears the frame accumulator, resize clamps the grab point and clears stale trails, and docs/check gaps named in the survey note are closed | gates green, browser drag and keyboard checks |
| UT | User test | planned | - | SV | - | the browser stories pass: drag a body, add a body, erase it, toggle trails, pause and single-step from the keyboard, counters move, with `python3 serve.py` running at the configured `base_url` under the `toy-physics-serve` lock | the merged user test report is accepted |
| C5 | User-test remediation: drag, Space pause and visible trails | done | standard | UT | `phases/done/C5-user-test-remediation-drag-space-pause-and-visible-trails.md` | a held drag visibly pulls the grabbed body, Space pauses regardless of button focus, and Trails on visibly draws paths with a confirmable toggle state, each proven by a real pointer/keyboard browser run at desktop and phone widths | gates green, browser drag and keyboard/trails acceptance |
| REL | Release | ready | - | UT | - | the release is complete and the plan is archived | the user runs `/release` and it completes |

## How to implement this plan

Read `docs/requirements.md` and the code a phase touches before detailing it. Never invent a name. Commit whenever useful. Run the fast gate in `AGENT-INSTRUCTIONS/LOCAL/gates.md`.

## Binding design rules

- C1 edits `js/render.js`, `js/app.js`, `js/main.js`, `js/events.js` and the control block in `index.html`, and creates `js/interaction.js`.
- The scenarios plan edits the same app state in `js/app.js` and the panel in `index.html`. The shared files are `js/app.js` and the panel in `index.html`, and the settlement goes through the coordinator before the phase that serializes state is detailed. `js/main.js` is also edited in parallel by the scenarios and polish plans; those edits are ordinary parallel work resolved at merge.
- This plan reads the serialization seam `settings` on the world in `js/world.js`, which the scenarios plan writes.
- A drag is never a constraint. Live pointer input never writes `world.grab` or the world directly from a handler: every pointer action calls `recordEvent`, and its effect lives in the matching `applyEvent` case.
- Merged step order (pair `plan-c-coding-done+plan-b-coding-done`, shared design `PLANS/shared/plan-c-coding-done+plan-b-coding-done.md`): `pullGrab(world)` runs first in each substep, before `integrateParticles`, with `stepRigidBodies` at slot 2 after the merge. `pullGrab` first supersedes the grab bracket in the earlier plan-a pair settlement (grab between particle integration and the body step); the release merge must not restore that bracket.
- Merged panel groups (pair `plan-e-coding-done+plan-c-C2`, shared design `PLANS/shared/plan-e-coding-done+plan-c-C2.md`): at the release merge `header.hud` holds the readout group ("Counters"), the tools group ("Tools"), the Simulation controls group ("Simulation", holding Pause and Reset) and the camera group ("Camera") in that order, and the merge places the camera group after the Simulation group. The camera group C2 adds carries `aria-label="Camera"` and a first-child `h2.panel-group-label` "Camera" holding six plain camera buttons with no `data-tool` and no pressed state. On this branch alone C2 adds that group right after the tools group. The selected tool keeps `aria-pressed="true"` through `renderToolState()`, and the polish plan's `[aria-pressed="true"]` rule renders it at the merge.
- World size and replay invalidation (pair `plan-c-C2+plan-d-D3`, shared design `PLANS/shared/plan-c-C2+plan-d-D3.md`, extension section): every width and height handed to `createWorld`, `deserializeWorld` or `replayScenario` is in CSS pixels from `sizeCanvas()`. `canvas.width` and `canvas.height` are backing store dimensions (CSS size times device pixel ratio) and never a world size. `replayBase` stores `{seed, preset, width, height}` with the exact width and height local arguments passed to `createWorld` in that `buildPreset` call, with no canvas value re-read at replay time. A resize that changes the CSS size clears `replayBase` beside `resizeWorld` on the merged tree (on the scenarios branch before the merge, beside its rewrite of `world.width` and `world.height`). The handler clears exactly when the new size differs from the world size before the rewrite, and a same size resize clears nothing. Camera pan and zoom are view state and never clear a replay base.

**Seams the starting tree provides.** This plan owns the input side:
- `recordEvent(world, event)` and `applyEvent(world, event)` in `js/events.js`, with `world.recordedEvents`: `recordEvent(world, event)` stamps `tick: world.tick`, applies through `applyEvent` first, and only then pushes onto `world.recordedEvents`; `applyEvent` on this branch handles `grab`, `move`, `release` and, after C2, `addBody`, `addCloth` and `erase`, each id-addressed case naming its target by `targetId`; the `pin`/`unpin` cases join the same switch at the release merge, delegating to `pinParticle`/`unpinParticle`. Every point is in world coordinates.
- `world.grab`: null or `{ target, point }`. The `grab`, `move` and `release` cases write it; the starting step's `pullGrab` pulls the target toward `point`.
- Grabbing goes through `pullGrab` in `js/world.js`, which pulls the target toward the grab point. The merged `erase` case calls `wakeBody` on every remaining body beside removing the item and clearing a grab on it, and that line is release-merge work because `wakeBody` and `sleeping` land with plan-b.
- `makeFallingCircle(world, position, radius)` and `makeClothPatch(world, origin, columns, rows, spacing)`: the `addBody` and `addCloth` cases call them.
- `bodyOutline(body)` in `js/bodies.js`: grabbing, drawing and the collision-shape toggle read a body's shape only through it, handling both the `circle` and the `polygon` outline kinds.
- `MATERIALS` in `js/bodies.js`: a body is drawn in its material's color.
- Ids: every id-addressed event names its particle or body by `targetId`.
- `hooks.onReset()` and `hooks.onTogglePause(paused)` from `mountApp`: the keyboard calls the same hooks as the buttons.
- The starting panel in `index.html`: tool buttons go in the `tools` group, toggles in the `toggles` group beside Pause, camera controls in the `camera` group, and a selected tool or an on toggle carries `aria-pressed="true"`. The stats readout is the starting `section.readout` region; the stats toggle shows and hides it.

## Starting state

`js/render.js` holds `drawWorld(ctx, world, width, height)`, which draws the floor, constraints and particles and each body from `bodyOutline` in its `MATERIALS` color; constraints and the default material share one color. `js/app.js` holds `mountApp(document, hooks)` returning the counter `update(world)` function, with Pause and Reset buttons calling `hooks.onTogglePause(paused)` and `hooks.onReset()`. `js/main.js` owns the frame loop, sizes the canvas backing store to its CSS box times the device pixel ratio, and replaces `world` on reset. `js/events.js` holds `recordEvent` and `applyEvent` for `grab`, `move` and `release` on this branch, with `pin` and `unpin` joining at the release merge.

## Scoped phases

### C1 - Canvas presentation and drag interaction

`js/interaction.js` with `nearestGrabbable(world, point)`, `outlineContains(outline, point)` and `createPointerDrag(canvas, getWorld)`; the `grab`, `move` and `release` event cases writing `world.grab`; a `Drag` tool button in the `tools` panel group; each kind (pinned particle, free particle, constraint) and each material drawn in a distinct color against the background, and the grabbed target marked (items 29, 30 and 39). A grabbed body is pulled toward the pointer by the starting step and woken, never placed on it.

### C2 - Tools, camera and touch

Tools to add a body, add cloth and erase, through the `addBody`, `addCloth` and `erase` event cases, where erasing an item removes it (and its constraints) and clears a grab on the erased item; camera pan and zoom by a stated factor; touch pointers at phone size; a canvas resize that keeps the world scale and every body inside the world, and a backing store that follows the device pixel ratio and draws in CSS pixels (items 31 to 33, 40 and 41).

### C3 - Trails, toggles and keyboard control

Trails from recent positions, toggles for trails, collision shapes and the stats readout, keyboard pause, single step and reset through the existing hooks (items 34 to 36), and a keyboard equivalent for every pointer tool, recorded through the same events as the pointer (item 61). `docs/interaction.md` describes the tools, camera, toggles and keyboard controls as built.

## Cleanup

The plan ends with the cleanup stage: `SV` surveys the interaction module, the event cases, the render path, the control panel and the keyboard and touch handling, and the tests and docs this plan changed; `REL` releases and archives the plan. The survey includes the final browser load and the user's acceptance of it. These rows are never detailed; the `cleanup` skill holds the instructions. Its UT stories exercise user-visible behaviour the headless checks do not prove: operating every tool and toggle at phone size and seeing each control's effect. Visible control state is not among these stories; it belongs to the polish plan.

## Carry-overs

- App state in `js/app.js` and the panel in `index.html` are shared with the scenarios plan. The settlement goes through the coordinator before the phase that serializes state is detailed. This plan reads `settings` on the world in `js/world.js` as its serialization read side.
