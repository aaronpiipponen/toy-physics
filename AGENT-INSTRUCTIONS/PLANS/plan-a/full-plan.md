# Cloth and Soft Bodies Plan

> **Status:** scoped forward plan on branch `plan-a`.
> **Scope:** the particle core, cloth, soft bodies and ropes (`docs/requirements.md` items 1 to 12 and 14), and `docs/cloth.md`, this plan's part of item 67. Item 13, constraint state inside a saved scenario, belongs to the scenarios plan, which owns saving.
> **Out of scope:** rigid bodies and collision (the rigid-body plan); interaction tools and camera (the interaction plan); scenarios, saving and replay (the scenarios plan); performance, accessibility and release polish (the polish plan).
> **Target:** a static playground in which cloth, soft bodies and ropes simulate in fixed ticks.
>
> **How to use this plan:** expand exactly one phase into an implementation-grade phase from current code before coding. The cleanup rows are never detailed.

## Phase status

| Phase | Title | Status | Gate level | Depends on | Phase file | Exit state | Move-on gate |
|---|---|---|---|---|---|---|---|
| A1r | Step order contract | done | minimal | - | `phases/done/A1r-step-order-contract.md` | the `stepWorld` doc comment states the settled five step order with the grab bracket, and no behaviour changes | gates green |
| A1 | Cloth patch and constraints in the step core | done | standard | - | `phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md` | the cloth constraints and per-kind gravity and damping run from world settings and a second patch hangs clear of the first | gates green, browser load shows both patches |
| A2r | Check script blocks independent | done | minimal | A1 | `phases/done/A2r-check-script-blocks-independent.md` | `check.mjs` declares the blocks after the replay loop independent and merge-ready, with no assertion or import change | gates green |
| A2 | Soft bodies and ropes | done | standard | A1 | `phases/done/A2-soft-bodies-and-ropes.md` | soft-body loops and ropes simulate from seeded placement | gates green |
| A3r | Particle ids | done | standard | A2 | `phases/done/A3r-particle-ids.md` | every particle this branch makes carries a distinct `id` from `world.nextId` in creation order and the opening scene replays byte-identical | gates green, browser load |
| A3 | Tearing, pinning and cloth presets | done | standard | A2 | `phases/done/A3-tearing-pinning-and-cloth-presets.md` | constraints break past a stretch limit and particles pin at runtime | gates green |
| SVr | Rename the opening snapshot in check.mjs | done | minimal | A3 | `phases/done/SVr-rename-the-opening-snapshot-in-check-mjs.md` | `check.mjs` declares `openingTickZero` and uses it in the pinned-particle comparison, with every assertion unchanged | gates green |
| SV | Closing survey | done | - | - | - | the survey note is accepted, or its remediation is done | the user accepts the survey results and its remediation is done |
| A4 | Survey remediation: wording and check coverage | done | minimal | A3 | `phases/done/A4-survey-remediation-wording-and-check-coverage.md` | the cloth.js header wording, the cloth.md kinds default line, and the four missing check assertions are in, with no behaviour change | gates green |
| UT | User test | done | - | SV | - | the browser stories pass: both cloth patches render, the opening soft body and rope hang and swing in the wind, counters move, with `python3 serve.py` running at the configured `base_url` under the `toy-physics-serve` lock | the merged user test report is accepted |
| A5 | User-test remediation: counters expectation, rope swing, soft loop shape | done | standard | A3 | `phases/done/A5-user-test-remediation-counters-expectation-rope-swing-soft-loop-shape.md` | the three approved user-test problems are fixed and the affected stories pass on retest | gates green, browser retest of the three stories passes |
| REL | Release | ready | - | UT | - | the release is complete and the plan is archived | the user runs `/release` and it completes |

## How to implement this plan

Read `docs/requirements.md` and the code a phase touches before detailing it. Never invent a name. Commit whenever useful. Run the fast gate in `AGENT-INSTRUCTIONS/LOCAL/gates.md`.

## Binding design rules

- The particle core lives in `js/world.js`, `js/cloth.js` and `js/vec2.js`. All randomness comes from `js/rng.js` under the world seed.
- A1 edits the particle integration and the opening state in `js/world.js`. The rigid-body plan edits the body step inside the same `stepWorld`. The shared files are `js/world.js` and `js/vec2.js`, and the step order is settled through the coordinator before the phase that locks it is detailed.
- `settings.constraintIterations` on the world drives `solveClothConstraints`.
- Tearing applies to every constraint in `world.constraints`. A pointer grab is never a constraint: it lives in `world.grab`, so tearing never meets it.

**Seams the starting tree provides.** This plan builds on these and changes none of their contracts:
- Particles carry no ids and the world carries no grab state, event log or id counter. This plan adds none of those; A3 adds `pinParticle(world, particle)` and `unpinParticle(world, particle)` helpers in `js/cloth.js` as the one runtime pin path, and the tearing rule below (grab state is never a constraint) binds whichever plan owns pointer grab.
- `settings` on the world is a plain object that the scenarios side saves whole. This plan adds its settings there (constraint iterations, per-kind overrides, wind, stretch limit), so they save with the scenario.

## Starting state

`js/world.js` holds `createWorld(seed, width, height)`, `createOpeningState(world)` and `stepWorld(world)`, with `FIXED_DT` of 1/120 seconds and `SUBSTEPS` of 2. Each substep runs particle integration with `settings.gravityY` and `settings.damping`, the falling-body step, `solveClothConstraints(world, world.settings.constraintIterations)`, then particle and body wall clamps. `js/cloth.js` holds `makeClothPatch(world, origin, columns, rows, spacing)`, which pins the top row, stamps `kind: "cloth"` (A1), and `solveClothConstraints(world, iterations)`. Particles carry position, previous position, pinned flag and kind.

## Scoped phases

### A1 - Cloth patch and constraints in the step core

`settings.constraintIterations` drives `solveClothConstraints`; particles carry a `kind`, and per-kind gravity and damping overrides in `settings.kinds` replace the world values for that kind (items 3 and 4); the opening state gains a second patch, hanging clear of the first, through `makeClothPatch`.

### A2 - Soft bodies and ropes

Soft-body loops with internal constraints and ropes as pinned or free chains, placed from the world seed, with a wind force in world settings; the opening state gains one soft body and one rope.

### A3 - Tearing, pinning and cloth presets

Breakable constraints past a stretch limit in world settings, applied to every constraint in `world.constraints`; runtime pin and unpin for every particle through `pinParticle` and `unpinParticle` helpers created in `js/cloth.js` in this phase (no such helpers exist in the starting tree); cloth drape and settle checks in `check.mjs`; and `docs/cloth.md` describing particles, cloth, soft bodies, ropes, pinning and tearing as built.

## Cleanup

The plan ends with the cleanup stage: `SV` surveys the particle core, the cloth and constraint modules and the step loop, and the tests and docs this plan changed; `REL` releases and archives the plan. The survey includes the final browser load and the user's acceptance of it. These rows are never detailed; the `cleanup` skill holds the instructions. Its UT stories exercise user-visible behaviour the headless checks do not prove: the opening cloth, soft body and rope hanging and swinging in the wind on screen. Tearing is proven headless.

## Carry-overs

- The step order inside `stepWorld` in `js/world.js` and the vector helpers in `js/vec2.js` are shared with the rigid-body plan. The shared files are `js/world.js` and `js/vec2.js`, and the step order is settled through the coordinator before the phase that locks it is detailed.
