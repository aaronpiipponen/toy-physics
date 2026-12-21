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
| A1 | Cloth patch and constraints in the step core | done | standard | - | `phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md` | the cloth constraints and per-kind gravity and damping run from world settings and a second patch hangs clear of the first | gates green, browser load shows both patches |
| A2r | Wind in world settings and particle integration | done | standard | A1 | `phases/done/A2r-wind-in-world-settings-and-particle-integration.md` | `settings.wind` accelerates every unpinned particle in `integrateParticles`, the per-kind overrides hold, and the opening cloth drifts in the wind | gates green, browser load shows the cloth patches sway in the wind |
| A4 | Shared world base and serialization seam contract | done | minimal | A2r | `phases/done/A4-shared-world-base-and-serialization-seam-contract.md` | plan-a's branch matches the shared seam contract: `createWorld` builds the world object with the full settings defaults, `createOpeningState` is the only opening builder, and the branch has no serialization code and no `createBaseWorld`; the merge-only base-world, serialization placement and `check.mjs` union work is assigned to the release merge-resolution pass | gates green, contract recorded |
| A2 | Soft bodies and ropes | done | standard | A4 | `phases/done/A2-soft-bodies-and-ropes.md` | soft-body loops and ropes simulate from seeded placement | gates green |
| A3r | Shared world settings, render doc and check split contract | done | minimal | A2 | `phases/done/A3r-shared-world-settings-render-doc-and-check-split-contract.md` | plan-a's branch matches the shared contract: `createWorld` carries the A1 and A2r settings with the A2 opening state, has no `resizeWorld`, `outlineBounds` import or camera `drawWorld`, and independent `check.mjs` blocks; A3's scope, `drawWorld` doc-only correction, `check.mjs` blocks and `docs/cloth.md` are confirmed, and the merged world, render and `check.mjs` union and top-level name-collision cleanup are assigned to the release merge-resolution pass | gates green, contract recorded |
| A3r2 | Shared world settings and check allocation contract | done | minimal | A3r | `phases/done/A3r2-shared-world-settings-and-check-allocation-contract.md` | plan-a's branch matches the shared contract: `createWorld` carries the A1, A2r and A2 settings with the A2 opening state, has no solver, contacts, candidate pairs, spatial hash or narrowphase import or step call, no `resizeWorld` or tearing, and its own check names in one script; A3's scope boundary, the merged `js/world.js` contract, the merged `check.mjs` import and header union and top-level name allocation are recorded, and the merge-only world and check work is assigned to the release merge-resolution pass | gates green, contract recorded |
| A3 | Tearing, pinning and cloth checks | done | standard | A3r2 | `phases/done/A3-tearing-pinning-and-cloth-checks.md` | constraints break past a stretch limit and particles pin at runtime | gates green |
| SV | Closing survey | done | - | - | - | the survey note `findings/2026-12-21-closing-survey.md` is accepted and its remediation P1 is done | the user accepts the survey results and its remediation is done |
| P1r | Merged check script and opening-state comment contract | done | minimal | SV | `phases/done/P1r-merged-check-script-and-opening-state-comment-contract.md` | branch `plan-a` at `dcb5732` matches the shared design: the merged `check.mjs` union, import and top-level-name allocation, world doc-comment resolution, P1 re-detail basis and release merge assignment are recorded; P1 is ready for fresh detail with no repository file change and no branch commit | gates green, contract recorded |
| P1 | Survey remediation: cloth drape check and cloth documentation | done | standard | P1r | `phases/done/P1-survey-remediation-cloth-drape-check-and-cloth-documentation.md` | the requirement 14 drape check starts from a displaced cloth patch, proves real draping and settling within a stated tolerance, `docs/cloth.md` follows the technical-page style and unit rules, and the imprecise opening-state comment is corrected | gates green; survey note accepted |
| UT | User test | done | - | SV | - | the browser stories pass: both cloth patches render, the opening soft body and rope hang and swing in the wind, counters move, with `python3 serve.py` running at the configured `base_url` under the `toy-physics-serve` lock | the merged user test report is accepted |
| P2 | User-test remediation: visible wind motion of cloth, rope and soft-body loop | done | standard | UT | `phases/done/P2-user-test-remediation-visible-wind-motion-of-cloth-rope-and-soft-body-loop.md` | the opening cloth patches sway or move in the wind, the rope swings with a moving free lower end, and the soft-body loop stays a closed loop that hangs from its pinned top and sways in the wind, with headless motion evidence and accurate docs | gates green; user-test problems fixed |
| REL | Release | ready | - | UT | - | the release is complete and the plan is archived | the user runs `/release` and it completes |

