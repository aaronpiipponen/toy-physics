# Performance and Polish Plan

> **Status:** scoped forward plan on branch `plan-e`.
> **Scope:** performance at thousands of bodies, accessibility, interface presentation and polish, documentation and release polish (`docs/requirements.md` items 57 to 71, plus the presentation clauses of items 35 and 38). Plan-e owns how the UI looks and communicates — panel grouping and layout, visible control state, and item 71 polish — and replaces plan-c's interim bare panel.
> **Out of scope:** cloth physics (the cloth plan); rigid collision internals (the rigid-body plan); drag tools and camera (the interaction plan); scenarios and replay (the scenarios plan).
> **Target:** a static playground that stays interactive at thousands of bodies and holds its layout and access at phone width.
>
> **How to use this plan:** expand exactly one phase into an implementation-grade phase from current code before coding. The cleanup rows are never detailed.

## Phase status

| Phase | Title | Status | Gate level | Depends on | Phase file | Exit state | Move-on gate |
|---|---|---|---|---|---|---|---|
| E1 | Performance counts | active | standard | - | `phases/E1-performance-counts-and-the-stress-preset.md` | the step counter reports step time | gates green, browser load reports frame rate beside the step counter |
| E2 | Responsive layout and keyboard access | planned | standard | E1 | - | the layout holds at phone width and every tool has a keyboard equivalent | gates green |
| E3 | Documentation and release polish | planned | standard | E2 | - | the docs pages match the playground and the final browser check passes | gates green |
| SV | Closing survey | ready | - | - | - | the survey note is accepted, or its remediation is done | the user accepts the survey results and its remediation is done |
| UT | User test | ready | - | SV | - | the browser stories pass: add a body, toggle trails, run a preset, counter moves, reset reproduces the opening state, with `python3 serve.py` running at the configured `base_url` under the `toy-physics-serve` lock | the merged user test report is accepted |
| REL | Release | ready | - | UT | - | the release is complete and the plan is archived | the user runs `/release` and it completes |

## How to implement this plan

Read `docs/requirements.md` and the code a phase touches before detailing it. Never invent a name. Commit whenever useful. Run the fast gate in `AGENT-INSTRUCTIONS/LOCAL/gates.md`.

## Binding design rules

- Shared files for this plan are the counters in `js/render.js`, `style.css` and `index.html`.
- This plan carries no engineered conflict.
- E1 reads only `world.stats`; it needs no other plan's code and is completable on this plan's branch in any run order.

## Starting state

`js/render.js` holds `drawWorld(ctx, world, width, height)`. `style.css` holds the page layout. `index.html` carries the HUD counters and the Pause and Reset buttons. The world holds no step timing state.

## Scoped phases

### E1 - Performance counts

`world.stats` with `{ stepMs }`, a `recordStepMs(world, ms)` helper in `js/world.js`, and a `step` counter in the HUD.

### E2 - Responsive layout and keyboard access

Keyboard equivalents for the pointer tools, accessible names and a visible focus on every control, `prefers-reduced-motion` starting paused, and a layout that holds at phone width.

### E3 - Documentation and release polish

`README.md` and docs pages for the simulation, interaction and scenarios, an accurate `docs/requirements.md`, a clean load, and a final desktop and phone browser check.

## Cleanup

The plan ends with the cleanup stage: `SV` surveys the counters, the stylesheet, the panel, the keyboard access path and the docs this plan changed; `REL` releases and archives the plan. The survey includes the final browser checks at desktop width and at phone width and the user's acceptance of them. These rows are never detailed; the `cleanup` skill holds the instructions. Its UT stories exercise user-visible behaviour the headless checks do not prove: finished presentation at desktop and phone widths — panel grouping, visible control states, counter readability, and overall polish (item 71).

## Carry-overs

- E1 is completable on this plan's branch in any run order: the counters read `world.stats` only and need no other plan's code. The stress preset lives in the rigid-body plan, which owns the maker.
