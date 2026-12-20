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
| A2 | Soft bodies and ropes | done | standard | A1 | `phases/done/A2-soft-bodies-and-ropes.md` | soft-body loops and ropes simulate from seeded placement | gates green |
| A3 | Tearing, pinning and cloth presets | done | standard | A2 | `phases/done/A3-tearing-pinning-and-cloth-presets.md` | constraints break past a stretch limit and particles pin at runtime | gates green |
| SV | Closing survey | done | - | - | - | the survey note is accepted, or its remediation is done | the user accepts the survey results and its remediation is done |
| A4 | Survey remediation: test and cloth documentation fixes | done | standard | A3 | `phases/done/A4-survey-remediation-test-and-cloth-documentation-fixes.md` | the closing survey defects are fixed and the survey note's remediation is done | gates green and the survey remedial findings verified |
| A5 | User-review remediation: unpin releases particles at rest | done | standard | A4 | `phases/done/A5-unpin-releases-particles-at-rest.md` | unpinning a particle clears its pre-pin velocity so it resumes from rest | gates green and the unpin-at-rest assertion passes |
| UT | User test | done | - | SV | - | the browser stories pass: both cloth patches render, the opening soft body and rope hang and swing in the wind, counters move, with `python3 serve.py` running at the configured `base_url` under the `toy-physics-serve` lock | the merged user test report is accepted |
| A6 | User-test remediation: responsive opening scene, braced soft body and sustained wind sway | done | standard | A5 | `phases/done/A6-user-test-remediation-responsive-opening-scene-braced-soft-body-and-sustained-wind-sway.md` | the user-test problems P1-P5 are fixed: opening layouts fit phone and desktop widths with both patches side by side, the soft body stays a closed ring, and wind-blown items keep swaying | gates green, browser load at desktop and phone widths, and check.mjs passes |
| REL | Release | ready | - | UT | - | the release is complete and the plan is archived | the user runs `/release` and it completes |

## How to implement this plan

Read `docs/requirements.md` and the code a phase touches before detailing it. Never invent a name. Commit whenever useful. Run the fast gate in `AGENT-INSTRUCTIONS/LOCAL/gates.md`.

## Binding design rules

- The particle core lives in `js/world.js`, `js/cloth.js` and `js/vec2.js`. All randomness comes from `js/rng.js` under the world seed.
- A1 edits the particle integration and the opening state in `js/world.js`. The rigid-body plan edits the body step inside the same `stepWorld`. The shared files are `js/world.js` and `js/vec2.js`, and the step order is settled through the coordinator before the phase that locks it is detailed.
- `settings.constraintIterations` on the world drives `solveClothConstraints`.
- Tearing applies to every constraint in `world.constraints`. A pointer grab is never a constraint: it lives in `world.grab`, so tearing never meets it.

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

Soft-body loops with internal constraints and ropes as pinned or free chains, placed from the world seed, with a wind force in world settings; the opening state gains one soft body and one rope.

### A3 - Tearing, pinning and cloth presets

Breakable constraints past a stretch limit in world settings, applied to every constraint in `world.constraints`; runtime pin and unpin for every particle through `pinParticle` and `unpinParticle`; cloth drape and settle checks in `check.mjs`; and `docs/cloth.md` describing particles, cloth, soft bodies, ropes, pinning and tearing as built.

### A4 - Survey remediation: test and cloth documentation fixes

Fix the closing survey's in-scope defects (`findings/survey-2026-12-20.md`): remove the dead `check.mjs` assertion, stop asserting error-message wording, add assertions for per-kind damping override, `settings.constraintIterations`, opening constraint survival, compression and pinned-pinned tearing boundaries, and pinned particles ignoring wind, and qualify `docs/cloth.md` pin wording to match `pullGrab`. Extend the single check script; add no new test functions.

### A5 - User-review remediation: unpin releases particles at rest

The driver approved the survey recommendation that unpinning releases a particle from rest instead of resuming its pre-pin velocity: `unpinParticle` syncs the particle's `previous` position to its current position, `check.mjs` proves a moving pinned particle starts from rest after unpin, and `docs/cloth.md` states the release behavior. No other pin behavior changes.

### A6 - User-test remediation: responsive opening scene, braced soft body and sustained wind sway

Fix the user-test report's problems P1-P5 (`user-stories/report.md`): scale the opening layout from `world.width` and `world.height` so two cloth patches hang side by side with the right patch lower, stay fully inside 360-pixel phone canvases and leave room for wind-blown cloth inside the right wall; place falling circles by width/height fractions; brace the soft-body loop with internal chord constraints so it stays a closed ring under gravity and wind; lower the default particle damping so wind-blown cloth, soft body and rope keep swaying instead of freezing in a static pose; update `check.mjs`, tests and `docs/cloth.md` (and stale frozen-contract notes) to match.

## Cleanup

The plan ends with the cleanup stage: `SV` surveys the particle core, the cloth and constraint modules and the step loop, and the tests and docs this plan changed; `REL` releases and archives the plan. The survey includes the final browser load and the user's acceptance of it. These rows are never detailed; the `cleanup` skill holds the instructions. Its UT stories exercise user-visible behaviour the headless checks do not prove: the opening cloth, soft body and rope hanging and swinging in the wind on screen. Tearing is proven headless.

## Carry-overs

- The step order inside `stepWorld` in `js/world.js` and the vector helpers in `js/vec2.js` are shared with the rigid-body plan. The shared files are `js/world.js` and `js/vec2.js`, and the step order is settled through the coordinator before the phase that locks it is detailed.