## How to implement this plan

Read `docs/requirements.md` and the code a phase touches before detailing it. Never invent a name. Commit whenever useful. Run the fast gate in `AGENT-INSTRUCTIONS/LOCAL/gates.md`.

## Binding design rules

- The particle core lives in `js/world.js`, `js/cloth.js` and `js/vec2.js`. All randomness comes from `js/rng.js` under the world seed.
- A1 edits the particle integration and the opening state in `js/world.js`. The rigid-body plan edits the body step inside the same `stepWorld`. The shared files are `js/world.js` and `js/vec2.js`, and the step order is settled through the coordinator before the phase that locks it is detailed.
- `settings.constraintIterations` on the world drives `solveClothConstraints`.
- Tearing applies to every constraint in `world.constraints`. A pointer grab is never a constraint: it lives in `world.grab`, so tearing never meets it.
- Shared world seam with the scenarios plan (`AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-d-D3.md`): `createWorld` keeps its object literal with the settings defaults, and `createOpeningState` stays the only opening-scene builder. Plan-a adds no serialization code, no second base-world builder and no second opening-scene path. The merged `createBaseWorld`, `serializeWorld`/`deserializeWorld` beside `createWorld` and the union of both plans' `check.mjs` assertions belong to the release merge-resolution pass, recorded by A4.

**Seams the starting tree provides.** This plan builds on these and changes none of their contracts:
- Ids: every particle maker stamps `id: world.nextId++`. This plan's new makers (soft-body loops, ropes) do the same.
- `pinParticle(world, particle)` and `unpinParticle(world, particle)` in `js/cloth.js` set `particle.pinned`. This plan calls them for runtime pinning and adds no second pin path.
- `world.grab` is read by the starting step's `pullGrab`. This plan keeps that call in the step and does not write `world.grab`.
- `settings` on the world is saved whole by the scenarios side. This plan adds its settings there (constraint iterations, per-kind overrides, wind, stretch limit), so they save with the scenario.

## Starting state

`js/world.js` holds `createWorld(seed, width, height)`, `createOpeningState(world)` and `stepWorld(world)`, with `FIXED_DT` of 1/120 seconds and `SUBSTEPS` of 2. Each substep runs particle integration with `settings.gravityY` and `settings.damping`, `pullGrab`, the falling-body step, `solveClothConstraints(world, world.settings.constraintIterations)`, then particle and body wall clamps. `js/cloth.js` holds `makeClothPatch(world, origin, columns, rows, spacing)`, which gives each particle an id and pins the top row, `pinParticle`, `unpinParticle` and `solveClothConstraints(world, iterations)`. Particles carry no kind field.

## Scoped phases

### A1 - Cloth patch and constraints in the step core

`settings.constraintIterations` drives `solveClothConstraints`; particles carry a `kind`, and per-kind gravity and damping overrides in `settings.kinds` replace the world values for that kind (items 3 and 4); the opening state gains a second patch, hanging clear of the first, through `makeClothPatch`.

### A2 - Soft bodies and ropes

Soft-body loops with internal constraints and ropes as pinned or free chains, placed from the world seed; the opening state gains one soft body and one rope. Wind, `settings.wind` and its integration in `integrateParticles` are already in the world from A2r and are not changed here.

### A3 - Tearing, pinning and cloth checks

Breakable constraints past a stretch limit in world settings, applied to every constraint in `world.constraints`; runtime pin and unpin for every particle through `pinParticle` and `unpinParticle`; cloth drape and settle checks in `check.mjs`; and `docs/cloth.md` describing particles, cloth, soft bodies, ropes, pinning and tearing as built.

## Cleanup

The plan ends with the cleanup stage: `SV` surveys the particle core, the cloth and constraint modules and the step loop, and the tests and docs this plan changed; `REL` releases and archives the plan. The survey includes the final browser load and the user's acceptance of it. These rows are never detailed; the `cleanup` skill holds the instructions. Its UT stories exercise user-visible behaviour the headless checks do not prove: the opening cloth, soft body and rope hanging and swinging in the wind on screen. Tearing is proven headless.

## Carry-overs

- The step order inside `stepWorld` in `js/world.js` and the vector helpers in `js/vec2.js` are shared with the rigid-body plan. The shared files are `js/world.js` and `js/vec2.js`, and the step order is settled through the coordinator before the phase that locks it is detailed.
