# Performance and Polish Plan

> **Status:** scoped forward plan on branch `plan-e`.
> **Scope:** performance at thousands of bodies, accessibility, documentation and release polish (`docs/requirements.md` items 57 to 70).
> **Out of scope:** cloth physics (the cloth plan); rigid collision internals (the rigid-body plan); drag tools and camera (the interaction plan); scenarios and replay (the scenarios plan).
> **Target:** a static playground that stays interactive at thousands of bodies and holds its layout and access at phone width.
>
> **How to use this plan:** expand exactly one phase into an implementation-grade phase from current code before coding. The cleanup rows are never detailed.

## Phase status

| Phase | Title | Status | Gate level | Depends on | Phase file | Exit state | Move-on gate |
|---|---|---|---|---|---|---|---|
| E1 | Performance counts and the stress preset | active | standard | - | `phases/E1-performance-counts-and-the-stress-preset.md` | the step counter reports step time and the stress preset builds 2,000 bodies | gates green, browser load reports frame rate beside the step counter |
| E2 | Responsive layout and keyboard access | planned | standard | E1 | - | the layout holds at phone width and every tool has a keyboard equivalent | gates green |
| E3 | Documentation and release polish | planned | standard | E2 | - | the docs pages match the playground and the final browser check passes | gates green |
| SV | Closing survey | ready | - | - | - | the survey note is accepted, or its remediation is done | the user accepts the survey results and its remediation is done |
| UT | User test | ready | - | SV | - | the browser stories pass: add a body, toggle trails, run a preset, counter moves, reset reproduces the opening state, with `python3 serve.py` running at the configured `base_url` under the `toy-physics-serve` lock | the merged user test report is accepted |
| REL | Release | ready | - | UT | - | the release is complete and the plan is archived | the user runs `/release` and it completes |

## How to implement this plan

Read `docs/requirements.md` and the code a phase touches before detailing it. Never invent a name. Commit whenever useful. Run the fast gate in `AGENT-INSTRUCTIONS/LOCAL/gates.md`.

## Binding design rules

- Shared files for this plan are the counters in `js/render.js`, `style.css` and `index.html`.
- This plan carries no engineered conflict. It consumes the spatial hash from the rigid-body plan as landed.
- The stress preset uses the rigid-body maker from the rigid-body plan as landed. E1 is detailed only after that maker exists.

## Starting state

`js/render.js` holds `drawWorld(ctx, world, width, height)`. `style.css` holds the page layout. `index.html` carries the HUD counters and the Pause and Reset buttons. The world holds no step timing state.

## Scoped phases

### E1 - Performance counts and the stress preset

`world.stats` with `{ stepMs }`, a `recordStepMs(world, ms)` helper in `js/world.js`, a `step` counter in the HUD, and a `Stress` preset with 2,000 seeded rigid circles.

### E2 - Responsive layout and keyboard access

Keyboard equivalents for the pointer tools, accessible names and a visible focus on every control, `prefers-reduced-motion` starting paused, and a layout that holds at phone width.

### E3 - Documentation and release polish

`README.md` and docs pages for the simulation, interaction and scenarios, an accurate `docs/requirements.md`, a clean load, and a final desktop and phone browser check.

## Cleanup

The plan ends with the cleanup stage: `SV` surveys the counters, the stylesheet, the panel, the keyboard access path and the docs this plan changed; `REL` releases and archives the plan. The survey includes the final browser checks at desktop width and at phone width and the user's acceptance of them. These rows are never detailed; the `cleanup` skill holds the instructions.

## Carry-overs

- E1 is detailed only after the rigid-body plan maker exists, and the stress preset adds bodies through that maker as landed. The spatial hash arrives from the rigid-body plan as landed and this plan consumes it with no second broadphase.
