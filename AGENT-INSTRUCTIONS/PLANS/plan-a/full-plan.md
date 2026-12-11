# Cloth and Soft Bodies Plan

> **Status:** scoped forward plan on branch `plan-a`.
> **Scope:** the particle core, cloth, soft bodies and ropes (`docs/requirements.md` items 1 to 14).
> **Out of scope:** rigid bodies and collision (the rigid-body plan); interaction tools and camera (the interaction plan); scenarios and replay (the scenarios plan); performance, accessibility and release polish (the polish plan).
> **Target:** a static playground in which cloth, soft bodies and ropes simulate in fixed ticks.
>
> **How to use this plan:** expand exactly one phase into an implementation-grade phase from current code before coding. The cleanup rows are never detailed.

## Phase status

| Phase | Title | Status | Gate level | Depends on | Phase file | Exit state | Move-on gate |
|---|---|---|---|---|---|---|---|
| A1 | Cloth patch and constraints in the step core | active | standard | - | `phases/A1-cloth-patch-and-constraints-in-the-step-core.md` | the cloth constraints run from world settings and a second patch hangs free | gates green, browser load shows both patches |
| A2 | Soft bodies and ropes | planned | standard | A1 | - | soft-body loops and ropes simulate from seeded placement | gates green |
| A3 | Tearing, pinning and cloth presets | planned | standard | A2 | - | constraints break past a stretch limit and particles pin at runtime | gates green |
| SV | Closing survey | ready | - | - | - | the survey note is accepted, or its remediation is done | the user accepts the survey results and its remediation is done |
| UT | User test | ready | - | SV | - | the browser stories pass: add a body, toggle trails, run a preset, counter moves, reset reproduces the opening state, with `python3 serve.py` running at the configured `base_url` under the `toy-physics-serve` lock | the merged user test report is accepted |
| REL | Release | ready | - | UT | - | the release is complete and the plan is archived | the user runs `/release` and it completes |

## How to implement this plan

Read `docs/requirements.md` and the code a phase touches before detailing it. Never invent a name. Commit whenever useful. Run the fast gate in `AGENT-INSTRUCTIONS/LOCAL/gates.md`.

## Binding design rules

- The particle core lives in `js/world.js`, `js/cloth.js` and `js/vec2.js`. All randomness comes from `js/rng.js` under the world seed.
- A1 edits the constraint pass inside `stepWorld` in `js/world.js`, `js/cloth.js` and the vector helpers in `js/vec2.js`. The rigid-body plan edits the same `stepWorld` in `js/world.js` and `js/vec2.js` for rigid integration. The shared files are `js/world.js` and `js/vec2.js`, and the step order is settled through the coordinator before the phase that locks it is detailed.
- `settings.constraintIterations` on the world drives `solveClothConstraints`.

## Starting state

`js/world.js` holds `createWorld(seed, width, height)`, `createOpeningState(world)` and `stepWorld(world)`, with `FIXED_DT` of 1/120 seconds and `SUBSTEPS` of 2. `js/cloth.js` holds `makeClothPatch(world, origin, columns, rows, spacing)` and `solveClothConstraints(world, iterations)`. `stepWorld` already calls `solveClothConstraints` with `world.settings.constraintIterations`.

## Scoped phases

### A1 - Cloth patch and constraints in the step core

`settings.constraintIterations` drives `solveClothConstraints`; `pinParticle(world, particle)` and `unpinParticle(world, particle)` live in `js/cloth.js`; the opening state gains a free-hanging second patch through `makeClothPatch`.

### A2 - Soft bodies and ropes

Soft-body loops with internal constraints and ropes as pinned or free chains, placed from the world seed, with a wind force in world settings.

### A3 - Tearing, pinning and cloth presets

Breakable constraints past a stretch limit, runtime pin and unpin for every particle, and cloth drape and settle checks in `check.mjs`.

## Cleanup

The plan ends with the cleanup stage: `SV` surveys the particle core, the cloth and constraint modules and the step loop, and the tests and docs this plan changed; `REL` releases and archives the plan. The survey includes the final browser load and the user's acceptance of it. These rows are never detailed; the `cleanup` skill holds the instructions. Its UT stories exercise user-visible behaviour the headless checks do not prove: dragging, pinning and releasing cloth and soft bodies at pointer and touch, and seeing them respond.

## Carry-overs

- The step order inside `stepWorld` in `js/world.js` and the vector helpers in `js/vec2.js` are shared with the rigid-body plan. The shared files are `js/world.js` and `js/vec2.js`, and the step order is settled through the coordinator before the phase that locks it is detailed.
